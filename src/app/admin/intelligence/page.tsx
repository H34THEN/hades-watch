import { AdminShell } from "@/components/layout/AdminShell";
import { AccessDenied } from "@/components/layout/AccessDenied";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { INTELLIGENCE_CAPABILITIES } from "@/lib/ai/constants";
import { getQueueSnapshot } from "@/lib/ai/chat/run-chat";
import { MODEL_CATALOG, MODEL_CLASS_ROUTING } from "@/lib/ai/models/catalog";
import { reconcileAllModels } from "@/lib/ai/models/discovery";
import { getAIProvider, isMockProviderActive } from "@/lib/ai/providers/factory";
import { isAdmin } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";

export const metadata = { title: "Intelligence Diagnostics" };

export default async function AdminIntelligencePage() {
  const user = await getSessionUser();
  if (!user) {
    return <AccessDenied title="Authentication Required" message="Admin console requires authentication." />;
  }
  if (!isAdmin(user.roles)) {
    return (
      <AccessDenied
        title="Clearance Insufficient"
        message="Intelligence diagnostics require Owner or Admin clearance."
        requiredRole="Owner / Admin"
      />
    );
  }

  const provider = getAIProvider();
  const health = await provider.health();
  const runtime = await reconcileAllModels();
  const queue = getQueueSnapshot();

  return (
    <AdminShell>
      <h1 className="mb-2 font-mono text-2xl tracking-widest uppercase">Underwatch Intelligence</h1>
      <p className="mb-6 text-muted-foreground">Read-only EID0LON / local core diagnostics.</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <TerminalPanel title="Provider">
          <ul className="space-y-1 font-mono text-xs">
            <li>Provider: {provider.id}</li>
            <li>Health: {health.status}</li>
            <li>Detail: {health.detail}</li>
            <li>Mock mode: {isMockProviderActive() ? "yes" : "no"}</li>
            <li>Global tools enabled: {INTELLIGENCE_CAPABILITIES.tools ? "yes" : "no"}</li>
          </ul>
        </TerminalPanel>

        <TerminalPanel title="Generation Queue">
          <ul className="space-y-1 font-mono text-xs">
            <li>Active: {queue.active}</li>
            <li>Queued: {queue.queued}</li>
            <li>Max concurrent: {queue.maxConcurrent}</li>
            <li>Max queued: {queue.maxQueued}</li>
            <li className="text-muted-foreground">Queue is process-local (single Next.js worker).</li>
          </ul>
        </TerminalPanel>
      </div>

      <TerminalPanel title="Model Catalog" className="mt-4">
        <div className="overflow-x-auto">
          <table className="w-full font-mono text-xs">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="p-2">ID</th>
                <th className="p-2">Class</th>
                <th className="p-2">Installed</th>
                <th className="p-2">Available</th>
                <th className="p-2">Tools (model)</th>
                <th className="p-2">Thinking</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_CATALOG.map((model) => {
                const state = runtime.get(model.id);
                return (
                  <tr key={model.id} className="border-t border-border/40">
                    <td className="p-2">{model.label}</td>
                    <td className="p-2">{model.modelClass}</td>
                    <td className="p-2">{state?.installed ? "yes" : "no"}</td>
                    <td className="p-2">{state?.available ? "yes" : "no"}</td>
                    <td className="p-2">{model.capabilities.tools ? "yes" : "no"}</td>
                    <td className="p-2">{model.capabilities.thinking ? "yes" : "no"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </TerminalPanel>

      <TerminalPanel title="Class Routing" className="mt-4">
        <ul className="font-mono text-xs">
          {Object.entries(MODEL_CLASS_ROUTING).map(([modelClass, modelId]) => (
            <li key={modelClass}>
              {modelClass} → {modelId}
            </li>
          ))}
        </ul>
      </TerminalPanel>
    </AdminShell>
  );
}
