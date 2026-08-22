# Digital Asset Links (Android App Links)

`assetlinks.json` is scaffolded for verified app links between:

- `https://hadeswatch.com/...` (web)
- `com.heathen.xenobiomeforge` (Xenobiome Forge Companion)
- `com.hadeswatch.app` (legacy Capacitor shell, if still used)

## Temporary debug App Link (Phase 8.5B QA)

**Status:** Temporary debug association is intentional for live device QA.

- Package: `com.heathen.xenobiomeforge`
- Fingerprint: Android **debug** keystore SHA-256 used by local `assembleDebug` builds
- This must **not** remain the permanent production association
- Before public distribution, replace with the real **release** signing certificate SHA-256

`com.hadeswatch.app` remains a placeholder until that product publishes a release cert.

## Before enabling verified app links for release

1. Build a signed release APK/AAB with the production keystore.
2. Extract the release certificate SHA-256 fingerprint (`./gradlew signingReport`).
3. Replace the debug fingerprint for `com.heathen.xenobiomeforge` in `assetlinks.json`.
4. Deploy and verify:

   `https://hadeswatch.com/.well-known/assetlinks.json`

5. Confirm Android domain verification on a physical device.

Never commit keystore passwords or private keys. Document fingerprints only.
