# Digital Asset Links (Android App Links)

`assetlinks.json` is scaffolded for verified app links between:

- `https://hadeswatch.com/...` (web)
- `com.heathen.xenobiomeforge` (Xenobiome Forge Companion)
- `com.hadeswatch.app` (legacy Capacitor shell, if still used)

## Phase 8.5B status

**Not production-ready.** SHA-256 fingerprints remain placeholders until a release signing identity is finalized.

For controlled debug QA only, a temporary debug fingerprint may be added with explicit operator approval — it must not become the permanent production association.

## Before enabling verified app links

1. Finalize the signing certificate for the build distributed to users (release keystore preferred).
2. Extract the certificate SHA-256 fingerprint (`./gradlew signingReport` on Android).
3. Replace `PLACEHOLDER_REPLACE_WITH_RELEASE_SIGNING_CERT_SHA256` for the relevant package entry in `assetlinks.json`.
4. Deploy Companion Bridge to production and verify:

   `https://hadeswatch.com/.well-known/assetlinks.json`

5. Confirm Android domain verification on a physical device.

Never commit keystore passwords or private keys. Document fingerprints only.
