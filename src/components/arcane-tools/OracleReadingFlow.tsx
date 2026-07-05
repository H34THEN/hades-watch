"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { OracleReadingResult } from "@/components/arcane-tools/OracleReadingResult";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import { OracleSpreadPicker } from "@/components/arcane-tools/OracleSpreadPicker";
import styles from "@/components/arcane-tools/oracle.module.css";
import { saveOracleReading } from "@/lib/arcane-tools/0rvcl3-actions";
import { ORVCL3_SPREADS, ORVCL3_SPREAD_BY_SLUG } from "@/lib/arcane-tools/0rvcl3-deck";
import { buildReadingPayload, drawSpread } from "@/lib/arcane-tools/0rvcl3-reading";
import { loadOrvcl3Settings } from "@/lib/arcane-tools/0rvcl3-settings";
import type { OracleReadingPayload, OracleReversalMode, OracleRenderMode } from "@/lib/arcane-tools/0rvcl3-types";
import { cn } from "@/lib/utils";

const REVERSAL_OPTIONS: { id: OracleReversalMode; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "on", label: "On" },
  { id: "optional", label: "Optional" },
];

export function OracleReadingFlow({ isAuthenticated }: { isAuthenticated: boolean }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialSpread = searchParams.get("spread") ?? ORVCL3_SPREADS[0].slug;
  const settings = loadOrvcl3Settings();

  const [step, setStep] = useState<"setup" | "result">("setup");
  const [spreadSlug, setSpreadSlug] = useState(initialSpread);
  const [question, setQuestion] = useState("");
  const [reversalMode, setReversalMode] = useState<OracleReversalMode>(settings.reversalDefault);
  const [renderMode] = useState<OracleRenderMode>(settings.renderMode);
  const [reading, setReading] = useState<OracleReadingPayload | null>(null);
  const [privateNote, setPrivateNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const lowStim = settings.cardAnimation === "off";

  const spread = ORVCL3_SPREAD_BY_SLUG[spreadSlug];

  function handleDraw() {
    if (!spread) return;
    const cards = drawSpread(spread, { reversalMode });
    const payload = buildReadingPayload({
      spreadSlug,
      question,
      reversalMode,
      renderMode,
      cards,
    });
    setReading(payload);
    setStep("result");
    setSaveStatus(null);
  }

  async function handleSave() {
    if (!reading) return;
    setSaving(true);
    setSaveStatus(null);
    const result = await saveOracleReading(reading, privateNote);
    setSaving(false);
    if (!result.ok) {
      setSaveStatus(result.error);
      return;
    }
    if (result.data?.readingId) {
      router.push(`/arcane-tools/0rvcl3/read/${result.data.readingId}`);
    }
  }

  const reversalHelp = useMemo(
    () =>
      "Reversed cards are not bad. They may reflect shadow, blockage, delay, inversion, hidden process, or a signal asking for gentler attention.",
    [],
  );

  if (step === "result" && reading) {
    return (
      <div>
        {!isAuthenticated ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Log in to save this reading privately. Nothing is stored until you choose.
          </p>
        ) : (
          <label className="mb-4 block text-sm">
            Private note (optional)
            <textarea
              value={privateNote}
              onChange={(e) => setPrivateNote(e.target.value)}
              rows={3}
              className={cn(styles.textarea, "mt-1")}
              placeholder="Only you will see this."
            />
          </label>
        )}
        <OracleReadingResult
          reading={reading}
          renderMode={renderMode}
          lowStim={lowStim}
          isAuthenticated={isAuthenticated}
          onSave={isAuthenticated ? handleSave : undefined}
          saving={saving}
          saveStatus={saveStatus}
        />
      </div>
    );
  }

  return (
    <div className={cn(lowStim && styles.lowStim)}>
      <OracleSafetyNotice compact />

      <section className="mt-6">
        <p className={styles.sectionLabel}>Choose spread</p>
        <OracleSpreadPicker spreads={ORVCL3_SPREADS} selected={spreadSlug} onSelect={setSpreadSlug} />
      </section>

      <section className={cn(styles.panel, "mt-6 rounded-sm")}>
        <label className="block text-sm">
          Question / Signal / Intention (optional)
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What signal are you asking 0RVCL3 to return?"
            className={cn(styles.input, "mt-1")}
          />
        </label>
        <p className="mt-2 text-xs text-muted-foreground">No question is required.</p>
      </section>

      <section className="mt-6">
        <p className={styles.sectionLabel}>Reversal mode</p>
        <div className={styles.chipGrid}>
          {REVERSAL_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={cn(styles.chip, reversalMode === opt.id && styles.chipSelected)}
              onClick={() => setReversalMode(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{reversalHelp}</p>
      </section>

      <div className={styles.stepNav}>
        <CommandButton onClick={handleDraw}>Shuffle & Draw</CommandButton>
      </div>
    </div>
  );
}
