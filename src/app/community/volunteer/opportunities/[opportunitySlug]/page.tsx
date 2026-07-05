import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommunityNav } from "@/components/community/CommunityNav";
import { CommunitySafetyNotice } from "@/components/community/CommunitySafetyNotice";
import { VolunteerResponseForm } from "@/components/community/VolunteerBoard";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { VOLUNTEER_LANES } from "@/lib/community/constants";
import styles from "@/components/mmo/expanded-play.module.css";
import { getVolunteerOpportunityBySlug } from "@/lib/queries/community";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ opportunitySlug: string }>;
}) {
  const { opportunitySlug } = await params;
  const opp = await getVolunteerOpportunityBySlug(opportunitySlug);
  return { title: opp ? `${opp.title} // Volunteer` : "Volunteer Opportunity" };
}

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ opportunitySlug: string }>;
}) {
  const { opportunitySlug } = await params;
  const opportunity = await getVolunteerOpportunityBySlug(opportunitySlug);
  if (!opportunity) notFound();

  const user = await getSessionUser();
  const approved = user ? isApprovedUser(user) : false;

  return (
    <PageShell variant="dashboard" scanlines className={styles.shell} contentClassName={styles.inner}>
      <CommunityNav active="/community/volunteer" />
      <Link href="/community/volunteer" className="mb-4 inline-block font-mono text-xs text-primary hover:underline">
        ← Volunteer Board
      </Link>

      <TerminalPanel title={`volunteer.${opportunity.slug}`}>
        <span className={styles.tag}>Volunteer Opportunity</span>
        <p className="mt-2 font-mono text-xs uppercase text-primary">{VOLUNTEER_LANES[opportunity.lane]}</p>
        <h1 className={`${styles.heroTitle} mt-4 text-xl`}>{opportunity.title}</h1>
        <div className="mt-4 grid gap-2 font-mono text-[10px] text-muted-foreground sm:grid-cols-2">
          <p>Difficulty: {opportunity.difficulty ?? "—"}</p>
          <p>Time: {opportunity.estimatedTime ?? "—"}</p>
          <p>Status: {opportunity.status}</p>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{opportunity.description}</p>
        {opportunity.taskDescription && (
          <div className="mt-4">
            <h2 className="font-mono text-xs uppercase text-primary">Task</h2>
            <p className="mt-1 text-sm whitespace-pre-wrap">{opportunity.taskDescription}</p>
          </div>
        )}
        {opportunity.whatNotToSubmit && (
          <p className="mt-4 text-sm text-amber-500/90">{opportunity.whatNotToSubmit}</p>
        )}
        <div className="mt-6 border-t border-border/40 pt-6">
          <VolunteerResponseForm opportunityId={opportunity.id} disabled={!approved} />
        </div>
      </TerminalPanel>
      <CommunitySafetyNotice />
    </PageShell>
  );
}
