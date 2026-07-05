import { CirceHudPanel } from "@/components/circe/CirceHudPanel";
import { CircePageHeader } from "@/components/circe/CircePageHeader";
import { CirceShell } from "@/components/circe/CirceShell";
import { requireApprovedAuth } from "@/lib/auth/session";
import { CIRCE_EXPORT_SCHEMA, CIRCE_EXPORT_VERSION } from "@/lib/circe/export";
import { CIRCE_DEVICE_SOURCES, CIRCE_IMPORT_SCHEMA_NOTE, DEVICE_SYNC_COPY } from "@/lib/circe/device-sync";

export const metadata = { title: "CIRCE Device Sync" };

export default async function CirceDevicePage() {
  await requireApprovedAuth();
  return (
    <CirceShell backHref="/arcane-tools/circe/settings">
      <CircePageHeader title="Device Sync" subtitle="Opt-in placeholder — web works standalone." />
      <CirceHudPanel accent>
        <p className="text-sm">{DEVICE_SYNC_COPY.standalone}</p>
        <p className="mt-2 text-sm text-muted-foreground">{DEVICE_SYNC_COPY.optIn}</p>
      </CirceHudPanel>

      <CirceHudPanel title="Sources" className="mt-4">
        <ul className="space-y-2 text-sm">
          {CIRCE_DEVICE_SOURCES.map((source) => (
            <li key={source}>
              <span className="font-mono text-primary">{source}</span>
              {source === "WEB" ? " — current standalone tool" : " — future sync target"}
            </li>
          ))}
        </ul>
      </CirceHudPanel>

      <CirceHudPanel title="Export schema" className="mt-4">
        <p className="text-sm">
          Current export schema: <span className="font-mono">{CIRCE_EXPORT_SCHEMA}</span> v{CIRCE_EXPORT_VERSION}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{DEVICE_SYNC_COPY.jsnPlaceholder}</p>
        <p className="mt-2 text-xs text-muted-foreground">{DEVICE_SYNC_COPY.androidPlaceholder}</p>
      </CirceHudPanel>

      <CirceHudPanel title="Import (placeholder)" className="mt-4">
        <p className="text-sm text-muted-foreground">
          Import will be opt-in. CIRCE will not sync private entries without your action.
        </p>
        <button
          type="button"
          disabled
          className="mt-4 cursor-not-allowed border border-border px-4 py-2 text-sm text-muted-foreground opacity-60"
        >
          Upload .JSN export (coming later)
        </button>
        <pre className="mt-4 overflow-x-auto rounded-sm bg-background/40 p-3 text-[10px] text-muted-foreground">
          {JSON.stringify(CIRCE_IMPORT_SCHEMA_NOTE, null, 2)}
        </pre>
      </CirceHudPanel>

      <p className="mt-4 text-xs text-muted-foreground">
        No voice, microphone, or automatic photo capture in this release.
      </p>
    </CirceShell>
  );
}
