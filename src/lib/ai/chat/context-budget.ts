import { MAX_CHAT_MESSAGES, MAX_MESSAGE_CHARS } from "@/lib/ai/constants";
import type { AIChatMessage } from "@/lib/ai/types";

/** Approximate context budget — character-based, reserving space for system + output. */
export const APPROX_CONTEXT_CHARS = 24_000;
export const SYSTEM_RESERVE_CHARS = 6_000;
export const OUTPUT_RESERVE_CHARS = 2_000;

export function trimMessagesForContext(
  messages: AIChatMessage[],
  maxMessages = MAX_CHAT_MESSAGES,
): AIChatMessage[] {
  const sliced = messages.slice(-maxMessages);
  const budget = APPROX_CONTEXT_CHARS - SYSTEM_RESERVE_CHARS - OUTPUT_RESERVE_CHARS;
  let total = sliced.reduce((sum, m) => sum + m.content.length, 0);
  const result = [...sliced];

  while (total > budget && result.length > 1) {
    const removed = result.shift();
    if (removed) total -= removed.content.length;
  }

  return result.map((m) => ({
    ...m,
    content: m.content.slice(0, MAX_MESSAGE_CHARS),
  }));
}
