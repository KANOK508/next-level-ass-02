import type { Request } from "express";
import type { AuthUser } from "../types";
import { AppError } from "./AppError";

export const getUser = (req: Request): AuthUser => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized: authentication required");
  }
  return req.user;
};
