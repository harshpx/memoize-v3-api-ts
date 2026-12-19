import { foreignKey, index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { users } from "@/db/entities/users";
import { relations, type InferSelectModel } from "drizzle-orm";

export const events = pgTable(
  "events",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    title: varchar({ length: 100 }).notNull(),
    description: varchar({ length: 200 }),
    location: varchar(),
    start: timestamp({ precision: 6, mode: "string" }).notNull(),
    end: timestamp({ precision: 6, mode: "string" }).notNull(),
    eventType: varchar("event_type", { length: 50 }).notNull().default("EVENT"),
    eventRepeat: varchar("event_repeat", { length: 50 }).notNull().default("NONE"),
    userId: uuid("user_id").notNull(),
    createdAt: timestamp("created_at", { precision: 6, mode: "string" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { precision: 6, mode: "string" }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_event_id").using("btree", table.id.asc().nullsLast().op("uuid_ops")),
    index("idx_event_user_id").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "fk_events_user",
    }).onDelete("cascade"),
  ],
);

export const eventsRelations = relations(events, ({ one }) => ({
  user: one(users, {
    fields: [events.userId],
    references: [users.id],
  }),
}));

export type EventEntity = InferSelectModel<typeof events>;
