import type { Db } from "../../config/db";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

export interface EventRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizerRow extends EventRow {
  organizer_name: string;
  organizer_email: string;
}

const COLUMNS =
  "id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at";

const UPDATABLE = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, "\\$&");

export const eventRepository = {
  async create(db: Db, organizerId: number, input: CreateEventInput): Promise<EventRow> {
    const result = await db.query(
      `INSERT INTO events
         (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
       RETURNING ${COLUMNS}`,
      [
        input.title,
        input.description,
        input.category,
        input.date,
        input.location,
        input.total_seats,
        input.price,
        organizerId,
      ],
    );
    return (result.rows as EventRow[])[0] as EventRow;
  },

  async findAll(db: Db, search?: string): Promise<EventRow[]> {
    if (search) {
      const result = await db.query(
        `SELECT ${COLUMNS} FROM events
         WHERE title ILIKE $1 OR description ILIKE $1
         ORDER BY created_at DESC, id DESC`,
        [`%${escapeLike(search)}%`],
      );
      return result.rows as EventRow[];
    }
    const result = await db.query(
      `SELECT ${COLUMNS} FROM events ORDER BY created_at DESC, id DESC`,
    );
    return result.rows as EventRow[];
  },

  async findById(db: Db, id: number, lock = false): Promise<EventRow | undefined> {
    const result = await db.query(
      `SELECT ${COLUMNS} FROM events WHERE id = $1${lock ? " FOR UPDATE" : ""}`,
      [id],
    );
    return (result.rows as EventRow[])[0];
  },

  async findWithOrganizer(db: Db, id: number): Promise<EventWithOrganizerRow | undefined> {
    const result = await db.query(
      `SELECT e.id, e.title, e.description, e.category, e.date, e.location, e.total_seats,
              e.available_seats, e.price, e.organizer_id, e.created_at, e.updated_at,
              u.name AS organizer_name, u.email AS organizer_email
       FROM events e
       JOIN users u ON u.id = e.organizer_id
       WHERE e.id = $1`,
      [id],
    );
    return (result.rows as EventWithOrganizerRow[])[0];
  },

  async confirmedTickets(db: Db, eventId: number): Promise<number> {
    const result = await db.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId],
    );
    return (result.rows as { sold: number }[])[0]?.sold ?? 0;
  },

  async update(
    db: Db,
    id: number,
    input: UpdateEventInput,
    availableSeats: number | undefined,
  ): Promise<EventRow> {
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const column of UPDATABLE) {
      const value = input[column];
      if (value !== undefined) {
        values.push(value);
        sets.push(`${column} = $${values.length}`);
      }
    }

    if (availableSeats !== undefined) {
      values.push(availableSeats);
      sets.push(`available_seats = $${values.length}`);
    }

    sets.push("updated_at = NOW()");
    values.push(id);

    const result = await db.query(
      `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING ${COLUMNS}`,
      values,
    );
    return (result.rows as EventRow[])[0] as EventRow;
  },

  async remove(db: Db, id: number): Promise<void> {
    await db.query("DELETE FROM events WHERE id = $1", [id]);
  },

  async hasConfirmedBookings(db: Db, eventId: number): Promise<boolean> {
    const result = await db.query(
      "SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
      [eventId],
    );
    return result.rows.length > 0;
  },
};
