import Link from "next/link";
import { notFound } from "next/navigation";
import { CirceCodexCard } from "@/components/circe/CirceCodexCard";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { resolveDisplaySettings } from "@/lib/circe/display-settings";
import { getCirceCodexEntryById, getOrCreateCirceSettings } from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Codex Entry" };

export default async function CirceCodexDetailPage({
  params,
}: {
  params: Promise<{ taxonomyId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { taxonomyId } = await params;
  const [detail, settings] = await Promise.all([
    getCirceCodexEntryById(user.id, taxonomyId),
    getOrCreateCirceSettings(user.id),
  ]);
  if (!detail) notFound();
  const display = resolveDisplaySettings(settings);

  return (
    <CirceShell backHref="/arcane-tools/circe/codex">
      <CircePageHeader title={detail.l3} subtitle={`${detail.l1} · ${detail.l2}`} />
      <div className="mb-6 max-w-md">
        <CirceCodexCard entry={detail} display={display} />
      </div>
      <CirceHudPanel title="codex.detail">
        {detail.l3Description ? <p className="text-sm">{detail.l3Description}</p> : null}
        <dl className="mt-4 grid gap-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Recent Appearances</dt>
            <dd>{detail.usageCount} in your private entries</dd>
          </div>
          {detail.bodyEchoes.length > 0 ? (
            <div>
              <dt className="text-muted-foreground">Body Echoes</dt>
              <dd>{detail.bodyEchoes.map((b) => `${b.area} (${b.count}×)`).join(", ")}</dd>
              <dd className="text-xs text-muted-foreground">
                This tone appeared with these body signals in your private entries.
              </dd>
            </div>
          ) : null}
          {detail.recentColorHexes.length > 0 ? (
            <div>
              <dt className="text-muted-foreground">Color Echoes</dt>
              <dd className="mt-1 flex gap-2">
                {detail.recentColorHexes.map((hex) => (
                  <span key={hex} className={styles.colorOrb} style={{ width: "1.5rem", height: "1.5rem", background: hex }} />
                ))}
              </dd>
              <dd className="text-xs text-muted-foreground">
                This tone appeared with these colors in your private entries.
              </dd>
            </div>
          ) : null}
          {detail.intensityMin != null && detail.intensityMax != null ? (
            <div>
              <dt className="text-muted-foreground">Signal Strength Range</dt>
              <dd>
                {detail.intensityMin}–{detail.intensityMax}
              </dd>
            </div>
          ) : null}
          {detail.regulationTools.length > 0 ? (
            <div>
              <dt className="text-muted-foreground">Support Tools</dt>
              <dd>{detail.regulationTools.join(", ")}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">This is only an observation.</p>
        {detail.usageCount > 0 ? (
          <Link
            href={`/arcane-tools/circe/review?emotionL1=${encodeURIComponent(detail.l1)}`}
            className="mt-4 inline-block text-sm text-primary hover:underline"
          >
            View in review
          </Link>
        ) : null}
      </CirceHudPanel>
    </CirceShell>
  );
}
