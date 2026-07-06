import { castRunes, castDailySeeded, normalizeCastRunes } from "@/lib/arcane-tools/sigilvein/casting";
import { generateReadingSummary } from "@/lib/arcane-tools/sigilvein/summary";
import { SIGILVEIN_SPREAD_BY_SLUG } from "@/lib/arcane-tools/sigilvein/spreads";
import type {
  SigilveinCastMode,
  SigilveinCastRune,
  SigilveinDisplayMode,
  SigilveinReadingPayload,
  SigilveinRuneOrientation,
  SigilveinShadowMode,
} from "@/lib/arcane-tools/sigilvein/types";

export const SIGILVEIN_PENDING_READING_KEY = "sigilvein-pending-reading-v1";
export const SIGILVEIN_PENDING_SCATTER_KEY = "sigilvein-pending-scatter-v1";

export function buildSigilveinReadingPayload(input: {
  spreadSlug: string;
  question?: string;
  intention?: string;
  castMode: SigilveinCastMode;
  shadowMode: SigilveinShadowMode;
  displayMode: SigilveinDisplayMode;
  themeSlug?: string;
  castRunes: SigilveinCastRune[];
}): SigilveinReadingPayload {
  const spread = SIGILVEIN_SPREAD_BY_SLUG[input.spreadSlug];
  if (!spread) throw new Error("Unknown spread");

  const castRunes = normalizeCastRunes(input.castRunes);
  const payload: SigilveinReadingPayload = {
    spreadSlug: input.spreadSlug,
    spreadTitle: spread.title,
    castMode: input.castMode,
    shadowMode: input.shadowMode,
    displayMode: input.displayMode,
    themeSlug: input.themeSlug,
    question: input.question?.trim() || undefined,
    intention: input.intention?.trim() || undefined,
    castRunes,
    generatedAt: new Date().toISOString(),
  };
  payload.summary = generateReadingSummary(payload);
  return payload;
}

export function performCast(input: {
  spreadSlug: string;
  castMode: SigilveinCastMode;
  shadowMode: SigilveinShadowMode;
  userId?: string;
  localDate?: string;
  manualSelections?: { runeSlug: string; orientation: SigilveinRuneOrientation }[];
}): SigilveinCastRune[] {
  const spread = SIGILVEIN_SPREAD_BY_SLUG[input.spreadSlug];
  if (!spread) throw new Error("Unknown spread");

  if (input.castMode === "manual" && input.manualSelections) {
    return castRunes(spread, { shadowMode: input.shadowMode, manualSelections: input.manualSelections });
  }

  if (input.castMode === "daily_seeded" && input.userId && input.localDate) {
    return castDailySeeded(input.spreadSlug, input.userId, input.localDate, input.shadowMode);
  }

  return castRunes(spread, { shadowMode: input.shadowMode });
}

export function localDateKey(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function getDailyUserKey(userId?: string): string {
  if (userId) return userId;
  if (typeof window === "undefined") return "guest";
  try {
    let id = localStorage.getItem("sigilvein-guest-id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("sigilvein-guest-id", id);
    }
    return `guest:${id}`;
  } catch {
    return "guest";
  }
}

export function dailyCastStorageKey(spreadSlug: string, userKey: string, date: string): string {
  return `sigilvein-daily-v1:${userKey}:${date}:${spreadSlug}`;
}
