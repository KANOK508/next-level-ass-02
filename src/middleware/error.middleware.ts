import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err && typeof err === "object") {
    const candidate = err as { type?: unknown; code?: unknown };
    if (candidate.type === "entity.parse.failed") {
      res.status(400).json({ success: false, message: "Invalid JSON body" });
      return;
    }
    if (candidate.code === "23505") {
      res.status(409).json({ success: false, message: "Resource already exists" });
      return;
    }
    if (candidate.code === "23503") {
      res.status(400).json({ success: false, message: "Related resource does not exist" });
      return;
    }
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};
