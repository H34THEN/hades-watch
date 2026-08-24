import { AGENTS } from "../src/lib/ai/agents/registry";
import { assemblePrompt } from "../src/lib/ai/prompt/assemble-prompt-core";
import { canUserAccessModel, listAccessibleModels } from "../src/lib/ai/models/access";
import {
  MODEL_CATALOG,
  MODEL_CLASS_ROUTING,
  resolveModelByClass,
  getDefaultModelId,
} from "../src/lib/ai/models/catalog";
import { INTELLIGENCE_CAPABILITIES } from "../src/lib/ai/constants";
import { SKILLS } from "../src/lib/ai/skills/registry";
import { TEMPLATES } from "../src/lib/ai/templates/registry";
import { interpolateTemplate } from "../src/lib/ai/templates/interpolate";
import { trimMessagesForContext } from "../src/lib/ai/chat/context-budget";
import type { RoleName } from "../src/generated/prisma/client";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

function uniqueIds(items: { id: string }[]) {
  const ids = items.map((i) => i.id);
  assert(ids.length === new Set(ids).size, "Duplicate registry IDs detected.");
}

uniqueIds(AGENTS);
uniqueIds(SKILLS);
uniqueIds(TEMPLATES);
uniqueIds(MODEL_CATALOG);

assert(getDefaultModelId() === "qwen3-4b-instruct-2507", "default model is Qwen Instruct 2507");
assert(MODEL_CLASS_ROUTING.default === "qwen3-4b-instruct-2507", "default class routes to instruct");
assert(MODEL_CLASS_ROUTING.reasoning === "qwen3-4b-reasoning", "reasoning class routes to original qwen");
assert(MODEL_CLASS_ROUTING.creative === "neural-daredevil-8b", "creative class routes to daredevil");

const instruct = MODEL_CATALOG.find((m) => m.id === "qwen3-4b-instruct-2507")!;
assert(instruct.capabilities.thinking === false, "instruct model thinking false");
assert(instruct.capabilities.tools === true, "instruct model tools true at model layer");
assert(!INTELLIGENCE_CAPABILITIES.tools, "global application tools remain false");

const daredevil = MODEL_CATALOG.find((m) => m.id === "neural-daredevil-8b")!;
assert(daredevil.capabilities.tools === false, "daredevil tools false");

const reasoning = MODEL_CATALOG.find((m) => m.id === "qwen3-4b-reasoning")!;
assert(reasoning.capabilities.thinking === true, "reasoning model thinking true");

for (const agent of AGENTS) {
  assert(agent.systemSkillIds.every((id) => SKILLS.some((s) => s.id === id)), `${agent.id}: missing skill reference`);
  assert(typeof agent.maxOutputTokens === "number", `${agent.id}: maxOutputTokens configured`);
}

const xenoV2 = AGENTS.find((a) => a.id === "underwatch.xenobiologist.v2")!;
assert(Boolean(xenoV2?.allowedToolIds?.includes("xenobiology.generate.v1")), "xeno v2 has generate tool");
assert(xenoV2.outputSchemaId === "xenobiology.generation-intent.v1", "xeno v2 structured intent schema");

const missionTemplate = TEMPLATES.find((t) => t.id === "hadeswatch.mission-concept.v1")!;
const interpolated = interpolateTemplate(missionTemplate, {
  setting: "Underwatch transit hub",
  tone: "civic",
  difficulty: "demanding",
  missionType: "signal audit",
  faction: "Underwatch",
});
assert(!interpolated.missing.length, "mission template missing vars");

const approvedRoles = ["Member"] as RoleName[];
const adminRoles = ["Admin"] as RoleName[];
const memberModels = listAccessibleModels(approvedRoles);
assert(memberModels.some((m) => m.id === "qwen3-4b-instruct-2507"), "member should access instruct model");
assert(!memberModels.some((m) => m.id === "neural-daredevil-8b"), "member should not access daredevil");
assert(!memberModels.some((m) => m.id === "qwen3-4b-reasoning"), "member should not access reasoning model");

assert(canUserAccessModel(adminRoles, daredevil), "admin should access daredevil");
assert(canUserAccessModel(adminRoles, reasoning), "admin should access reasoning");
assert(!canUserAccessModel(approvedRoles, daredevil), "member blocked from daredevil");

const assembled = assemblePrompt({
  userRoles: adminRoles,
  agentId: "underwatch.xenobiologist.v1",
  agentVersion: "1",
  messages: [{ role: "user", content: "Enrich this specimen field notes." }],
});
assert(assembled.system.includes("Xenobiology Identity Preservation"), "xenobiologist skill included");
assert(!assembled.system.includes("127.0.0.1"), "no provider host in system prompt");

assert(resolveModelByClass("creative").id === "neural-daredevil-8b", "creative resolves daredevil");
assert(resolveModelByClass("structured").id === "qwen3-4b-instruct-2507", "structured resolves instruct");

const trimmed = trimMessagesForContext([{ role: "user", content: "x".repeat(50_000) }]);
assert(trimmed[0]!.content.length <= 12_000, "message char cap enforced");

console.log("PASS: underwatch intelligence contracts");
