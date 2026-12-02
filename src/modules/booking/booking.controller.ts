import type { Request, Response } from "express";
import { getUser } from "../../utils/getUser";
import { parseId } from "../../utils/parseId";
import { sendSuccess } from "../../utils/response";
import { bookingService } from "./booking.service";

export const bookingController = {
  async create(req: Request, res: Response): Promise<void> {
    const booking = await bookingService.create(getUser(req), req.body);
    sendSuccess(res, 201, "Tickets booked successfully", booking);
  },

  async list(req: Request, res: Response): Promise<void> {
    const bookings = await bookingService.listForUser(getUser(req));
    sendSuccess(res, 200, "Bookings retrieved successfully", bookings);
  },

  async cancel(req: Request, res: Response): Promise<void> {
    const booking = await bookingService.cancel(parseId(req.params.id), getUser(req));
    sendSuccess(res, 200, "Booking cancelled successfully", booking);
  },
};
