"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { createRegulationSession } from "@/lib/circe/actions";
import { regulationSavedPath } from "@/lib/circe/regulation-sessions";
import styles from "@/components/circe/circe.module.css";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type Phase = "inhale" | "hold" | "exhale";

const PHASE_MS: Record<Phase, number> = { inhale: 4000, hold: 2000, exhale: 6000 };
const DEFAULT_ROUNDS = 3;

export function BreathingPacer({
  sourceEntryId,
  lowStim = false,
  reducedMotion = false,
}: {
  sourceEntryId?: string;
  lowStim?: boolean;
  reducedMotion?: boolean;
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<Phase>("inhale");
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const startRef = useRef<number | null>(null);
  const calmMode = lowStim || reducedMotion;

  const advance = useCallback(() => {
    setPhase((current) => {
      if (current === "inhale") return "hold";
      if (current === "hold") return "exhale";
      setRound((r) => {
        if (r >= DEFAULT_ROUNDS) {
          setRunning(false);
          return r;
        }
        return r + 1;
      });
      if (round >= DEFAULT_ROUNDS) setRunning(false);
      return "inhale";
    });
  }, [round]);

  useEffect(() => {
    if (!running || paused) return;
    const id = window.setTimeout(advance, PHASE_MS[phase]);
    return () => window.clearTimeout(id);
  }, [running, paused, phase, advance]);

  async function saveSession(completed: boolean) {
    setSaving(true);
    setStatus("Saving…");
    const durationSec = Math.round((Date.now() - (startRef.current ?? Date.now())) / 1000);
    const result = await createRegulationSession({
      regulationType: "breathing",
      durationSec,
      completed,
      rounds: round,
      steps: 3,
      sourceEntryId,
    });
    setSaving(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Entry Saved");
    if (result.data?.entryId) {
      router.push(regulationSavedPath(result.data.entryId, sourceEntryId));
    }
  }

  const phaseLabel = phase === "inhale" ? "Inhale 4" : phase === "hold" ? "Hold 2" : "Exhale 6";
  const scale =
    phase === "inhale" ? (calmMode ? "scale(1.05)" : "scale(1.15)") : phase === "exhale" ? "scale(0.9)" : "scale(1)";

  return (
    <div className={cn("space-y-6", calmMode && styles.signalCardLowStim)}>
      {status ? <CirceStatusBanner message={status} variant={status === "Entry Saved" ? "ok" : "default"} /> : null}
      <div className="flex flex-col items-center gap-4 py-8">
        <div
          className={styles.colorOrb}
          style={{
            transform: scale,
            transition: paused || calmMode ? "transform 1.5s ease-in-out" : "transform 1s ease-in-out",
            background: calmMode ? "hsl(320 40% 40%)" : "hsl(320 60% 45%)",
            boxShadow: calmMode ? "none" : undefined,
          }}
        />
        <p className="font-mono text-lg tracking-widest text-primary uppercase">{phaseLabel}</p>
        <p className="text-sm text-muted-foreground">
          Round {round} of {DEFAULT_ROUNDS}
        </p>
      </div>
      <div className={styles.stepNav}>
        {!running ? (
          <CommandButton
            onClick={() => {
              startRef.current = Date.now();
              setRunning(true);
              setPaused(false);
              setRound(1);
              setPhase("inhale");
            }}
          >
            Start
          </CommandButton>
        ) : (
          <CommandButton onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</CommandButton>
        )}
        <CommandButton variant="secondary" disabled={saving} onClick={() => saveSession(running === false && round >= 1)}>
          Save Session
        </CommandButton>
      </div>
    </div>
  );
}
