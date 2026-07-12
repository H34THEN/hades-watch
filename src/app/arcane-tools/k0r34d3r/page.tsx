import { PageShell } from "@/components/layout/PageShell";
import { K0R34D3RApp } from "@/components/arcane-tools/k0r34d3r/K0R34D3RApp";
import {
  K0R34D3RPageHeader,
  K0R34D3RPrivacyNotice,
  K0R34D3RShell,
} from "@/components/arcane-tools/k0r34d3r/K0R34D3RShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { listK0R34D3RItems } from "@/lib/arcane-tools/k0r34d3r/queries";

export const metadata = {
  title: "K0R34D3R",
  description:
    "Focused reading engine for transmissions, fragments, field notes, PDFs, EPUBs, and article links.",
};

export default async function K0R34D3RPage() {
  const user = await requireApprovedAuth();
  const library = await listK0R34D3RItems(user.id);

  return (
    <PageShell variant="dashboard" scanlines>
      <K0R34D3RShell>
        <K0R34D3RPageHeader
          title="K0R34D3R"
          subtitle="A focused reading engine for transmissions, fragments, field notes, PDFs, EPUBs, and article links."
        />
        <K0R34D3RPrivacyNotice compact />
        <p className="mb-4 max-w-2xl text-sm text-muted-foreground">
          Paste a passage, upload a readable file, or load a public article link into the chamber. K0R34D3R
          feeds it back one fragment at a time, at the speed you choose. Nothing here needs to be fast. The
          point is control, focus, and keeping the signal readable.
        </p>
        <K0R34D3RApp initialLibrary={library} />
      </K0R34D3RShell>
    </PageShell>
  );
}
