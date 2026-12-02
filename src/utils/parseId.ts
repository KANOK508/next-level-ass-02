import { AppError } from "./AppError";

export const parseId = (value: unknown, field = "id"): number => {
  const raw = typeof value === "string" ? value : "";
  if (!/^\d+$/.test(raw)) {
    throw new AppError(400, "Validation Error", [
      { field, message: "Must be a positive integer" },
    ]);
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError(400, "Validation Error", [
      { field, message: "Must be a positive integer" },
    ]);
  }
  return id;
};
