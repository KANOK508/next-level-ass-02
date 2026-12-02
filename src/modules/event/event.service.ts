import { pool, withTransaction } from "../../config/db";
import type { AuthUser } from "../../types";
import { AppError } from "../../utils/AppError";
import { validate } from "../../utils/validate";
import { eventRepository, type EventRow } from "./event.repository";
import {
  searchSchema,
  updateEventSchema,
  type CreateEventInput,
} from "./event.validation";

const loadOwnedEvent = async (id: number, user: AuthUser): Promise<EventRow> => {
  const event = await eventRepository.findById(pool, id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== user.id) {
    throw new AppError(403, "Forbidden: you do not own this event");
  }
  return event;
};

export const eventService = {
  create(user: AuthUser, input: CreateEventInput): Promise<EventRow> {
    return eventRepository.create(pool, user.id, input);
  },

  list(query: unknown): Promise<EventRow[]> {
    const { search } = validate(searchSchema, {
      search: typeof query === "object" && query !== null ? (query as Record<string, unknown>).search : undefined,
    });
    return eventRepository.findAll(pool, search);
  },

  async getById(id: number) {
    const row = await eventRepository.findWithOrganizer(pool, id);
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
  },

  async update(id: number, user: AuthUser, body: unknown): Promise<EventRow> {
    await loadOwnedEvent(id, user);
    const input = validate(updateEventSchema, body);

    return withTransaction(async (client) => {
      const event = await eventRepository.findById(client, id, true);
      if (!event) {
        throw new AppError(404, "Event not found");
      }

      let availableSeats: number | undefined;
      if (input.total_seats !== undefined) {
        const sold = await eventRepository.confirmedTickets(client, id);
        availableSeats = input.total_seats - sold;
        if (availableSeats < 0) {
          throw new AppError(400, "total_seats cannot be lower than the number of tickets already sold");
        }
      }

      return eventRepository.update(client, id, input, availableSeats);
    });
  },

  async remove(id: number, user: AuthUser): Promise<void> {
    await loadOwnedEvent(id, user);

    await withTransaction(async (client) => {
      const event = await eventRepository.findById(client, id, true);
      if (!event) {
        throw new AppError(404, "Event not found");
      }
      if (await eventRepository.hasConfirmedBookings(client, id)) {
        throw new AppError(400, "Cannot delete an event that has confirmed bookings");
      }
      await eventRepository.remove(client, id);
    });
  },
};
