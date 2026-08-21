# Underwatch Intelligence Tools

Phase 6 introduces **permissioned, agent-scoped** Xenobiology tools.

Global `INTELLIGENCE_CAPABILITIES.tools` remains **false**. Tools are enabled per agent via `allowedToolIds`.

## Authorization sequence

```text
Model / workflow request
  → tool registry
  → agent permission (allowedToolIds)
  → input Zod validation
  → server executeTool()
  → output Zod validation
  → audit metadata (no prompt bodies)
```

## Xenobiology tools

| ID | Mutating | Purpose |
|----|----------|---------|
| `xenobiology.generate.v1` | No | Run Synthesis Engine from validated intent |
| `xenobiology.validate-generation.v1` | No | Validate recipe / plausibility |
| `xenobiology.get-own-record.v1` | No | Owner-scoped record read by explicit ID |
| `xenobiology.get-public-entry.v1` | No | Public Compendium entry by fingerprint |
| `xenobiology.get-generator-options.v1` | No | Safe catalog options |

## Limits

- Max tool cycles: `MAX_TOOL_CYCLES` (6)
- No shell, SQL, filesystem, arbitrary HTTP, or Reliquary tools

## Model vs application

Qwen Instruct may report model-layer `tools: true`. Application tool execution remains agent-scoped and permissioned — not globally enabled.
