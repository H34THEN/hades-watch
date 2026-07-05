"use client";

import type { CirceUserSettings } from "@/generated/prisma/client";
import {
  resolveDisplaySettings,
  specterSupportLine,
  type CirceSpecterStyle,
} from "@/lib/circe/display-settings";
import styles from "@/components/circe/circe.module.css";
import { cn } from "@/lib/utils";

export function CirceSpecterPanel({
  settings,
  context = "home",
}: {
  settings: CirceUserSettings;
  context?: "home" | "reflection" | "regulation";
}) {
  if (!settings.circeSpecterEnabled) return null;
  if (context === "home" && !settings.circeSpecterHome) return null;
  if (context === "reflection" && !settings.circeSpecterReflection) return null;
  if (context === "regulation" && !settings.circeSpecterRegulation) return null;

  const display = resolveDisplaySettings(settings);
  const style = (settings.circeSpecterStyle as CirceSpecterStyle) ?? "quiet_oracle";
  const line = specterSupportLine(
    style,
    (settings.circeSpecterFrequency as "minimal" | "balanced" | "frequent") ?? "balanced",
  );
  const anim =
    settings.circeSpecterAnimation === "off" || display.lowStim || display.reducedMotion
      ? "off"
      : settings.circeSpecterAnimation;

  const showGlyph = settings.circeSpecterDisplay !== "text_only";
  const showCard = settings.circeSpecterDisplay === "companion_card";

  return (
    <aside
      className={cn(
        styles.specterPanel,
        showCard && styles.specterPanelCard,
        display.lowStim && styles.specterPanelLowStim,
        anim === "subtle" && !display.lowStim && styles.specterPanelSubtle,
      )}
      aria-label="CIRCE Specter companion"
    >
      {showGlyph ? (
        <span className={styles.specterGlyph} aria-hidden>
          {settings.circeSpecterDisplay === "icon" ? "👁" : "◉"}
        </span>
      ) : null}
      <div>
        <p className={styles.sectionLabel}>Specter</p>
        {line ? <p className="text-sm">{line}</p> : null}
        <p className="mt-1 text-[10px] text-muted-foreground">This is only an observation.</p>
      </div>
    </aside>
  );
}
