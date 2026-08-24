import { z } from "zod";
import { MAX_CHAT_MESSAGES, MAX_MESSAGE_CHARS, MAX_CHAT_REQUEST_BYTES } from "@/lib/ai/constants";

export const aiChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
});

export const aiChatRequestSchema = z.object({
  conversationId: z.string().optional(),
  agentId: z.string().trim().min(1).max(80),
  agentVersion: z.string().trim().min(1).max(16),
  modelId: z.string().trim().max(80).optional(),
  messages: z.array(aiChatMessageSchema).min(1).max(MAX_CHAT_MESSAGES),
  templateInvocation: z
    .object({
      templateId: z.string().trim().min(1).max(80),
      templateVersion: z.string().trim().min(1).max(16),
      variables: z.record(z.string(), z.unknown()),
    })
    .optional(),
  options: z
    .object({
      thinking: z.boolean().optional(),
      stream: z.boolean().optional(),
    })
    .optional(),
});

export type AIChatRequestBody = z.infer<typeof aiChatRequestSchema>;

export function parseChatRequest(input: unknown): AIChatRequestBody {
  const bytes = Buffer.byteLength(JSON.stringify(input ?? {}), "utf8");
  if (bytes > MAX_CHAT_REQUEST_BYTES) {
    throw new Error("Chat request exceeds size limit.");
  }
  const parsed = aiChatRequestSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid chat request.");
  }
  return parsed.data;
}
