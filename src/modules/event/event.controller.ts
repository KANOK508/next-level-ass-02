import type { Request, Response } from "express";
import { getUser } from "../../utils/getUser";
import { parseId } from "../../utils/parseId";
import { sendSuccess } from "../../utils/response";
import { eventService } from "./event.service";

export const eventController = {
  async create(req: Request, res: Response): Promise<void> {
    const event = await eventService.create(getUser(req), req.body);
    sendSuccess(res, 201, "Event created successfully", event);
  },

  async list(req: Request, res: Response): Promise<void> {
    const events = await eventService.list(req.query);
    sendSuccess(res, 200, "Events retrieved successfully", events);
  },

  async getById(req: Request, res: Response): Promise<void> {
    const event = await eventService.getById(parseId(req.params.id));
    sendSuccess(res, 200, "Event retrieved successfully", event);
  },

  async update(req: Request, res: Response): Promise<void> {
    const event = await eventService.update(parseId(req.params.id), getUser(req), req.body);
    sendSuccess(res, 200, "Event updated successfully", event);
  },

  async remove(req: Request, res: Response): Promise<void> {
    await eventService.remove(parseId(req.params.id), getUser(req));
    sendSuccess(res, 200, "Event deleted successfully", null);
  },
};
