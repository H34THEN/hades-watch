# EID0LON Xenobiologist

## Agent

- **ID:** `underwatch.xenobiologist.v2`
- **Model class:** `structured` → Qwen3 4B Instruct 2507
- **v1:** enrichment-only legacy agent (still enabled)

## Workflows

| Mode | Purpose |
|------|---------|
| Synthesize | Concept → intent → generator → artifact |
| Enrich | Field narrative for selected record |
| Explain | Ask Why using deterministic rationale |
| Refine-art | Visualization prompt refinement |
| Evolve | Derive / mutate via generator semantics |

## Tools (agent-scoped)

- `xenobiology.generate.v1`
- `xenobiology.validate-generation.v1`
- `xenobiology.get-own-record.v1`
- `xenobiology.get-public-entry.v1`
- `xenobiology.get-generator-options.v1`

Neural Daredevil receives **no** Xenobiology tool authority.

## API

- Workflow stream: `POST /api/ai/v1/xenobiology/workflow`
- Capabilities: `GET /api/xenobiology/v1/intelligence/capabilities`

## Template

- `xenobiology.synthesis-from-concept.v1` — constraint translation (not final prose)
