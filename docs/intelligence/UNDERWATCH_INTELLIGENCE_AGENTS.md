# Underwatch Intelligence Agents

Version-controlled registry: `src/lib/ai/agents/registry.ts`

| ID | Name | Model class → resolved model | maxOutputTokens |
|----|------|------------------------------|-----------------|
| `underwatch.general.v1` | Underwatch General | default → Qwen3 4B Instruct | 512 |
| `underwatch.mission-architect.v1` | Mission Architect | structured → Qwen3 4B Instruct | 800 |
| `underwatch.xenobiologist.v1` | Xenobiologist | structured → Qwen3 4B Instruct | 900 |
| `underwatch.asset-forge.v1` | Asset Forge | creative → Neural Daredevil (fallback default) | 800 |
| `underwatch.lore-archivist.v1` | Lore Archivist | default → Qwen3 4B Instruct | 1000 |
| `underwatch.transmission-writer.v1` | Transmission Writer | structured → Qwen3 4B Instruct | 600 |

Lore Archivist uses the fast default instruct model for archive-safe drafting; creative model remains available via manual model selection.

Agents compose skills — do not embed full system prompts per agent.

Admin diagnostics: `/admin/intelligence` (read-only, Owner/Admin).
