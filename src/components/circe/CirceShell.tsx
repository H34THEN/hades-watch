import { CirceShellClient } from "@/components/circe/CirceShellClient";
import { requireApprovedAuth } from "@/lib/auth/session";
import { getOrCreateCirceSettings } from "@/lib/circe/queries";

interface CirceShellProps {
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}

export async function CirceShell({
  children,
  backHref = "/arcane-tools/circe",
  backLabel = "CIRCE Home",
}: CirceShellProps) {
  const user = await requireApprovedAuth();
  const settings = await getOrCreateCirceSettings(user.id);

  return (
    <CirceShellClient
      backHref={backHref}
      backLabel={backLabel}
      lowStimulationMode={settings.lowStimulationMode}
      reducedMotion={settings.reducedMotion}
    >
      {children}
    </CirceShellClient>
  );
}
