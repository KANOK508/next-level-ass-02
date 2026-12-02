import { z } from "zod";

const text = (max: number) => z.string().trim().min(1, "Must not be empty").max(max);

const dateField = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Must be a valid date")
  .transform((value) => new Date(value).toISOString());

const seats = z
  .number()
  .int("Must be an integer")
  .min(1, "Must be greater than 0")
  .max(2147483647, "Too large");

const price = z
  .number()
  .min(0, "Must be 0 or greater")
  .max(99999999.99, "Too large")
  .refine(
    (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
    "Must have at most 2 decimal places",
  );

export const createEventSchema = z.object({
  title: text(255),
  description: z.string().trim().min(1, "Must not be empty"),
  category: text(100),
  date: dateField,
  location: text(255),
  total_seats: seats,
  price,
});

export const updateEventSchema = z
  .object({
    title: text(255).optional(),
    description: z.string().trim().min(1, "Must not be empty").optional(),
    category: text(100).optional(),
    date: dateField.optional(),
    location: text(255).optional(),
    total_seats: seats.optional(),
    price: price.optional(),
  })
  .refine(
    (value) => Object.values(value).some((entry) => entry !== undefined),
    "At least one field must be provided",
  );

export const searchSchema = z.object({
  search: z.string().trim().max(255).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
