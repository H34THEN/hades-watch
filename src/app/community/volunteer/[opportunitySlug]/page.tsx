import { redirect } from "next/navigation";

export default async function LegacyVolunteerDetailRedirect({
  params,
}: {
  params: Promise<{ opportunitySlug: string }>;
}) {
  const { opportunitySlug } = await params;
  redirect(`/community/volunteer/opportunities/${opportunitySlug}`);
}
