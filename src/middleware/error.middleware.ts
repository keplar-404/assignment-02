import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export const notFound = (req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message, errors: err.errors });
    return;
  } else if (err instanceof SyntaxError) {
    res.status(400).json({ success: false, message: "Invalid JSON body" });
    return;
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};
