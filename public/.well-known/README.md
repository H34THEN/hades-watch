# Digital Asset Links (Android App Links)

`assetlinks.json` is scaffolded for future verified app links between:

- `https://hadeswatch.com/...` (web)
- `com.hadeswatch.app` (Android package)

## Phase 0 status

**Not production-ready.** The SHA-256 fingerprint is a placeholder.

## Before enabling verified app links

1. Finalize Android package name (`com.hadeswatch.app` unless release docs say otherwise).
2. Build a signed release APK/AAB with the production keystore.
3. Extract the release certificate SHA-256 fingerprint.
4. Replace `PLACEHOLDER_REPLACE_WITH_RELEASE_SIGNING_CERT_SHA256` in `assetlinks.json`.
5. Deploy to production and verify:

   `https://hadeswatch.com/.well-known/assetlinks.json`

6. Confirm Google Digital Asset Links validation passes.

Never commit keystore passwords or private keys. Document fingerprints only.

See also: `/home/heathen/Projects/hades-watch-android/docs/ANDROID_DEEP_LINKS.md`
