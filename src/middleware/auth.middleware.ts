import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

type Role = "attendee" | "organizer";

interface TokenPayload {
  id: number;
  role: Role;
}

export const auth = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {

    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Unauthorized: token missing");
    }

    let token = header;
    if (header.startsWith("Bearer ")) {
      token = header.slice(7);
    }


    let payload: TokenPayload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    } catch {
      throw new AppError(401, "Unauthorized: invalid or expired token");
    }

    if (typeof payload.id !== "number" || (payload.role !== "attendee" && payload.role !== "organizer")) {
      throw new AppError(401, "Unauthorized: invalid token");
    }

    req.user = { id: payload.id, role: payload.role };

    if (allowedRoles.length > 0 && !allowedRoles.includes(payload.role)) {
      throw new AppError(403, "Forbidden: you do not have permission");
    }

    next();
  };
};
