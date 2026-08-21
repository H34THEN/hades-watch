# Underwatch Intelligence Agents

Version-controlled registry: `src/lib/ai/agents/registry.ts`

| ID | Name | Model class | Purpose |
|----|------|-------------|---------|
| `underwatch.general.v1` | Underwatch General | default | General chat/brainstorm |
| `underwatch.mission-architect.v1` | Mission Architect | structured | Mission drafts (no DB write) |
| `underwatch.xenobiologist.v1` | Xenobiologist | structured | Xenobiology narrative enrichment |
| `underwatch.asset-forge.v1` | Asset Forge | creative | Visual prompt packets |
| `underwatch.lore-archivist.v1` | Lore Archivist | default | Lore/archive drafts |
| `underwatch.transmission-writer.v1` | Transmission Writer | structured | Transmission drafts |

Agents compose skills — do not embed full system prompts per agent.

Future admin workshop: `/admin/intelligence` (planned, not implemented).
