import Link from "next/link";
import { CommunityNav } from "@/components/community/CommunityNav";
import { CommunitySafetyNotice } from "@/components/community/CommunitySafetyNotice";
import { CommunityShell } from "@/components/community/CommunityShell";
import { ForumCategoryGrid } from "@/components/community/ForumCategoryGrid";
import { getForumCategories } from "@/lib/queries/community";

export const metadata = {
  title: "Forums // Thread Relay",
};

export default async function ForumsPage() {
  const categories = await getForumCategories();

  return (
    <CommunityShell
      title="FORUMS // THREAD RELAY"
      subtitle="Old-web boards for field notes, lore, missions, ciphers, tools, and underworld chatter."
    >
      <CommunityNav active="/community/forums" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/community/forums/quests"
          className="rounded-lg border border-border/60 p-4 transition hover:border-primary/50"
        >
          <p className="font-mono text-xs tracking-widest text-primary uppercase">Forum Quests</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Turn safe replies, lore questions, welcome threads, and quote echoes into Field Logs and
            rewards.
          </p>
        </Link>
      </div>
      {categories.length === 0 ? (
        <p className="font-mono text-sm text-muted-foreground">
          No forum channels indexed yet. Run the community signals seed.
        </p>
      ) : (
        <ForumCategoryGrid categories={categories} />
      )}
      <CommunitySafetyNotice />
    </CommunityShell>
  );
}
