import { AppError, FieldError } from "../../utils/AppError";
import { isNonEmptyString, isValidEmail } from "../../utils/validation";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

export interface LoginInput {
  email: string;
  password: string;
}

export const validateSignup = (body: SignupInput): SignupInput => {
  const errors: FieldError[] = [];

  if (!isNonEmptyString(body.name)) {
    errors.push({ field: "name", message: "Name is required" });
  }
  if (!isValidEmail(body.email)) {
    errors.push({ field: "email", message: "Invalid email address" });
  }
  if (typeof body.password !== "string" || body.password.length < 6 || body.password.length > 72) {
    errors.push({ field: "password", message: "Password must be 6 to 72 characters" });
  }
  if (body.role !== undefined && body.role !== "attendee" && body.role !== "organizer") {
    errors.push({ field: "role", message: "Role must be attendee or organizer" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return {
    name: body.name.trim(),
    email: body.email.trim().toLowerCase(),
    password: body.password,
    role: body.role || "attendee",
  };
};

export const validateLogin = (body: LoginInput): LoginInput => {
  const errors: FieldError[] = [];

  if (!isValidEmail(body.email)) {
    errors.push({ field: "email", message: "Invalid email address" });
  }
  if (!isNonEmptyString(body.password)) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return {
    email: body.email.trim().toLowerCase(),
    password: body.password,
  };
};
