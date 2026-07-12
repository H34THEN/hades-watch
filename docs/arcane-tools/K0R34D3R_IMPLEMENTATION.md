# K0R34D3R — Implementation Notes

## Routes

- `/arcane-tools/k0r34d3r` — single-page MVP (source chamber + reader + shelf)

## Registry

- `src/lib/arcane-tools/registry.ts` — `id: k0r34d3r`, navOrder 65

## Data model

- Prisma: `K0R34D3RReadingItem`
- Migration: `20260712160000_k0r34d3r`
- Soft delete via `deletedAt`
- Max 5 active items: `assertK0R34D3RShelfCapacity()` in `src/lib/arcane-tools/k0r34d3r/queries.ts`

## Server actions

- `src/lib/actions/k0r34d3r.ts`

## Libraries

- `src/lib/arcane-tools/k0r34d3r/tokenize.ts` — tokenize + chunk + delay
- `src/lib/arcane-tools/k0r34d3r/extract-pdf.ts` — `pdf-parse`
- `src/lib/arcane-tools/k0r34d3r/extract-epub.ts` — `jszip` + plain-text strip
- `src/lib/arcane-tools/k0r34d3r/extract-article.ts` — SSRF-safe fetch + HTML to text

## UI

- `src/components/arcane-tools/k0r34d3r/K0R34D3RApp.tsx` — client orchestration
- `src/components/arcane-tools/k0r34d3r/K0R34D3RShell.tsx`

## Storage

- Env: `K0R34D3R_UPLOAD_DIR`
- Default dev: `./storage/uploads/k0r34d3r`
- Production: `/var/lib/hades-watch/k0r34d3r` (see `K0R34D3R_DEPLOYMENT_CHECK.md`)
- Files deleted when saved item is soft-deleted

## Production deploy

See `docs/arcane-tools/K0R34D3R_DEPLOYMENT_CHECK.md` for VPS checklist, env setup, and authenticated QA.

## Dependencies added

- `pdf-parse` — PDF text extraction (server-only)
- `jszip` — EPUB archive parsing (server-only)

## Auth

Follows Arcane Tools convention: `requireApprovedAuth()` on page; shelf actions require approved user.
