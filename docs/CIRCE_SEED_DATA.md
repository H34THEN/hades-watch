# CIRCE Seed Data

```bash
npm run db:seed:circe
```

Script: `prisma/scripts/seed-circe.ts`

Seeds:

- Color presets (CYAN, GREEN, RED, …)
- Regulation tools (breathing, body-anchor, 54321, sensory-reset, bilateral-tap)
- L1/L2/L3 emotion taxonomy (~72 rows)

Static lists (not DB tables):

- Body areas — `src/lib/circe/reference-data.ts`
- Body sensations
- Emotional tones

Taxonomy builder: `prisma/seed/circe/emotionTaxonomy.ts`
