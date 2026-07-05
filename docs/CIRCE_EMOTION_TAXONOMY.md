# CIRCE Emotion Taxonomy

Phase 2 adds a layered L1 → L2 → L3 selector in check-in.

## L1 families (12)

Calm / Safe · Joy / Interest · Energy / Activation · Sadness / Grief · Anger / Boundary · Fear / Anxiety · Shame / Self-Conscious · Disconnection / Numbness · Stress / Overwhelm · Confusion / Uncertainty · Care / Connection · Body-Led / Unknown

## Storage

- `CirceEntry.emotionL1`, `emotionL2`, `emotionL3`
- `emotionalTone` — display label (L3, quick option, or legacy flat tone)
- `secondaryEmotionTags` — JSON array, 0–5 optional tags

Legacy entries with only `emotionalTone` still render.

## Seed

`npm run db:seed:circe` upserts ~190+ taxonomy rows via `@@unique([l1, l2, l3])`.

## UI

`EmotionTaxonomySelector` — search, quick Not Sure/Unknown/Skip, optional secondary tags.
