"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { SigilveinRuneIcon } from "@/components/arcane-tools/sigilvein/SigilveinRuneIcon";
import { SigilveinSafetyNotice } from "@/components/arcane-tools/sigilvein/SigilveinSafetyNotice";
import styles from "@/components/arcane-tools/oracle.module.css";
import { saveSigilveinReading } from "@/lib/actions/sigilvein";
import { orientationLabel } from "@/lib/arcane-tools/sigilvein/casting";
import type { DailyGlyphSpreadSlug } from "@/lib/arcane-tools/sigilvein/daily";
import { buildDailyGlyphReading } from "@/lib/arcane-tools/sigilvein/daily";
import { SIGILVEIN_RUNE_BY_SLUG } from "@/lib/arcane-tools/sigilvein/runes";
import { loadSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import type { SigilveinReadingPayload } from "@/lib/arcane-tools/sigilvein/types";
import { localDateKey, getDailyUserKey } from "@/lib/arcane-tools/sigilvein/reading";
import { useSigilveinTheme } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";
import { cn } from "@/lib/utils";

export function SigilveinDailyGlyphPanel({
  userId,
  isAuthenticated,
  savedReadingId,
  initialSpread,
}: {
  userId?: string;
  isAuthenticated: boolean;
  savedReadingId?: string | null;
  initialSpread?: DailyGlyphSpreadSlug;
}) {
  const router = useRouter();
  const settings = loadSigilveinSettings();
  const { themeSlug } = useSigilveinTheme();
  const [spreadSlug, setSpreadSlug] = useState<DailyGlyphSpreadSlug>(
    initialSpread ?? settings.defaultDailySpreadSlug,
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const localDate = localDateKey();
  const userKey = userId ?? getDailyUserKey();

  const reading: SigilveinReadingPayload = useMemo(
    () =>
      buildDailyGlyphReading({
        userKey,
        spreadSlug,
        shadowMode: settings.defaultShadowMode,
        displayMode: settings.defaultDisplayMode,
        localDate,
      }),
    [userKey, spreadSlug, settings.defaultShadowMode, settings.defaultDisplayMode, localDate],
  );

  const primaryCast = reading.castRunes[0];
  const primaryRune = primaryCast ? SIGILVEIN_RUNE_BY_SLUG[primaryCast.runeSlug] : null;

  async function handleSave() {
    if (!isAuthenticated) {
      setStatus("Log in to save to your Signal Ledger.");
      return;
    }
    setSaving(true);
    setStatus(null);
    const result = await saveSigilveinReading({ ...reading, themeSlug }, note, ["daily"]);
    setSaving(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    if (result.data?.readingId) {
      router.push(`/arcane-tools/sigilvein/reading/${result.data.readingId}`);
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {localDate} · Daily Glyph is a design feature, not fate. The glyph is stable for today so you can
        return to the same question without chasing a different answer.
      </p>

      {!isAuthenticated ? (
        <p className="text-sm text-amber-600/90">
          Logged-out Daily Glyph uses a browser seed. Sign in for a stable daily signal tied to your account.
        </p>
      ) : null}

      <div className={styles.chipGrid}>
        {(["single-glyph", "underworld-thread"] as const).map((s) => (
          <button
            key={s}
            type="button"
            className={cn(styles.chip, spreadSlug === s && styles.chipSelected)}
            onClick={() => setSpreadSlug(s)}
          >
            {s === "single-glyph" ? "Single Glyph" : "Underworld Thread"}
          </button>
        ))}
      </div>

      {savedReadingId ? (
        <p className="text-sm">
          Already saved today.{" "}
          <Link href={`/arcane-tools/sigilvein/reading/${savedReadingId}`} className="text-primary hover:underline">
            Open saved Daily Glyph
          </Link>
        </p>
      ) : null}

      {primaryRune && primaryCast ? (
        <article className={cn(styles.panel, styles.panelAccent, "rounded-sm p-6")}>
          <div className="flex flex-wrap gap-6 items-start">
            <SigilveinRuneIcon
              runeSlug={primaryRune.slug}
              glyph={primaryRune.unicodeGlyph}
              runeName={primaryRune.runeName}
              size={256}
              orientation={primaryCast.orientation}
              forceFallback={settings.forceGlyphFallback}
            />
            <div className="flex-1 min-w-[200px] space-y-2">
              <p className={styles.sectionLabel}>Today&apos;s Glyph</p>
              <h2 className="text-xl font-semibold">
                {primaryRune.unicodeGlyph} {primaryRune.runeName}
              </h2>
              <p className="text-sm text-primary">{primaryRune.hadesWatchTitle}</p>
              <p className="font-mono text-xs uppercase tracking-widest">
                {orientationLabel(primaryCast.orientation)}
              </p>
              <p className="text-sm">{primaryRune.hadesWatchSignal}</p>
              <p className="text-sm italic text-muted-foreground">Vein Question: {primaryRune.reflectionPrompt}</p>
            </div>
          </div>
        </article>
      ) : null}

      <label className="block text-sm">
        Journal note (optional)
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className={cn(styles.textarea, "mt-1 w-full")}
          placeholder="What returns from today's glyph?"
        />
      </label>

      <div className={styles.stepNav}>
        <CommandButton onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save to Ledger"}
        </CommandButton>
        <Link href={`/arcane-tools/sigilvein/read?spread=${spreadSlug}`}>
          <CommandButton variant="secondary">Start Full Reading</CommandButton>
        </Link>
        <Link href="/arcane-tools/sigilvein/read">
          <CommandButton variant="secondary">New Random Cast</CommandButton>
        </Link>
      </div>

      {status ? <p className="text-sm text-primary">{status}</p> : null}

      <SigilveinSafetyNotice compact />
    </div>
  );
}
