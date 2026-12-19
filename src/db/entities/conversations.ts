import { pgTable, uuid, timestamp, varchar, boolean, foreignKey, index } from "drizzle-orm/pg-core";
import { users } from "@/db/entities/users";
import { chats } from "@/db/entities/chats";
import { relations, type InferSelectModel } from "drizzle-orm";

export const conversations = pgTable(
  "conversations",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    userId: uuid("user_id").notNull(),
    name: varchar({ length: 200 }).notNull().default("New Chat"),
    isProperName: boolean("is_proper_name").default(false),
    isNew: boolean("is_new").default(true),
    createdAt: timestamp("created_at", { precision: 6, mode: "string" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { precision: 6, mode: "string" }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_conversation_id").using("btree", table.id.asc().nullsLast().op("uuid_ops")),
    index("idx_conversation_user_id").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "fk_conversations_user",
    }).onDelete("cascade"),
  ],
);

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  user: one(users, {
    fields: [conversations.userId],
    references: [users.id],
  }),
  chats: many(chats),
}));

export type ConversationEntity = InferSelectModel<typeof conversations>;
