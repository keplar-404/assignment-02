import { Request, Response } from "express";
import { getUserId, parseId, sendResponse } from "../../utils/http";
import { bookingService } from "./booking.service";
import { validateCreateBooking } from "./booking.validation";

const createBooking = async (req: Request, res: Response) => {
  const data = validateCreateBooking(req.body || {});
  const booking = await bookingService.createBooking(data, getUserId(req));
  sendResponse(res, 201, "Tickets booked successfully", booking);
};

const getMyBookings = async (req: Request, res: Response) => {
  const bookings = await bookingService.getMyBookings(getUserId(req));
  sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

const cancelBooking = async (req: Request, res: Response) => {
  const booking = await bookingService.cancelBooking(parseId(req.params.id), getUserId(req));
  sendResponse(res, 200, "Booking cancelled successfully", booking);
};

export const bookingController = { createBooking, getMyBookings, cancelBooking };
