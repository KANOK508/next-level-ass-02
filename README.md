# EventHive API

Event & ticket booking REST API built with Node.js, Express 5, TypeScript (strict), PostgreSQL (native `pg` Pool, raw parameterized SQL), JWT and bcrypt.

- Live URL: https://YOUR-APP.vercel.app
- Interview video: ADD_YOUR_VIDEO_LINK_HERE

## Setup

```bash
npm install

npm run dev
```

Tables are created automatically on first start.

## Environment variables ()

```
PORT=8000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
```

## Scripts

| Command             | Purpose                                   |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Start with auto-reload                    |
| `npm run typecheck` | Type-check only                           |
| `npm run build`     | Type-check and bundle to `dist/server.js` |
| `npm start`         | Run the built server                      |

## Structure

```
src/
  app.ts  server.ts
  config/       db.ts env.ts
  middleware/   auth.middleware.ts error.middleware.ts validate.middleware.ts
  utils/
  modules/
    auth/  event/  booking/     (route -> controller -> service -> repository)
```

## Responses

Success: `{ "success": true, "message": "...", "data": ... }`

Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

Send the token as `Authorization: Bearer <token>` or `Authorization: <token>`.

## Endpoints

| #   | Method | Path                          | Access                |
| --- | ------ | ----------------------------- | --------------------- |
| 1   | POST   | `/api/v1/auth/signup`         | Public                |
| 2   | POST   | `/api/v1/auth/login`          | Public                |
| 3   | POST   | `/api/v1/events`              | Organizer             |
| 4   | GET    | `/api/v1/events?search=`      | Public                |
| 5   | GET    | `/api/v1/events/:id`          | Public                |
| 6   | PATCH  | `/api/v1/events/:id`          | Organizer (owner)     |
| 7   | DELETE | `/api/v1/events/:id`          | Organizer (owner)     |
| 8   | POST   | `/api/v1/bookings`            | Authenticated         |
| 9   | GET    | `/api/v1/bookings`            | Authenticated         |
| 10  | PATCH  | `/api/v1/bookings/:id/cancel` | Authenticated (owner) |

### 1. POST /api/v1/auth/signup

Body: `{ "name", "email", "password", "role"? }` (`role`: `attendee` default, or `organizer`)
Returns 201 with the user (no password). Errors: 400, 409.

### 2. POST /api/v1/auth/login

Body: `{ "email", "password" }`
Returns 200 with `{ token, user }`. Errors: 400, 401.

### 3. POST /api/v1/events

Body: `{ "title", "description", "category", "date", "location", "total_seats", "price" }`
Returns 201 with the event. `organizer_id` comes from the token. Errors: 400, 401, 403.

### 4. GET /api/v1/events

Optional `search` (ILIKE on title or description). Newest first. Returns 200 with an array.

### 5. GET /api/v1/events/:id

Returns 200 with the event and nested `organizer { id, name, email }`. Errors: 400, 404.

### 6. PATCH /api/v1/events/:id

Body: any of `title, description, category, date, location, total_seats, price` (at least one).
When `total_seats` changes, `available_seats = total_seats - confirmed tickets sold` (400 if negative). Errors: 400, 401, 403, 404.

### 7. DELETE /api/v1/events/:id

Returns 200 with `data: null`. 400 if the event has confirmed bookings. Errors: 401, 403, 404.

### 8. POST /api/v1/bookings

Body: `{ "event_id", "tickets_booked" }`
Returns 201 with the booking. Errors: 400 (validation, insufficient seats, event passed), 401, 403 (own event), 404.

### 9. GET /api/v1/bookings

Returns 200 with the caller's bookings (nested `event`), newest first. Error: 401.

### 10. PATCH /api/v1/bookings/:id/cancel

Returns 200 with the cancelled booking and restores seats. Errors: 400 (invalid id, event passed), 401, 403, 404, 409.
# next-level-ass-02
