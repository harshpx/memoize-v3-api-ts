import { db } from "@/db/db";
import { events } from "@/db/entities";
import { DbQueryError, NotFoundError } from "@/utils/errors";
import type { Event } from "@/utils/types";
import type { EventModifyRequest } from "@/utils/schemas";
import { EventType, EventRepeat } from "@/utils/enums";
import { and, eq, sql } from "drizzle-orm";

const toEvent = (e: {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start: string;
  end: string;
  eventType: string;
  eventRepeat: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}): Event => ({
  id: e.id,
  title: e.title,
  description: e.description ?? undefined,
  location: e.location ?? undefined,
  start: new Date(e.start),
  end: new Date(e.end),
  eventType: (e.eventType ?? EventType.EVENT) as EventType,
  eventRepeat: (e.eventRepeat ?? EventRepeat.NONE) as EventRepeat,
  userId: e.userId,
  createdAt: new Date(e.createdAt),
  updatedAt: new Date(e.updatedAt),
});

export const eventService = {
  fetchEventsByUser: async (userId: string): Promise<Event[]> => {
    const data = await db
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(events.start);

    return data.map(toEvent);
  },

  getUpcomingEventsOfUser: async (userId: string, days: number): Promise<Event[]> => {
    const now = new Date().toISOString();
    const future = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    const data = await db
      .select()
      .from(events)
      .where(
        and(
          eq(events.userId, userId),
          sql`${events.start} >= ${now}`,
          sql`${events.start} <= ${future}`,
        ),
      )
      .orderBy(events.start);

    return data.map(toEvent);
  },

  getEventsByMonthOfUser: async (userId: string, month: number, year: number): Promise<Event[]> => {
    const start = new Date(year, month - 1, 1).toISOString();
    const end = new Date(year, month, 1).toISOString();

    const data = await db
      .select()
      .from(events)
      .where(
        and(
          eq(events.userId, userId),
          sql`${events.start} >= ${start}`,
          sql`${events.start} < ${end}`,
        ),
      )
      .orderBy(events.start);

    return data.map(toEvent);
  },

  createEventByUser: async (userId: string, request: EventModifyRequest): Promise<Event> => {
    const existingUser = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.id, userId),
    });

    if (!existingUser) {
      throw new NotFoundError("User not found");
    }

    const now = new Date().toISOString();
    const [created] = await db
      .insert(events)
      .values({
        userId,
        title: request.title,
        description: request.description ?? null,
        location: request.location ?? null,
        start: request.start,
        end: request.end,
        eventType: request.eventType,
        eventRepeat: request.eventRepeat,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (!created) {
      throw new DbQueryError("Failed to create event");
    }

    return toEvent(created);
  },

  updateEventByUser: async (
    userId: string,
    eventId: string,
    request: EventModifyRequest,
  ): Promise<Event> => {
    const now = new Date().toISOString();
    const [updated] = await db
      .update(events)
      .set({
        title: request.title,
        description: request.description ?? null,
        location: request.location ?? null,
        start: request.start,
        end: request.end,
        eventType: request.eventType,
        eventRepeat: request.eventRepeat,
        updatedAt: now,
      })
      .where(and(eq(events.id, eventId), eq(events.userId, userId)))
      .returning();

    if (!updated) {
      throw new NotFoundError("Event not found or user does not have permission");
    }

    return toEvent(updated);
  },

  deleteEventByUser: async (userId: string, eventId: string): Promise<void> => {
    const [deleted] = await db
      .delete(events)
      .where(and(eq(events.id, eventId), eq(events.userId, userId)))
      .returning({ id: events.id });

    if (!deleted) {
      throw new NotFoundError("Event not found or user does not have permission");
    }
  },
};
