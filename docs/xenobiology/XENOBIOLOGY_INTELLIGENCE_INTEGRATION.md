# Xenobiology × EID0LON Integration

Phase 6 connects **EID0LON** (`/arcane-tools/eidolon`) with the deterministic **Synthesis Engine** (`/xenobiology/generate`).

## Workflow

**CONCEPT → CONSTRAINTS → SYNTHESIS → ENRICHMENT**

1. User describes a specimen in EID0LON (Xenobiologist v2, Synthesize mode).
2. Server interprets natural language into `xenobiology.generation-intent.v1`.
3. User reviews **Synthesis Parameters** and clicks **Generate Specimen**.
4. Server executes `xenobiology.generate.v1` (deterministic, non-mutating).
5. UI renders **Specimen Signal** artifact + optional narrative stream.
6. User may **Open in Synthesis Engine**, **Save to Field Record**, **Ask Why**, or **Reroll**.

## Handoff

Recipe handoff uses `sessionStorage` key `hadeswatch:xenobiology:handoff-recipe` — not URL query parameters.

## AI assistance provenance

Optional metadata stored in existing `generationProvenance` JSON when saving from EID0LON:

- `assisted`, `agentId`, `agentVersion`, `modelId`, `templateId`, `assistanceType`

Does not affect fingerprint.

## Independence

`/xenobiology/generate` remains fully functional without EID0LON or Ollama.

## Android / companion

`xenobiology.generation-intent.v1` is suitable for future companion constraint forms. Android must never require LLM intent translation for offline generation.
