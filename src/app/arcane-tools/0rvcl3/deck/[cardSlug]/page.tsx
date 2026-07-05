import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { OracleCardFace } from "@/components/arcane-tools/OracleCardFace";
import { OraclePageHeader, OracleShell } from "@/components/arcane-tools/OracleShell";
import { OracleSafetyNotice } from "@/components/arcane-tools/OracleSafetyNotice";
import styles from "@/components/arcane-tools/oracle.module.css";
import { CommandButton } from "@/components/terminal/CommandButton";
import { requireApprovedAuth } from "@/lib/auth/session";
import { ORVCL3_CARD_BY_SLUG } from "@/lib/arcane-tools/0rvcl3-deck";

export const metadata = { title: "0RVCL3 Card" };

export default async function Orvcl3CardDetailPage({
  params,
}: {
  params: Promise<{ cardSlug: string }>;
}) {
  await requireApprovedAuth();
  const { cardSlug } = await params;
  const card = ORVCL3_CARD_BY_SLUG[cardSlug];
  if (!card) notFound();

  return (
    <PageShell variant="dashboard" scanlines>
      <OracleShell backHref="/arcane-tools/0rvcl3/deck" backLabel="Deck Browser">
        <OraclePageHeader
          title={card.standardName}
          subtitle={card.oracleTitle}
        />

        <div className="grid gap-6 md:grid-cols-[min(260px,100%)_1fr]">
          <OracleCardFace card={card} />
          <div className={`${styles.panel} rounded-sm`}>
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className={styles.sectionLabel}>Arcana / Suit</dt>
                <dd>
                  {card.arcana === "major" ? "Major Arcana" : card.suit}
                  {card.number ? ` · ${card.number}` : ""}
                </dd>
              </div>
              {card.element ? (
                <div>
                  <dt className={styles.sectionLabel}>Element</dt>
                  <dd>{card.element}</dd>
                </div>
              ) : null}
              <div>
                <dt className={styles.sectionLabel}>Core Keywords</dt>
                <dd>{card.keywords.join(", ")}</dd>
              </div>
              <div>
                <dt className={styles.sectionLabel}>Hades Watch Signal</dt>
                <dd>{card.signal}</dd>
              </div>
              <div>
                <dt className={styles.sectionLabel}>Upright Meaning</dt>
                <dd>{card.uprightMeaning}</dd>
              </div>
              <div>
                <dt className={styles.sectionLabel}>Reversed Meaning</dt>
                <dd>{card.reversedMeaning}</dd>
              </div>
              <div>
                <dt className={styles.sectionLabel}>Reflection Prompt</dt>
                <dd className="italic">{card.reflectionPrompt}</dd>
              </div>
              {card.renderNote ? (
                <div>
                  <dt className={styles.sectionLabel}>Arcane Tool Note</dt>
                  <dd className="text-muted-foreground">{card.renderNote}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>

        <OracleSafetyNotice compact />

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/arcane-tools/0rvcl3/read">
            <CommandButton>Start Reading</CommandButton>
          </Link>
          <Link href="/arcane-tools/0rvcl3/deck">
            <CommandButton variant="secondary">Back to Deck</CommandButton>
          </Link>
        </div>
      </OracleShell>
    </PageShell>
  );
}
