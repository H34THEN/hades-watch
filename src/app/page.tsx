import { PageShell } from "@/components/layout/PageShell";
import { HomepageSessionSync } from "@/components/homepage/HomepageSessionSync";
import { LoggedInHomepage } from "@/components/homepage/LoggedInHomepage";
import { LoggedOutHomepage } from "@/components/homepage/LoggedOutHomepage";
import { PendingMemberHomepage } from "@/components/homepage/PendingMemberHomepage";
import { getHomepageData } from "@/lib/homepage/queries";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Hades Watch",
  description:
    "What the surface buries, the underworld remembers. Invite-only myth-tech web MMO and Underwatch command hub.",
};

export default async function HomePage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <PageShell variant="wide">
        <HomepageSessionSync serverHasUser={false} />
        <LoggedOutHomepage />
      </PageShell>
    );
  }

  if (!isApprovedUser(user)) {
    return (
      <PageShell variant="dashboard" scanlines>
        <HomepageSessionSync serverHasUser />
        <PendingMemberHomepage user={user} />
      </PageShell>
    );
  }

  const data = await getHomepageData(user);

  return (
    <PageShell variant="dashboard" scanlines>
      <HomepageSessionSync serverHasUser />
      <LoggedInHomepage user={user} data={data} />
    </PageShell>
  );
}
