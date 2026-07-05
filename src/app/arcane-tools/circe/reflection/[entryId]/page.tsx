import Link from "next/link";
import { notFound } from "next/navigation";
import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceSpecterPanel } from "@/components/circe/CirceSpecterPanel";
import { CirceShell } from "@/components/circe/CirceShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceEntryForUser, getOrCreateCirceSettings } from "@/lib/circe/queries";
import { regulateToolHref } from "@/lib/circe/regulation-sessions";

export const metadata = { title: "CIRCE Reflection" };

export default async function CirceReflectionPage({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  const user = await requireApprovedAuth();
  const { entryId } = await params;
  const entry = await getCirceEntryForUser(user.id, entryId);
  if (!entry) notFound();
  const settings = await getOrCreateCirceSettings(user.id);
  const regulateHref = regulateToolHref("/arcane-tools/circe/regulate", entryId);

  return (
    <CirceShell>
      <CircePageHeader title="Reflection" subtitle="I saved this with you." />
      <CirceSpecterPanel settings={settings} context="reflection" />
      <CirceHudPanel accent>
        <p className="text-lg">{entry.reflection ?? "I saved this with you."}</p>
        {entry.colorHex ? (
          <div className="mt-4 flex items-center gap-3">
            <span className={styles.colorOrb} style={{ width: "2.5rem", height: "2.5rem", background: entry.colorHex }} />
            <span className="text-sm text-muted-foreground">{entry.colorHex}</span>
          </div>
        ) : null}
      </CirceHudPanel>
      <div className={`${styles.stepNav} mt-6`}>
        <Link href={regulateHref}>
          <CommandButton>Regulate Now</CommandButton>
        </Link>
        <Link href="/arcane-tools/circe/review">
          <CommandButton variant="secondary">Review</CommandButton>
        </Link>
        <Link href="/arcane-tools/circe/strands">
          <CommandButton variant="secondary">Color Strands</CommandButton>
        </Link>
        <Link href="/arcane-tools/circe">
          <CommandButton>Home</CommandButton>
        </Link>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        You can regulate now, review later, or go home.
      </p>
    </CirceShell>
  );
}
