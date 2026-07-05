"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { createRegulationSession } from "@/lib/circe/actions";
import styles from "@/components/circe/circe.module.css";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import { useRouter } from "next/navigation";

type Phase = "inhale" | "hold" | "exhale";

const PHASE_MS: Record<Phase, number> = { inhale: 4000, hold: 2000, exhale: 6000 };
const DEFAULT_ROUNDS = 3;

export function BreathingPacer() {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<Phase>("inhale");
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const startRef = useRef<number | null>(null);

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
    });
    setSaving(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Entry Saved");
    if (result.data?.entryId) {
      router.push(`/arcane-tools/circe/reflection/${result.data.entryId}`);
    }
  }

  const phaseLabel = phase === "inhale" ? "Inhale 4" : phase === "hold" ? "Hold 2" : "Exhale 6";

  return (
    <div className="space-y-6">
      {status ? <CirceStatusBanner message={status} variant={status === "Entry Saved" ? "ok" : "default"} /> : null}
      <div className="flex flex-col items-center gap-4 py-8">
        <div
          className={styles.colorOrb}
          style={{
            transform: phase === "inhale" ? "scale(1.15)" : phase === "exhale" ? "scale(0.85)" : "scale(1)",
            transition: paused ? "none" : "transform 1s ease-in-out",
            background: "hsl(320 60% 45%)",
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
