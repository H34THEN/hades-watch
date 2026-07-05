import Link from "next/link";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import styles from "@/components/circe/circe.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getCirceRegulationTools } from "@/lib/circe/queries";
import { regulateToolHref } from "@/lib/circe/regulation-sessions";

export const metadata = { title: "CIRCE Regulation" };

const SLUG_ROUTES: Record<string, string> = {
  breathing: "/arcane-tools/circe/regulate/breathing",
  "body-anchor": "/arcane-tools/circe/regulate/body-anchor",
  "54321": "/arcane-tools/circe/regulate/54321",
  "sensory-reset": "/arcane-tools/circe/regulate/sensory-reset",
  "bilateral-tap": "/arcane-tools/circe/regulate/bilateral-tap",
};

export default async function CirceRegulatePage({
  searchParams,
}: {
  searchParams: Promise<{ sourceEntryId?: string }>;
}) {
  await requireApprovedAuth();
  const { sourceEntryId } = await searchParams;
  const tools = await getCirceRegulationTools();

  return (
    <CirceShell>
      <CircePageHeader
        title="Regulate"
        subtitle={
          sourceEntryId
            ? "Support can be recorded without explaining it."
            : "You can regulate now, review later, or go home."
        }
      />
      {sourceEntryId ? (
        <p className="mb-4 text-sm text-muted-foreground">
          Linked to your earlier check-in. Choose a support tool below.
        </p>
      ) : null}
      <div className={styles.grid}>
        {tools.map((tool) => {
          const base = SLUG_ROUTES[tool.slug] ?? "/arcane-tools/circe/regulate";
          const href = regulateToolHref(base, sourceEntryId);
          return (
            <Link key={tool.id} href={href} className={styles.cardLink}>
              <article className={`${styles.panel} ${styles.actionCard} rounded-sm`}>
                <h2 className={styles.actionTitle}>{tool.title}</h2>
                {tool.description ? (
                  <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
                ) : null}
              </article>
            </Link>
          );
        })}
      </div>
    </CirceShell>
  );
}
