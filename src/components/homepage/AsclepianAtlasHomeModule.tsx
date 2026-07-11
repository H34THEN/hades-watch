import Link from "next/link";
import { DashboardCard } from "@/components/cards/DashboardCard";
import { CommandButton } from "@/components/terminal/CommandButton";

interface AsclepianAtlasHomeModuleProps {
  latestEntryDate: Date | null;
  weekMarkerCount: number;
  markedForReviewCount: number;
}

export function AsclepianAtlasHomeModule({
  latestEntryDate,
  weekMarkerCount,
  markedForReviewCount,
}: AsclepianAtlasHomeModuleProps) {
  return (
    <DashboardCard
      title="Asclepian Atlas"
      description="Private body signal tracking — not diagnosis"
      className="col-span-full lg:col-span-2"
    >
      <p className="mb-4 text-sm text-muted-foreground">
        Map body signals, track sensations, and keep private check-ins without turning them into diagnosis.
      </p>
      <dl className="grid gap-2 font-mono text-xs tracking-wider uppercase sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Latest entry</dt>
          <dd className="text-foreground">
            {latestEntryDate ? latestEntryDate.toLocaleDateString() : "None yet"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Markers this week</dt>
          <dd className="text-foreground">{weekMarkerCount}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">For review</dt>
          <dd className="text-foreground">{markedForReviewCount}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/arcane-tools/asclepian-atlas/new">
          <CommandButton size="sm">New Body Check-In</CommandButton>
        </Link>
        <Link href="/arcane-tools/asclepian-atlas">
          <CommandButton size="sm" variant="outline">
            Open Atlas
          </CommandButton>
        </Link>
      </div>
    </DashboardCard>
  );
}
