import Link from "next/link";
import { AccessDenied } from "@/components/layout/AccessDenied";
import { XenobiologyNamingModerationPanel } from "@/components/xenobiology/XenobiologyNamingModerationPanel";
import { getNamingModerationQueue } from "@/lib/xenobiology/naming/queries";
import { isModerator } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";

export const metadata = { title: "Xenobiology Naming Moderation" };

export default async function AdminXenobiologyNamingPage() {
  const user = await getSessionUser();
  if (!user || !isModerator(user.roles)) {
    return (
      <AccessDenied
        title="Moderator Clearance Required"
        message="Xenobiology naming moderation requires Moderator clearance or higher."
      />
    );
  }

  const queue = await getNamingModerationQueue({ status: "PENDING" });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-16">
      <div>
        <h1 className="font-mono text-3xl uppercase tracking-widest">Xenobiology Naming</h1>
        <p className="text-muted-foreground">
          Review canonical name proposals from first discoverers. Moderators approve or reject; they do
          not rewrite proposals in this phase.
        </p>
      </div>
      <div className="flex gap-3 text-sm">
        <Link href="/admin/xenobiology/naming" className="underline">
          Pending
        </Link>
        <Link href="/moderation/reports" className="underline">
          General Reports
        </Link>
      </div>
      <XenobiologyNamingModerationPanel queue={queue} />
    </div>
  );
}
