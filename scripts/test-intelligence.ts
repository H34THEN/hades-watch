import { AGENTS } from "../src/lib/ai/agents/registry";
import { assemblePrompt } from "../src/lib/ai/prompt/assemble-prompt-core";
import { canUserAccessModel, listAccessibleModels } from "../src/lib/ai/models/access";
import { MODEL_CATALOG, resolveModelByClass } from "../src/lib/ai/models/catalog";
import { SKILLS } from "../src/lib/ai/skills/registry";
import { TEMPLATES } from "../src/lib/ai/templates/registry";
import { interpolateTemplate } from "../src/lib/ai/templates/interpolate";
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

for (const agent of AGENTS) {
  assert(agent.systemSkillIds.every((id) => SKILLS.some((s) => s.id === id)), `${agent.id}: missing skill reference`);
}

const missionTemplate = TEMPLATES.find((t) => t.id === "hadeswatch.mission-concept.v1")!;
const interpolated = interpolateTemplate(missionTemplate, {
  setting: "Underwatch transit hub",
  tone: "civic",
  difficulty: "demanding",
  missionType: "signal audit",
  faction: "Underwatch",
});
assert(!interpolated.missing.length, "mission template missing vars");
assert(!interpolated.prompt.includes("{{"), "mission template unresolved placeholders");

const missingRequired = interpolateTemplate(missionTemplate, { tone: "civic", difficulty: "routine", missionType: "y" });
assert(missingRequired.missing.includes("setting"), "required variable detection");
assert(missingRequired.unknown.length === 0, "no unknown keys when omitted");

const approvedRoles = ["Member"] as RoleName[];
const adminRoles = ["Admin"] as RoleName[];
const memberModels = listAccessibleModels(approvedRoles);
assert(memberModels.some((m) => m.id === "qwen3-4b"), "member should access default model");
assert(!memberModels.some((m) => m.id === "neural-daredevil-8b"), "member should not access daredevil");

const daredevil = MODEL_CATALOG.find((m) => m.id === "neural-daredevil-8b")!;
assert(canUserAccessModel(adminRoles, daredevil), "admin should access daredevil");
assert(!canUserAccessModel(approvedRoles, daredevil), "member blocked from daredevil");

const assembled = assemblePrompt({
  userRoles: adminRoles,
  agentId: "underwatch.xenobiologist.v1",
  agentVersion: "1",
  messages: [{ role: "user", content: "Enrich this specimen field notes." }],
});
assert(assembled.system.includes("Xenobiology Identity Preservation"), "xenobiologist skill included");
assert(!assembled.system.includes("127.0.0.1"), "no provider host in system prompt");

assert(resolveModelByClass("creative").modelClass === "creative", "model class alias");

console.log("PASS: underwatch intelligence contracts");
