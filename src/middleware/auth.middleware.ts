import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { Role } from "../types";
import { AppError } from "../utils/AppError";

const ROLES: Role[] = ["attendee", "organizer"];

const extractToken = (header: string | undefined): string => {
  if (!header) return "";
  const value = header.trim();
  return /^Bearer\s+/i.test(value) ? value.replace(/^Bearer\s+/i, "").trim() : value;
};

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    throw new AppError(401, "Unauthorized: token is missing");
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new AppError(401, "Unauthorized: invalid or expired token");
  }

  if (typeof decoded === "string") {
    throw new AppError(401, "Unauthorized: invalid token payload");
  }

  const id = decoded.id;
  const role = decoded.role;
  if (typeof id !== "number" || !Number.isInteger(id) || !ROLES.includes(role)) {
    throw new AppError(401, "Unauthorized: invalid token payload");
  }

  req.user = { id, role };
  next();
};

export const authorize =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, "Unauthorized: authentication required");
    }
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: you do not have permission to perform this action");
    }
    next();
  };
