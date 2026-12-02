import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { validate } from "../utils/validate";

export const validateBody =
  <T>(schema: ZodType<T>) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    req.body = validate(schema, req.body);
    next();
  };
