"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CommandButton } from "@/components/terminal/CommandButton";
import { createRegulationSession } from "@/lib/circe/actions";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CirceStatusBanner } from "@/components/circe/CircePageHeader";
import styles from "@/components/circe/circe.module.css";

interface RegulationStepFlowProps {
  regulationType: string;
  title: string;
  steps: string[];
  dimMode?: boolean;
}

export function RegulationStepFlow({ regulationType, title, steps, dimMode }: RegulationStepFlowProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const startRef = useRef<number | null>(null);

  async function save(completed: boolean) {
    if (startRef.current == null) startRef.current = Date.now();
    setStatus("Saving…");
    const result = await createRegulationSession({
      regulationType,
      durationSec: Math.round((Date.now() - startRef.current) / 1000),
      completed,
      steps: index + 1,
    });
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    setStatus("Entry Saved");
    if (result.data?.entryId) {
      router.push(`/arcane-tools/circe/reflection/${result.data.entryId}`);
    }
  }

  return (
    <div className={dimMode ? styles.dimMode : undefined}>
      {status ? (
        <CirceStatusBanner message={status} variant={status === "Entry Saved" ? "ok" : "default"} />
      ) : null}
      <CirceHudPanel accent title={title}>
        <p className="text-lg">{steps[index]}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Step {index + 1} of {steps.length}
        </p>
      </CirceHudPanel>
      <div className={styles.stepNav}>
        <CommandButton variant="secondary" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
          Back
        </CommandButton>
        {index < steps.length - 1 ? (
          <CommandButton
            onClick={() => {
              if (startRef.current == null) startRef.current = Date.now();
              setIndex((i) => i + 1);
            }}
          >
            Next
          </CommandButton>
        ) : (
          <CommandButton onClick={() => save(true)}>Complete & Save</CommandButton>
        )}
        <CommandButton variant="secondary" onClick={() => save(false)}>
          Save Now
        </CommandButton>
      </div>
    </div>
  );
}

interface BilateralTapPacerProps {
  reducedMotion?: boolean;
}

export function BilateralTapPacer({ reducedMotion }: BilateralTapPacerProps) {
  const router = useRouter();
  const [side, setSide] = useState<"left" | "right">("left");
  const [running, setRunning] = useState(false);
  const [paceMs, setPaceMs] = useState(800);
  const [status, setStatus] = useState<string | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running || reducedMotion) return;
    const id = window.setInterval(() => {
      setSide((s) => (s === "left" ? "right" : "left"));
    }, paceMs);
    return () => window.clearInterval(id);
  }, [running, paceMs, reducedMotion]);

  async function save() {
    if (startRef.current == null) startRef.current = Date.now();
    setStatus("Saving…");
    const result = await createRegulationSession({
      regulationType: "bilateral-tap",
      durationSec: Math.round((Date.now() - startRef.current) / 1000),
      completed: true,
      paceMs,
    });
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    if (result.data?.entryId) router.push(`/arcane-tools/circe/reflection/${result.data.entryId}`);
  }

  return (
    <div>
      {status ? <CirceStatusBanner message={status} /> : null}
      <div className="flex min-h-[12rem] items-center justify-center gap-8 py-8">
        <div
          className={styles.pulseDot}
          style={{
            opacity: side === "left" ? 1 : 0.25,
            transform: side === "left" && running && !reducedMotion ? "scale(1.1)" : "scale(1)",
          }}
        />
        <div
          className={styles.pulseDot}
          style={{
            opacity: side === "right" ? 1 : 0.25,
            transform: side === "right" && running && !reducedMotion ? "scale(1.1)" : "scale(1)",
          }}
        />
      </div>
      <p className="text-center text-sm text-muted-foreground">Follow the pulse if useful.</p>
      <label className="mt-4 block text-sm">
        Pace (ms): {paceMs}
        <input
          type="range"
          min={400}
          max={1400}
          step={100}
          value={paceMs}
          onChange={(e) => setPaceMs(Number(e.target.value))}
          className="mt-1 w-full"
        />
      </label>
      <div className={styles.stepNav}>
        <CommandButton
          onClick={() => {
            if (startRef.current == null) startRef.current = Date.now();
            setRunning((r) => !r);
          }}
        >
          {running ? "Pause" : "Start"}
        </CommandButton>
        <CommandButton variant="secondary" onClick={save}>
          Save Session
        </CommandButton>
      </div>
    </div>
  );
}
