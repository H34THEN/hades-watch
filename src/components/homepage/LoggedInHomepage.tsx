import { HomepageDashboard } from "@/components/homepage/HomepageDashboard";
import type { HomepageData } from "@/lib/homepage/queries";
import { getNewOperativeOnboardingProgress } from "@/lib/mmo/onboarding-progress";

export async function LoggedInHomepage({ user, data }: { user: { id: string }; data: HomepageData }) {
  const onboardingProgress = await getNewOperativeOnboardingProgress(user.id);

  return <HomepageDashboard userId={user.id} data={data} onboardingProgress={onboardingProgress} />;
}
