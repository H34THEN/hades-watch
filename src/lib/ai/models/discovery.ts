import "server-only";

import { OLLAMA_HEALTH_TIMEOUT_MS } from "@/lib/ai/constants";
import { MODEL_CATALOG } from "@/lib/ai/models/catalog";
import type { AIModelDescriptor } from "@/lib/ai/types";

export type ModelRuntimeState = {
  id: string;
  installed: boolean;
  available: boolean;
  providerReachable: boolean;
};

function ollamaBaseUrl(): string {
  return process.env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434";
}

let cachedTags: { names: Set<string>; fetchedAt: number } | null = null;
const TAG_CACHE_MS = 15_000;

async function fetchInstalledModelNames(): Promise<{ names: Set<string>; reachable: boolean }> {
  const now = Date.now();
  if (cachedTags && now - cachedTags.fetchedAt < TAG_CACHE_MS) {
    return { names: cachedTags.names, reachable: true };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OLLAMA_HEALTH_TIMEOUT_MS);
    const res = await fetch(`${ollamaBaseUrl()}/api/tags`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { names: new Set(), reachable: false };

    const data = (await res.json()) as { models?: Array<{ name?: string }> };
    const names = new Set((data.models ?? []).map((m) => m.name).filter(Boolean) as string[]);
    cachedTags = { names, fetchedAt: now };
    return { names, reachable: true };
  } catch {
    return { names: new Set(), reachable: false };
  }
}

export async function reconcileModelRuntime(
  model: AIModelDescriptor,
): Promise<ModelRuntimeState> {
  const { names, reachable } = await fetchInstalledModelNames();
  const installed = names.has(model.providerModelId);
  return {
    id: model.id,
    installed,
    available: reachable && installed,
    providerReachable: reachable,
  };
}

export async function reconcileAllModels(): Promise<Map<string, ModelRuntimeState>> {
  const { names, reachable } = await fetchInstalledModelNames();
  const map = new Map<string, ModelRuntimeState>();
  for (const model of MODEL_CATALOG) {
    const installed = names.has(model.providerModelId);
    map.set(model.id, {
      id: model.id,
      installed,
      available: reachable && installed,
      providerReachable: reachable,
    });
  }
  return map;
}
