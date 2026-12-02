import cors from "cors";
import express, { type Application } from "express";
import { initDB } from "./config/db";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { eventRoute } from "./modules/event/event.route";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({ success: true, message: "EventHive API is running", data: null });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, message: "OK", data: null });
});

app.use(async (_req, _res, next) => {
  await initDB();
  next();
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
