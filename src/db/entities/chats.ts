import { pgTable, uuid, timestamp, varchar, foreignKey, index } from "drizzle-orm/pg-core";
import { conversations } from "@/db/entities/conversations";
import { relations, type InferSelectModel } from "drizzle-orm";

export const chats = pgTable(
  "chats",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    conversationId: uuid("conversation_id").notNull(),
    content: varchar({ length: 5000 }).notNull(),
    type: varchar({ length: 20 }).notNull().default("QUESTION"),
    createdAt: timestamp("created_at", { precision: 6, mode: "string" }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_chat_id").using("btree", table.id.asc().nullsLast().op("uuid_ops")),
    index("idx_chat_conversation_id").using(
      "btree",
      table.conversationId.asc().nullsLast().op("uuid_ops"),
    ),
    foreignKey({
      columns: [table.conversationId],
      foreignColumns: [conversations.id],
      name: "fk_chats_conversation",
    }).onDelete("cascade"),
  ],
);

export const chatsRelations = relations(chats, ({ one }) => ({
  conversation: one(conversations, {
    fields: [chats.conversationId],
    references: [conversations.id],
  }),
}));

export type ChatEntity = InferSelectModel<typeof chats>;
