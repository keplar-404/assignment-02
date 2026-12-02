import { Request, Response } from "express";
import { getUserId, parseId, sendResponse } from "../../utils/http";
import { eventService } from "./event.service";
import { validateCreateEvent, validateUpdateEvent } from "./event.validation";

const createEvent = async (req: Request, res: Response) => {
  const data = validateCreateEvent(req.body || {});
  const event = await eventService.createEvent(data, getUserId(req));
  sendResponse(res, 201, "Event created successfully", event);
};

const getEvents = async (req: Request, res: Response) => {
  let search = "";
  if (typeof req.query.search === "string") {
    search = req.query.search.trim();
  }
  const events = await eventService.getEvents(search);
  sendResponse(res, 200, "Events retrieved successfully", events);
};

const getEventById = async (req: Request, res: Response) => {
  const event = await eventService.getEventById(parseId(req.params.id));
  sendResponse(res, 200, "Event retrieved successfully", event);
};

const updateEvent = async (req: Request, res: Response) => {
  const data = validateUpdateEvent(req.body || {});
  const event = await eventService.updateEvent(parseId(req.params.id), data, getUserId(req));
  sendResponse(res, 200, "Event updated successfully", event);
};

const deleteEvent = async (req: Request, res: Response) => {
  await eventService.deleteEvent(parseId(req.params.id), getUserId(req));
  sendResponse(res, 200, "Event deleted successfully", null);
};

export const eventController = { createEvent, getEvents, getEventById, updateEvent, deleteEvent };
