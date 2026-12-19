import { db } from "@/db/db";
import { chats } from "@/db/entities";
import { eq } from "drizzle-orm";
import { NotFoundError } from "@/utils/errors";
import type { Chat, ChatType } from "@/utils/types";

export const chatService = {
  getConversationForUser: async (conversationId: string, userId: string) => {
    const conversation = await db.query.conversations.findFirst({
      where: (c, { eq, and }) => and(eq(c.id, conversationId), eq(c.userId, userId)),
    });
    if (!conversation) {
      throw new NotFoundError("Conversation not found or user does not have permission");
    }
    return conversation;
  },

  getChatsOfConversation: async (conversationId: string, userId: string): Promise<Chat[]> => {
    // Verify conversation belongs to user
    const conversation = await db.query.conversations.findFirst({
      where: (c, { eq, and }) => and(eq(c.id, conversationId), eq(c.userId, userId)),
    });

    if (!conversation) {
      throw new NotFoundError("Conversation not found or user does not have permission");
    }

    const data = await db
      .select()
      .from(chats)
      .where(eq(chats.conversationId, conversationId))
      .orderBy(chats.createdAt);

    return data.map((c) => ({
      id: c.id,
      conversationId: c.conversationId,
      content: c.content,
      type: (c.type ?? "QUESTION") as ChatType,
      createdAt: new Date(c.createdAt as unknown as string),
    }));
  },

  saveChat: async (
    conversationId: string,
    content: string,
    type: "QUESTION" | "ANSWER",
  ): Promise<void> => {
    await db.insert(chats).values({
      conversationId,
      content,
      type,
      createdAt: new Date().toISOString(),
    });
  },
};
