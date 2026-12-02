# EventHive API

Backend for an event and ticket booking platform. Organizers create events, and attendees (and other organizers) book seats. Seat counts and prices are calculated on the server.

**Stack:** Node.js 22+, TypeScript (strict), Express 5, PostgreSQL via native `pg` (raw parameterized SQL, no ORM), bcrypt, jsonwebtoken. Input validation is plain TypeScript (no validation library).

- **Live URL:** https://assignment-02-keplar404s-projects.vercel.app
- **Interview video:** https://drive.google.com/file/d/15Cieupbwk7PQc3EErgHRkNHezwhDL-L4/view?usp=sharing

## Setup

```bash
git clone https://github.com/<you>/eventhive-api.git
cd eventhive-api
npm install
cp .env.example .env   # then fill in the values
npm run dev            # development (tsx watch)
npm run build && npm start   # production
```

The tables (`users`, `events`, `bookings`) are created automatically on startup (`CREATE TABLE IF NOT EXISTS` in `src/config/db.ts`). The database enforces the integrity rules with `CHECK`, `UNIQUE`, `NOT NULL` and foreign keys.

### Environment variables (`.env.example`)

| Variable | Example | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://user:pass@host:5432/eventhive?sslmode=require` | PostgreSQL connection (NeonDB / Supabase / Aiven) |
| `JWT_SECRET` | long random string | Signs JWTs |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `PORT` | `5000` | HTTP port |

## Project structure

```text
src/
├── app.ts                    # express app, routes, error handling
├── server.ts                 # init DB + listen
├── config/  env.ts, db.ts    # env vars, pg Pool, transaction helper, schema
├── middleware/
│   ├── auth.middleware.ts    # JWT verify + role check -> req.user
│   └── error.middleware.ts   # centralized error handler (AppError)
├── types/express.d.ts        # adds req.user to Express Request
├── utils/  AppError.ts, validation.ts, http.ts
└── modules/
    ├── auth/     route -> controller -> service (+ validation, interface)
    ├── event/    route -> controller -> service (+ validation, interface)
    └── booking/  route -> controller -> service (+ validation, interface)
```

## Authentication

Send the token from `/auth/login` in the `Authorization` header, either as `Bearer <token>` or as the bare `<token>`. The JWT payload is `{ id, role }`.

- Missing, invalid or expired token → `401`
- Wrong role → `403`
- For `:id` routes, the existence check (`404`) runs before the ownership check (`403`)

## Endpoints

Base path: `/api/v1`

| # | Method | Path | Access | Success |
| --- | --- | --- | --- | --- |
| 1 | POST | `/auth/signup` | Public | 201 |
| 2 | POST | `/auth/login` | Public | 200 |
| 3 | POST | `/events` | organizer | 201 |
| 4 | GET | `/events?search=` | Public | 200 |
| 5 | GET | `/events/:id` | Public | 200 |
| 6 | PATCH | `/events/:id` | event owner | 200 |
| 7 | DELETE | `/events/:id` | event owner | 200 |
| 8 | POST | `/bookings` | attendee / organizer | 201 |
| 9 | GET | `/bookings` | any logged-in user | 200 |
| 10 | PATCH | `/bookings/:id/cancel` | booking owner | 200 |

### 1. `POST /auth/signup`
Body: `{ "name", "email", "password", "role"? }`. `role` is `attendee` (the default) or `organizer`.
Returns the user without the password. Errors: `400` validation, `409` email already registered.

### 2. `POST /auth/login`
Body: `{ "email", "password" }` → `{ token, user: { id, name, email, role } }`.
Errors: `400` validation, `401` "Invalid email or password" (the same message for an unknown email and a wrong password).

### 3. `POST /events`
Body: `{ title, description, category, date, location, total_seats, price }`. `organizer_id` is taken from the token, and `available_seats` starts equal to `total_seats`.
Errors: `400`, `401`, `403` (not an organizer).

### 4. `GET /events`
Returns all events, newest first. `?search=` does a case-insensitive partial match on title or description. No match returns `"data": []`.

### 5. `GET /events/:id`
Returns the event with a nested `organizer: { id, name, email }`. Errors: `400` invalid id, `404`.

### 6. `PATCH /events/:id`
Any subset of `title, description, category, date, location, total_seats, price` (at least one). Only the fields you send are changed.
When `total_seats` changes: `available_seats = total_seats - confirmed tickets sold`. If that would go below 0, the request fails with `400`.
Changing `price` doesn't touch existing bookings. Errors: `400`, `401`, `403`, `404`.

### 7. `DELETE /events/:id`
Blocked with `400` while the event has any `confirmed` booking. Cancelled bookings are deleted with the event (cascade). Returns `"data": null`. Errors: `400`, `401`, `403`, `404`.

### 8. `POST /bookings`
Body: `{ event_id, tickets_booked }`. Runs in a transaction with a row lock, so concurrent bookings can't oversell.
Order of checks: `404` event not found, then `403` own event, then `400` event already passed, then `400` "Insufficient available seats for this event".
`total_price = price × tickets_booked` (rounded to 2 decimals). Status is `confirmed`.

### 9. `GET /bookings`
Returns the caller's bookings, newest first, with nested `event: { id, title, date, location }`.

### 10. `PATCH /bookings/:id/cancel`
Order of checks: `400` invalid id, then `404`, then `403` not yours, then `409` already cancelled, then `400` event already started.
Sets the status to `cancelled` and returns the seats to the event.

## Response format

```json
{ "success": true, "message": "...", "data": {} }
{ "success": false, "message": "Validation Error", "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }] }
```

Stack traces and raw SQL errors are never sent to the client.
