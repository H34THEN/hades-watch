import { CheckInFlow } from "@/components/circe/CheckInFlow";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import {
  collectL3Options,
} from "@/lib/circe/taxonomy";
import {
  getCirceColorPresets,
  getCirceEmotionTaxonomyTree,
  getRecentUserColors,
} from "@/lib/circe/queries";

export const metadata = { title: "CIRCE Check-In" };

export default async function CirceCheckInPage() {
  const user = await requireApprovedAuth();
  const [colorPresets, taxonomyTree, recentColors] = await Promise.all([
    getCirceColorPresets(),
    getCirceEmotionTaxonomyTree(),
    getRecentUserColors(user.id),
  ]);
  const secondaryOptions = collectL3Options(taxonomyTree);

  return (
    <CirceShell backHref="/arcane-tools/circe">
      <CircePageHeader title="Body Check-In" subtitle="Start with the body." />
      <CheckInFlow
        colorPresets={colorPresets}
        taxonomyTree={taxonomyTree}
        secondaryOptions={secondaryOptions}
        recentColors={recentColors}
      />
    </CirceShell>
  );
}
