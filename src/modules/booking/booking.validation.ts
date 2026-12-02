import { AppError, FieldError } from "../../utils/AppError";
import { isPositiveInteger } from "../../utils/validation";

export interface CreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

export const validateCreateBooking = (body: CreateBookingInput): CreateBookingInput => {
  const errors: FieldError[] = [];

  if (!isPositiveInteger(body.event_id)) {
    errors.push({ field: "event_id", message: "Must be a whole number of at least 1" });
  }
  if (!isPositiveInteger(body.tickets_booked)) {
    errors.push({ field: "tickets_booked", message: "Must be at least 1" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return { event_id: body.event_id, tickets_booked: body.tickets_booked };
};
