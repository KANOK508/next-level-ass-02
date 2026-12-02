import { pool, withTransaction } from "../../config/db";
import type { AuthUser } from "../../types";
import { AppError } from "../../utils/AppError";
import { eventRepository } from "../event/event.repository";
import { bookingRepository, type BookingRow } from "./booking.repository";
import type { CreateBookingInput } from "./booking.validation";

export const bookingService = {
  create(user: AuthUser, input: CreateBookingInput): Promise<BookingRow> {
    return withTransaction(async (client) => {
      const event = await eventRepository.findById(client, input.event_id, true);
      if (!event) {
        throw new AppError(404, "Event not found");
      }
      if (event.organizer_id === user.id) {
        throw new AppError(403, "Organizers cannot book tickets for their own events");
      }
      if (event.date.getTime() <= Date.now()) {
        throw new AppError(400, "This event has already passed");
      }
      if (event.available_seats < input.tickets_booked) {
        throw new AppError(400, "Insufficient available seats for this event");
      }

      await bookingRepository.decrementSeats(client, event.id, input.tickets_booked);
      return bookingRepository.create(client, event.id, user.id, input.tickets_booked);
    });
  },

  async listForUser(user: AuthUser) {
    const rows = await bookingRepository.findByAttendee(pool, user.id);
    return rows.map((row) => ({
      id: row.id,
      event: {
        id: row.event_id,
        title: row.event_title,
        date: row.event_date,
        location: row.event_location,
      },
      tickets_booked: row.tickets_booked,
      total_price: row.total_price,
      status: row.status,
      created_at: row.created_at,
    }));
  },

  cancel(id: number, user: AuthUser): Promise<BookingRow> {
    return withTransaction(async (client) => {
      const booking = await bookingRepository.findById(client, id, true);
      if (!booking) {
        throw new AppError(404, "Booking not found");
      }
      if (booking.attendee_id !== user.id) {
        throw new AppError(403, "Forbidden: this booking belongs to another user");
      }
      if (booking.status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
      }

      const event = await eventRepository.findById(client, booking.event_id, true);
      if (!event) {
        throw new AppError(404, "Event not found");
      }
      if (event.date.getTime() <= Date.now()) {
        throw new AppError(400, "Booking cannot be cancelled after the event has started");
      }

      const cancelled = await bookingRepository.cancel(client, booking.id);
      await bookingRepository.incrementSeats(client, event.id, booking.tickets_booked);
      return cancelled;
    });
  },
};
