import type { Db } from "../../config/db";

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface BookingWithEventRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}

const COLUMNS =
  "id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at";

export const bookingRepository = {
  async create(
    db: Db,
    eventId: number,
    attendeeId: number,
    tickets: number,
  ): Promise<BookingRow> {
    const result = await db.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       SELECT e.id, $2::int, $3::int, e.price * $3::int
       FROM events e WHERE e.id = $1
       RETURNING ${COLUMNS}`,
      [eventId, attendeeId, tickets],
    );
    return (result.rows as BookingRow[])[0] as BookingRow;
  },

  async findById(db: Db, id: number, lock = false): Promise<BookingRow | undefined> {
    const result = await db.query(
      `SELECT ${COLUMNS} FROM bookings WHERE id = $1${lock ? " FOR UPDATE" : ""}`,
      [id],
    );
    return (result.rows as BookingRow[])[0];
  },

  async findByAttendee(db: Db, attendeeId: number): Promise<BookingWithEventRow[]> {
    const result = await db.query(
      `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
              e.id AS event_id, e.title AS event_title, e.date AS event_date,
              e.location AS event_location
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.attendee_id = $1
       ORDER BY b.created_at DESC, b.id DESC`,
      [attendeeId],
    );
    return result.rows as BookingWithEventRow[];
  },

  async cancel(db: Db, id: number): Promise<BookingRow> {
    const result = await db.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 RETURNING ${COLUMNS}`,
      [id],
    );
    return (result.rows as BookingRow[])[0] as BookingRow;
  },

  async decrementSeats(db: Db, eventId: number, tickets: number): Promise<void> {
    await db.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [tickets, eventId],
    );
  },

  async incrementSeats(db: Db, eventId: number, tickets: number): Promise<void> {
    await db.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [tickets, eventId],
    );
  },
};
