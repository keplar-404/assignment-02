import { pool } from "../../config/db";
import { Event } from "../event/event.interface";
import { AppError } from "../../utils/AppError";
import { Booking, BookingWithEvent, BookingWithEventDate } from "./booking.interface";
import { CreateBookingInput } from "./booking.validation";

const createBooking = async (data: CreateBookingInput, userId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<Event>("SELECT * FROM events WHERE id = $1 FOR UPDATE", [data.event_id]);
    const event = found.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id === userId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }
    if (event.date <= new Date()) {
      throw new AppError(400, "Cannot book an event that has already passed");
    }
    if (event.available_seats < data.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const totalPrice = (Number(event.price) * data.tickets_booked).toFixed(2);

    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [data.tickets_booked, data.event_id],
    );

    const inserted = await client.query<Booking>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [data.event_id, userId, data.tickets_booked, totalPrice],
    );

    await client.query("COMMIT");
    return inserted.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookings = async (userId: number) => {
  const result = await pool.query<BookingWithEvent>(
    `SELECT bookings.id, bookings.tickets_booked, bookings.total_price, bookings.status, bookings.created_at,
            events.id AS event_id, events.title, events.date, events.location
     FROM bookings
     JOIN events ON events.id = bookings.event_id
     WHERE bookings.attendee_id = $1
     ORDER BY bookings.created_at DESC, bookings.id DESC`,
    [userId],
  );

  return result.rows.map((row) => {
    return {
      id: row.id,
      event: {
        id: row.event_id,
        title: row.title,
        date: row.date,
        location: row.location,
      },
      tickets_booked: row.tickets_booked,
      total_price: row.total_price,
      status: row.status,
      created_at: row.created_at,
    };
  });
};

const cancelBooking = async (id: number, userId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<BookingWithEventDate>(
      `SELECT bookings.*, events.date AS event_date
       FROM bookings
       JOIN events ON events.id = bookings.event_id
       WHERE bookings.id = $1
       FOR UPDATE`,
      [id],
    );
    const booking = found.rows[0];

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.attendee_id !== userId) {
      throw new AppError(403, "You can only cancel your own bookings");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }
    if (booking.event_date <= new Date()) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    const updated = await client.query<Booking>(
      "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *",
      [id],
    );

    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [booking.tickets_booked, booking.event_id],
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

export const bookingService = { createBooking, getMyBookings, cancelBooking };
