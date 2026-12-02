import type { ZodType } from "zod";
import { AppError } from "./AppError";

export const validate = <T>(schema: ZodType<T>, data: unknown): T => {
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : "body",
      message: issue.message,
    }));
    throw new AppError(400, "Validation Error", errors);
  }
  return result.data;
};
