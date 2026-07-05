"use client";

import { useEffect, useState } from "react";
import styles from "@/components/arcane-tools/oracle.module.css";
import { cn } from "@/lib/utils";

type PouchState = "idle" | "shuffling" | "drawing" | "settled";

export function SigilveinPouchDraw({
  active,
  lowStim = false,
  onSettled,
}: {
  active: boolean;
  lowStim?: boolean;
  onSettled?: () => void;
}) {
  const [animState, setAnimState] = useState<PouchState>("idle");
  const state: PouchState = active ? animState : "idle";

  useEffect(() => {
    if (!active) return;

    if (lowStim) {
      const t = window.setTimeout(() => {
        setAnimState("settled");
        onSettled?.();
      }, 0);
      return () => window.clearTimeout(t);
    }

    const t0 = window.setTimeout(() => setAnimState("shuffling"), 0);
    const t1 = window.setTimeout(() => setAnimState("drawing"), 400);
    const t2 = window.setTimeout(() => {
      setAnimState("settled");
      onSettled?.();
    }, 900);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [active, lowStim, onSettled]);

  return (
    <div
      className={cn(
        styles.panel,
        "rounded-sm min-h-[8rem] flex flex-col items-center justify-center p-6 text-center",
        !lowStim && state === "shuffling" && "animate-pulse",
      )}
      aria-live="polite"
    >
      {state === "idle" ? (
        <p className="text-sm text-muted-foreground">The pouch waits. Cast when ready.</p>
      ) : state === "shuffling" ? (
        <p className="font-mono text-sm">Glyphs shuffle in the vein…</p>
      ) : state === "drawing" ? (
        <p className="font-mono text-sm text-primary">The vein opens.</p>
      ) : (
        <>
          <p className="font-mono text-sm text-primary">The vein opens.</p>
          <p className="mt-2 text-xs text-muted-foreground">The glyphs settle.</p>
        </>
      )}
    </div>
  );
}
