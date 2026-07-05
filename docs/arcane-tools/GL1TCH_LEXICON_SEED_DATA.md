# GL1TCH LEXICON — Seed Data

Canonical seed: `prisma/seed/gl1tch-lexicon/seed-data.ts`

Run:

```bash
npm run db:seed:gl1tch-lexicon
```

## Categories (12)

1. Leetspeak Foundations
2. Hacker / Old-Web Culture
3. Algospeak — Self-Harm Coded
4. Algospeak — Sexual / Adult Coded
5. Algospeak — Violence / Assault Coded
6. Algospeak — Platform App Nicknames
7. Content Warning & Boundary Shorthand
8. Moderation / Platform Weather
9. Memetic Misspellings & Affect
10. Typography & Obfuscation Patterns
11. Social Graph & Boundary Signals
12. Commerce / Monetization Terms

Category slugs and descriptions are exported as `GLITCH_LEXICON_CATEGORIES`.

## Term fields

Each seed term includes:

- `term`, `normalizedTerm`, `displayTerm`
- `shortDefinition`, `longDefinition`
- `category`, `tags`, `variants`, `examples`
- `usageNote`, `safetyNote`, `riskLevel`
- optional `platformContext`, `firstSeenApprox`, `originNote`

## Safety constraints

- No hateful slurs as reusable examples
- Sensitive terms use brief, safety-oriented descriptions
- No moderation-evasion instructions
- Self-harm-coded terms include crisis-support framing without operational detail

## Cyberpunk seed pack

Additional terms: `prisma/seed/gl1tch-lexicon/cyberpunk-seed-data.ts` (~62 terms)

Categories:
- Cyberpunk Genre Slang
- Cyberpunk RED / 2077 Reference Terms
- Netrunner / Matrix Slang
- Street Economy Slang
- Body Modification Slang
- Gang / Street Culture Slang
- Corporate Dystopia Slang

Upserted by the same `db:seed:gl1tch-lexicon` script after core terms. Reference-only definitions for faction/corp names; no proprietary lore or hacking instructions.

Browse by category or reference context:

- `/arcane-tools/gl1tch-lexicon?category=cyberpunk-genre-slang`
- `/arcane-tools/gl1tch-lexicon?sourceContext=cyberpunk-2077`

Cyberpunk RED / 2077 terms are **not Hades Watch canon** — media-literacy reference entries only.

## Idempotency

The seed script upserts by `slug` and only creates missing `new_term` change records.
