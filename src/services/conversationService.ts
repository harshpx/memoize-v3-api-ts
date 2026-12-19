import { db } from "@/db/db";
import { conversations, users } from "@/db/entities";
import { eq, and } from "drizzle-orm";
import { NotFoundError, DbQueryError } from "@/utils/errors";
import type { Conversation } from "@/utils/types";

export const conversationService = {
  getConversationsOfUser: async (userId: string): Promise<Conversation[]> => {
    const data = await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(conversations.updatedAt);

    return data.map((c) => ({
      id: c.id,
      userId: c.userId,
      name: c.name,
      isProperName: Boolean(c.isProperName),
      isNew: Boolean(c.isNew),
      createdAt: new Date(c.createdAt as unknown as string),
      updatedAt: new Date(c.updatedAt as unknown as string),
    }));
  },

  createNewConversationForUser: async (userId: string): Promise<Conversation> => {
    const userExists = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (userExists.length === 0) {
      throw new NotFoundError("User not found");
    }

    const existingNew = await db.query.conversations.findFirst({
      where: (c, { eq, and }) => and(eq(c.userId, userId), eq(c.isNew, true)),
    });

    if (existingNew) {
      throw new DbQueryError("A new conversation already exists");
    }

    const [newConversation] = await db
      .insert(conversations)
      .values({
        userId,
        name: "New Chat",
        isProperName: false,
        isNew: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();

    if (!newConversation) {
      throw new DbQueryError("Failed to create conversation");
    }

    return {
      id: newConversation.id,
      userId: newConversation.userId,
      name: newConversation.name,
      isProperName: Boolean(newConversation.isProperName),
      isNew: Boolean(newConversation.isNew),
      createdAt: new Date(newConversation.createdAt as unknown as string),
      updatedAt: new Date(newConversation.updatedAt as unknown as string),
    };
  },

  getConversationByIdForUser: async (
    conversationId: string,
    userId: string,
  ): Promise<Conversation> => {
    const conversation = await db.query.conversations.findFirst({
      where: (c, { eq, and }) => and(eq(c.id, conversationId), eq(c.userId, userId)),
    });

    if (!conversation) {
      throw new NotFoundError("Conversation not found");
    }

    return {
      id: conversation.id,
      userId: conversation.userId,
      name: conversation.name,
      isProperName: Boolean(conversation.isProperName),
      isNew: Boolean(conversation.isNew),
      createdAt: new Date(conversation.createdAt as unknown as string),
      updatedAt: new Date(conversation.updatedAt as unknown as string),
    };
  },

  deleteConversationByIdAndUser: async (
    conversationId: string,
    userId: string,
  ): Promise<number> => {
    const deleteResult = await db
      .delete(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)));

    const rowCount = Number(deleteResult.rowCount ?? 0);

    if (rowCount === 0) {
      throw new NotFoundError("Conversation not found or user does not have permission to delete");
    }

    return rowCount;
  },
};
