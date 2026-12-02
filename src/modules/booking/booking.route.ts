import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post("/", authenticate, validateBody(createBookingSchema), bookingController.create);
router.get("/", authenticate, bookingController.list);
router.patch("/:id/cancel", authenticate, bookingController.cancel);

export const bookingRoute = router;
