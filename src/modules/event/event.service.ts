import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { Event, EventWithOrganizer } from "./event.interface";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

const createEvent = async (data: CreateEventInput, organizerId: number) => {
  const result = await pool.query<Event>(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [data.title, data.description, data.category, data.date, data.location, data.total_seats, data.price, organizerId],
  );
  return result.rows[0];
};

const getEvents = async (search: string) => {
  if (search === "") {
    const result = await pool.query<Event>("SELECT * FROM events ORDER BY created_at DESC, id DESC");
    return result.rows;
  }

  const result = await pool.query<Event>(
    `SELECT * FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC, id DESC`,
    [`%${search}%`],
  );
  return result.rows;
};

const getEventById = async (id: number) => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT events.*, users.name AS organizer_name, users.email AS organizer_email
     FROM events
     JOIN users ON users.id = events.organizer_id
     WHERE events.id = $1`,
    [id],
  );
  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const updateEvent = async (id: number, data: UpdateEventInput, userId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<Event>("SELECT * FROM events WHERE id = $1 FOR UPDATE", [id]);
    const event = found.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
      throw new AppError(403, "You can only update your own events");
    }

    const setParts: string[] = [];
    const values: (string | number)[] = [];

    const addField = (column: string, value: string | number | undefined) => {
      if (value !== undefined) {
        values.push(value);
        setParts.push(`${column} = $${values.length}`);
      }
    };

    addField("title", data.title);
    addField("description", data.description);
    addField("category", data.category);
    addField("date", data.date);
    addField("location", data.location);
    addField("price", data.price);
    addField("total_seats", data.total_seats);

    if (data.total_seats !== undefined) {
      const soldResult = await client.query<{ sold: number }>(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );
      const sold = soldResult.rows[0].sold;
      const availableSeats = data.total_seats - sold;
      if (availableSeats < 0) {
        throw new AppError(400, `total_seats cannot be lower than tickets already sold (${sold})`);
      }
      addField("available_seats", availableSeats);
    }

    values.push(id);
    const updated = await client.query<Event>(
      `UPDATE events SET ${setParts.join(", ")}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (id: number, userId: number) => {
  const found = await pool.query<Event>("SELECT * FROM events WHERE id = $1", [id]);
  const event = found.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }

  const confirmed = await pool.query(
    "SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
    [id],
  );
  if (confirmed.rows.length > 0) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings");
  }

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventService = { createEvent, getEvents, getEventById, updateEvent, deleteEvent };
