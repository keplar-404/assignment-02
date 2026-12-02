import { Request, Response } from "express";
import { AppError } from "./AppError";

export const sendResponse = (res: Response, statusCode: number, message: string, data: object | null) => {
  res.status(statusCode).json({
    success: true,
    message: message,
    data: data,
  });
};

export const parseId = (value: string | string[]): number => {
  if (typeof value !== "string") {
    throw new AppError(400, "Invalid id");
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new AppError(400, "Invalid id");
  }
  return id;
};

export const getUserId = (req: Request): number => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  return req.user.id;
};
