import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";

export const eventRoutes = Router();

eventRoutes.post("/", auth("organizer"), eventController.createEvent);
eventRoutes.get("/", eventController.getEvents);
eventRoutes.get("/:id", eventController.getEventById);
eventRoutes.patch("/:id", auth(), eventController.updateEvent);
eventRoutes.delete("/:id", auth(), eventController.deleteEvent);
