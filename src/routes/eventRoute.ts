import { validateRequest } from "@/middlewares/validateRequest";
import { eventService } from "@/services/eventService";
import { apiResponse } from "@/utils/common";
import { EventModifySchema } from "@/utils/schemas";
import type { AppEnv } from "@/utils/types";
import { Hono } from "hono";

const eventRouter = new Hono<AppEnv>();

eventRouter.get("/all", async (c) => {
  const userId = c.get("userId") as string;
  const response = await eventService.fetchEventsByUser(userId);
  return c.json(apiResponse(response));
});

eventRouter.get("/upcoming", async (c) => {
  const userId = c.get("userId") as string;
  const days = Number(c.req.query("days") || "7");
  const response = await eventService.getUpcomingEventsOfUser(userId, days);
  return c.json(apiResponse(response));
});

eventRouter.get("/monthly", async (c) => {
  const userId = c.get("userId") as string;
  const month = Number(c.req.query("month"));
  const year = Number(c.req.query("year"));
  const response = await eventService.getEventsByMonthOfUser(userId, month, year);
  return c.json(apiResponse(response));
});

eventRouter.post("/", validateRequest(EventModifySchema), async (c) => {
  const userId = c.get("userId") as string;
  const request = c.req.valid("json");
  const response = await eventService.createEventByUser(userId, request);
  return c.json(apiResponse(response));
});

eventRouter.put("/:id", validateRequest(EventModifySchema), async (c) => {
  const userId = c.get("userId") as string;
  const eventId = c.req.param("id");
  const request = c.req.valid("json");
  const response = await eventService.updateEventByUser(userId, eventId, request);
  return c.json(apiResponse(response));
});

eventRouter.delete("/:id", async (c) => {
  const userId = c.get("userId") as string;
  const eventId = c.req.param("id");
  const response = await eventService.deleteEventByUser(userId, eventId);
  return c.json(apiResponse(response));
});

export default eventRouter;
