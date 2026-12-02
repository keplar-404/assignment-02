import { AppError, FieldError } from "../../utils/AppError";
import { isNonEmptyString, isPositiveInteger, isValidDate, isValidPrice } from "../../utils/validation";

export interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export const validateCreateEvent = (body: CreateEventInput): CreateEventInput => {
  const errors: FieldError[] = [];

  if (!isNonEmptyString(body.title)) {
    errors.push({ field: "title", message: "Title is required" });
  }
  if (!isNonEmptyString(body.description)) {
    errors.push({ field: "description", message: "Description is required" });
  }
  if (!isNonEmptyString(body.category)) {
    errors.push({ field: "category", message: "Category is required" });
  }
  if (!isValidDate(body.date)) {
    errors.push({ field: "date", message: "Date must be a valid date, e.g. 2026-12-10T10:00:00.000Z" });
  }
  if (!isNonEmptyString(body.location)) {
    errors.push({ field: "location", message: "Location is required" });
  }
  if (!isPositiveInteger(body.total_seats)) {
    errors.push({ field: "total_seats", message: "Must be a whole number of at least 1" });
  }
  if (!isValidPrice(body.price)) {
    errors.push({ field: "price", message: "Must be a number, 0 or greater" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return {
    title: body.title.trim(),
    description: body.description.trim(),
    category: body.category.trim(),
    date: body.date,
    location: body.location.trim(),
    total_seats: body.total_seats,
    price: body.price,
  };
};

export const validateUpdateEvent = (body: UpdateEventInput): UpdateEventInput => {
  const errors: FieldError[] = [];
  const data: UpdateEventInput = {};

  if (body.title !== undefined) {
    if (isNonEmptyString(body.title)) data.title = body.title.trim();
    else errors.push({ field: "title", message: "Title cannot be empty" });
  }
  if (body.description !== undefined) {
    if (isNonEmptyString(body.description)) data.description = body.description.trim();
    else errors.push({ field: "description", message: "Description cannot be empty" });
  }
  if (body.category !== undefined) {
    if (isNonEmptyString(body.category)) data.category = body.category.trim();
    else errors.push({ field: "category", message: "Category cannot be empty" });
  }
  if (body.date !== undefined) {
    if (isValidDate(body.date)) data.date = body.date;
    else errors.push({ field: "date", message: "Date must be a valid date, e.g. 2026-12-10T10:00:00.000Z" });
  }
  if (body.location !== undefined) {
    if (isNonEmptyString(body.location)) data.location = body.location.trim();
    else errors.push({ field: "location", message: "Location cannot be empty" });
  }
  if (body.total_seats !== undefined) {
    if (isPositiveInteger(body.total_seats)) data.total_seats = body.total_seats;
    else errors.push({ field: "total_seats", message: "Must be a whole number of at least 1" });
  }
  if (body.price !== undefined) {
    if (isValidPrice(body.price)) data.price = body.price;
    else errors.push({ field: "price", message: "Must be a number, 0 or greater" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }
  if (Object.keys(data).length === 0) {
    throw new AppError(400, "Validation Error", [{ field: "body", message: "At least one field is required to update" }]);
  }

  return data;
};
