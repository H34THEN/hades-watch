import Link from "next/link";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { PlayPromptCompleteForm } from "@/components/mmo/PlayPromptCompleteForm";
import styles from "@/components/mmo/expanded-play.module.css";
import type { PromptWithStatus } from "@/lib/queries/expanded-play";

interface PlayPromptCardProps {
  prompt: PromptWithStatus;
  href?: string;
  showForm?: boolean;
  highlight?: boolean;
  returnHref?: string;
}

export function PlayPromptCard({ prompt, href, showForm = false, highlight = false, returnHref }: PlayPromptCardProps) {
  const meta = prompt.metadata as { echoAuto?: boolean } | null;
  const echoAuto = meta?.echoAuto === true;
  const needsUrl = prompt.reviewRequired && !echoAuto;
  const needsBody = prompt.reviewRequired && !echoAuto;

  const content = (
    <TerminalPanel title={`prompt.${prompt.slug}`} className={highlight ? styles.highlight : undefined}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>{prompt.title}</h2>
        {prompt.userCompleted && <span className={`${styles.tag} ${styles.tagState}`}>Completed</span>}
        {prompt.userPending && <span className={styles.tag}>Review Pending</span>}
        {prompt.reviewRequired && !prompt.userCompleted && (
          <span className={styles.tag}>Review required</span>
        )}
      </div>
      <div className={styles.metaRow}>
        {prompt.factionSlug && <span className={styles.tag}>{prompt.factionSlug}</span>}
        {prompt.category && <span className={styles.tag}>{prompt.category}</span>}
        {prompt.repeatability && <span className={styles.tag}>{prompt.repeatability}</span>}
        {prompt.proofStyle && <span className={styles.tag}>{prompt.proofStyle}</span>}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{prompt.prompt}</p>
      {prompt.rewardSummary && (
        <p className="mt-2 font-mono text-[10px] text-muted-foreground">Reward: {prompt.rewardSummary}</p>
      )}
      {(prompt.badgeHook || prompt.avatarUnlockHook) && (
        <p className="mt-1 font-mono text-[10px] text-muted-foreground">
          {prompt.badgeHook && `Badge: ${prompt.badgeHook}`}
          {prompt.badgeHook && prompt.avatarUnlockHook && " · "}
          {prompt.avatarUnlockHook && `Unlock: ${prompt.avatarUnlockHook}`}
        </p>
      )}
      {prompt.safetyNote && <p className={styles.safetyInline}>{prompt.safetyNote}</p>}
      {prompt.connectedRoute && (
        <Link href={prompt.connectedRoute} className="mt-2 inline-block font-mono text-xs text-primary hover:underline">
          Go to route →
        </Link>
      )}
      {showForm && echoAuto && (
        <p className={styles.relayPending}>
          Echo relay active — use quote-reply in the forum relay. One eligible echo reward per week.
          Rewards require Archivist review. Quote content is not copied into public Field Logs.
        </p>
      )}
      {showForm && !echoAuto && (
        <PlayPromptCompleteForm
          prompt={prompt}
          showBody={needsBody || prompt.reviewRequired}
          showUrl={needsUrl}
          returnHref={returnHref}
        />
      )}
    </TerminalPanel>
  );

  if (href && !showForm) {
    return (
      <Link href={href} className={styles.cardLink}>
        {content}
      </Link>
    );
  }
  return content;
}
