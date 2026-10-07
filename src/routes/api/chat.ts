import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, type UIMessage } from "ai";

import { streamBloomResponse } from "@/lib/lovable-ai.server";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as { messages?: UIMessage[] };
          if (!Array.isArray(body.messages)) {
            return new Response("Conversación inválida.", { status: 400 });
          }
          const messages = await convertToModelMessages(body.messages);
          return await streamBloomResponse(request, messages);
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return new Response(null, { status: 499 });
          }
          console.error("Bloom chat error", error);
          return new Response("No pude responder en este momento. Inténtalo de nuevo.", {
            status: 500,
          });
        }
      },
    },
  },
});
