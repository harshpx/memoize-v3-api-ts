
import { conversationService } from "@/services/conversationService";
import { chatService } from "@/services/chatService";
import { apiResponse } from "@/utils/common";
import type { AppEnv } from "@/utils/types";
import { Hono } from "hono";
import { ValidationError } from "@/utils/errors";

const chatRouter = new Hono<AppEnv>();

chatRouter.get("/conversation/all", async (c) => {
  const userId = c.get("userId") as string;
  const response = await conversationService.getConversationsOfUser(userId);
  return c.json(apiResponse(response));
});

chatRouter.post("/conversation/all", async (c) => {
  const userId = c.get("userId") as string;
  const response = await conversationService.getConversationsOfUser(userId);
  return c.json(apiResponse(response));
});

chatRouter.post("/conversation", async (c) => {
  const userId = c.get("userId") as string;
  const response = await conversationService.createNewConversationForUser(userId);
  return c.json(apiResponse(response));
});

chatRouter.get("/conversation/:id", async (c) => {
  const userId = c.get("userId") as string;
  const conversationId = c.req.param("id");
  const response = await conversationService.getConversationByIdForUser(
    conversationId,
    userId
  );
  return c.json(apiResponse(response));
});

chatRouter.delete("/conversation/:id", async (c) => {
  const userId = c.get("userId") as string;
  const conversationId = c.req.param("id");
  const response = await conversationService.deleteConversationByIdAndUser(
    conversationId,
    userId
  );
  return c.json(apiResponse(response));
});

chatRouter.get("/chat/:id", async (c) => {
  const userId = c.get("userId") as string;
  const conversationId = c.req.param("id");
  const response = await chatService.getChatsOfConversation(
    conversationId,
    userId
  );
  return c.json(apiResponse(response));
});

// Ask LLM - SSE streaming
chatRouter.post("/chat/:id", async (c) => {
  const userId = c.get("userId") as string;
  const conversationId = c.req.param("id");
  const query = c.req.query("query");

  if (!query) {
    throw new ValidationError("Query is required");
  }

  await chatService.getConversationForUser(conversationId, userId);
  await chatService.saveChat(conversationId, query, "QUESTION");

  const groqApiKey = process.env.GROQ_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const model = process.env.LLM_MODEL || "llama-3.1-8b-instant";

  if (!groqApiKey && !geminiApiKey) {
    return new Response(
      "data: Error: No LLM API key configured\n\n",
      {
        headers: { "Content-Type": "text/event-stream" },
      }
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let fullResponse = "";

      const send = (data: string) => {
        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
      };

      // Process SSE chunks without losing partial events
      const processStream = async (
        response: Response,
        extractText: (data: any) => string | undefined
      ) => {
        if (!response.ok || !response.body) {
          throw new Error(`LLM request failed: ${response.status}`);
        }

        const reader = response.body
          .pipeThrough(new TextDecoderStream())
          .getReader();

        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();

          if (done) break;

          buffer += value;

          const events = buffer.split("\n");
          buffer = events.pop() ?? "";

          for (const line of events) {
            const trimmed = line.trim();

            if (!trimmed.startsWith("data: ")) continue;

            const dataStr = trimmed.slice(6);

            if (dataStr === "[DONE]") continue;

            try {
              const data = JSON.parse(dataStr);
              const text = extractText(data);

              if (text) {
                fullResponse += text;
                send(text);
              }
            } catch {
              // Ignore malformed or incomplete events
            }
          }
        }
      };

      try {
        // Try Groq first
        if (groqApiKey) {
          try {
            const groqRes = await fetch(
              "https://api.groq.com/openai/v1/chat/completions",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${groqApiKey}`,
                },
                body: JSON.stringify({
                  model,
                  messages: [{ role: "user", content: query }],
                  stream: true,
                  temperature: 0.7,
                }),
              }
            );

            await processStream(groqRes, (data) =>
              data.choices?.[0]?.delta?.content
            );

            await chatService.saveChat(
              conversationId,
              fullResponse,
              "ANSWER"
            );

            send("[DONE]");
            controller.close();
            return;
          } catch (error) {
            console.error("Groq failed:", error);
            fullResponse = "";
          }
        }

        // Fallback to Gemini
        if (geminiApiKey) {
          const geminiModel =
            process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";

          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:streamGenerateContent?alt=sse&key=${geminiApiKey}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                contents: [{ parts: [{ text: query }] }],
              }),
            }
          );

          await processStream(geminiRes, (data) =>
            data.candidates?.[0]?.content?.parts?.[0]?.text
          );

          await chatService.saveChat(
            conversationId,
            fullResponse,
            "ANSWER"
          );

          send("[DONE]");
          controller.close();
          return;
        }

        send("Error: All LLM providers failed");
        controller.close();
      } catch (error) {
        console.error("LLM streaming error:", error);

        send("Error: Failed to generate response");
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
});

export default chatRouter;
