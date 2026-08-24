"use client";

import { useCallback, useState } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologySpecimenArtifact } from "@/components/arcane-tools/eidolon/XenobiologySpecimenArtifact";
import styles from "@/components/arcane-tools/eidolon/eidolon.module.css";
import { saveEidolonSpecimenAction } from "@/lib/actions/eidolon-xenobiology";
import type { GenerationIntentV1 } from "@/lib/xenobiology/intelligence/generation-intent";
import type { XenobiologyGenerationArtifact } from "@/lib/xenobiology/intelligence/artifact";
import type { GenerationResultV1 } from "@/lib/xenobiology/generation/types";

export type XenobiologyWorkflowMode = "synthesize" | "enrich" | "explain" | "refine-art" | "evolve";

type Props = {
  composer: string;
  modelId: string;
  onStatus: (status: string) => void;
  onAssistantDelta: (text: string) => void;
  onResetAssistant: () => void;
};

export function XenobiologyEidolonPanel({
  composer,
  modelId,
  onStatus,
  onAssistantDelta,
  onResetAssistant,
}: Props) {
  const [mode, setMode] = useState<XenobiologyWorkflowMode>("synthesize");
  const [pendingIntent, setPendingIntent] = useState<GenerationIntentV1 | null>(null);
  const [artifact, setArtifact] = useState<XenobiologyGenerationArtifact | null>(null);
  const [currentResult, setCurrentResult] = useState<GenerationResultV1 | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const consumeStream = useCallback(
    async (res: Response, onIntent?: (intent: GenerationIntentV1) => void) => {
      if (!res.body) throw new Error("No response body.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistant = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as {
            type: string;
            content?: string;
            intent?: GenerationIntentV1;
            artifact?: XenobiologyGenerationArtifact;
            status?: string;
            message?: string;
          };

          if (event.type === "tool_status" && event.status) onStatus(event.status);
          if (event.type === "intent" && event.intent) onIntent?.(event.intent);
          if (event.type === "artifact" && event.artifact) {
            setArtifact(event.artifact);
            setCurrentResult(event.artifact.result);
          }
          if (event.type === "token" && event.content) {
            assistant += event.content;
            onAssistantDelta(assistant);
          }
          if (event.type === "error") throw new Error(event.message ?? "Workflow failed.");
        }
      }
    },
    [onAssistantDelta, onStatus],
  );

  const interpret = async () => {
    if (!composer.trim()) return;
    setBusy(true);
    setError(null);
    onResetAssistant();
    onStatus("INTERPRETING FIELD REQUEST");

    try {
      const res = await fetch("/api/ai/v1/xenobiology/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "interpret",
          modelId: modelId || undefined,
          messages: [{ role: "user", content: composer.trim() }],
          workflow: { mode },
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? "Interpret failed.");
      }
      await consumeStream(res, (intent) => setPendingIntent(intent));
      onStatus("CHANNEL READY");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Interpret failed.");
      onStatus("CHANNEL FAULT");
    } finally {
      setBusy(false);
    }
  };

  const generate = async () => {
    if (!pendingIntent) return;
    setBusy(true);
    setError(null);
    onResetAssistant();
    onStatus("RUNNING XENOBIOLOGY SYNTHESIS ENGINE");

    try {
      const res = await fetch("/api/ai/v1/xenobiology/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          modelId: modelId || undefined,
          messages: [{ role: "user", content: composer.trim() }],
          workflow: { mode, pendingIntent, currentResult: currentResult ?? undefined },
        }),
      });
      if (!res.ok) throw new Error("Generation failed.");
      await consumeStream(res);
      onStatus("SIGNAL COMPLETE");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
      onStatus("CHANNEL FAULT");
    } finally {
      setBusy(false);
    }
  };

  const askWhy = async () => {
    if (!currentResult) return;
    setBusy(true);
    setError(null);
    onResetAssistant();
    onStatus("SIGNAL RECEIVED");

    try {
      const res = await fetch("/api/ai/v1/xenobiology/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "explain",
          modelId: modelId || undefined,
          messages: [{ role: "user", content: composer.trim() || "Explain the locomotion and sensory adaptations." }],
          workflow: { mode: "explain", currentResult },
        }),
      });
      if (!res.ok) throw new Error("Explain failed.");
      await consumeStream(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Explain failed.");
    } finally {
      setBusy(false);
    }
  };

  const rerollSensory = async () => {
    if (!currentResult) return;
    setPendingIntent({
      schema: "xenobiology.generation-intent.v1",
      target: currentResult.provenance.target,
      rerollDomain: "sensory",
    });
    await generate();
  };

  const save = async () => {
    if (!artifact) return;
    setSaving(true);
    setError(null);
    const response = await saveEidolonSpecimenAction({
      resultJson: JSON.stringify(artifact.result),
      title: artifact.workingDesignation,
      modelId,
    });
    setSaving(false);
    if (!response.ok) {
      setError(response.error);
      return;
    }
    if (response.data?.recordId) {
      window.location.href = `/xenobiology/record/${response.data.recordId}`;
    }
  };

  return (
    <div className="space-y-3 border-b border-border/40 pb-3 mb-3">
      <p className={styles.panelTitle}>Xenobiologist Workflow</p>
      <div className={`${styles.toolbar} flex-wrap`}>
        {(["synthesize", "enrich", "explain", "refine-art", "evolve"] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={`${styles.navButton} ${mode === m ? styles.navButtonActive : ""}`}
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === "synthesize" ? (
        <>
          <div className={`${styles.toolbar} flex-wrap`}>
            <CommandButton onClick={interpret} disabled={busy || !composer.trim()}>
              Interpret Concept
            </CommandButton>
            <CommandButton onClick={generate} disabled={busy || !pendingIntent}>
              Generate Specimen
            </CommandButton>
          </div>

          {pendingIntent ? (
            <section className={styles.constraintPanel} aria-label="Synthesis parameters">
              <p className={styles.panelTitle}>Synthesis Parameters</p>
              <dl className={styles.artifactGrid}>
                <div>
                  <dt>Target</dt>
                  <dd>{pendingIntent.target.toUpperCase()}</dd>
                </div>
                <div>
                  <dt>Science</dt>
                  <dd>{(pendingIntent.scienceMode ?? "speculative").toUpperCase()}</dd>
                </div>
              </dl>
              {pendingIntent.constraints ? (
                <pre className="text-[10px] whitespace-pre-wrap mt-2">
                  {JSON.stringify(pendingIntent.constraints, null, 2)}
                </pre>
              ) : null}
            </section>
          ) : null}
        </>
      ) : null}

      {artifact ? (
        <XenobiologySpecimenArtifact
          artifact={artifact}
          onAskWhy={askWhy}
          onReroll={rerollSensory}
          onSave={save}
          saving={saving}
        />
      ) : null}

      {error ? (
        <p className="text-sm text-amber-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
