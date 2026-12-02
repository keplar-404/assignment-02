import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

export const bookingRoutes = Router();

bookingRoutes.post("/", auth("attendee", "organizer"), bookingController.createBooking);
bookingRoutes.get("/", auth(), bookingController.getMyBookings);
bookingRoutes.patch("/:id/cancel", auth(), bookingController.cancelBooking);
