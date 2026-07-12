# PWA & Android Web Support (Phase 0)

**Date:** 2026-07-12  
**Web repo:** `/home/heathen/Projects/hades-watch`  
**Android planning repo:** `/home/heathen/Projects/hades-watch-android`  
**Production domain:** `https://hadeswatch.com`  
**Planned Android package:** `com.hadeswatch.app`

Phase 0 prepares the existing Hades Watch Next.js web app for a future Android wrapper (PWA / TWA / Capacitor). **No Android native code lives in this repo.**

## What was added

| Item | Location | Status |
|------|----------|--------|
| Web App Manifest | `public/manifest.webmanifest` | Present (SVG icons; PNG pending) |
| PWA icons (scaffold) | `public/icons/icon.svg`, `icon-maskable.svg` | Present |
| Digital Asset Links scaffold | `public/.well-known/assetlinks.json` | Placeholder fingerprint |
| Asset links docs | `public/.well-known/README.md` | Present |
| Mobile viewport + theme meta | `src/app/layout.tsx` (`viewport`, `metadata`) | Present |
| Safe-area insets | `src/app/globals.css`, `AppShell` | Present |
| Login deep-link return | `src/components/forms/LoginForm.tsx` + `src/lib/mobile/safe-callback-path.ts` | Present |
| App detection helper (presentation only) | `src/lib/mobile/app-context.ts` | Present |

## What remains pending

### Icons (before Play Store / TWA release)

- Generate `icon-192.png` and `icon-512.png` from final brand art.
- Add maskable PNG (`icon-512-maskable.png`) for Android adaptive icons.
- Source art pipeline: `/home/heathen/Projects/hades-watch-android/android-app-assets/`
- Heavy assets: `/home/heathen/Projects/hades-watch-android-assets`

### Asset links (before verified app links)

1. Sign release build with production keystore.
2. Replace `PLACEHOLDER_REPLACE_WITH_RELEASE_SIGNING_CERT_SHA256` in `public/.well-known/assetlinks.json`.
3. Deploy and validate via Google Digital Asset Links.

### Auth return paths

- `LoginForm` honors safe internal `?callbackUrl=/path` after login.
- `requireAuth()` still redirects to `/login?error=auth_required` without auto-attaching the current path. Call sites that need return-after-login should pass `callbackUrl` explicitly (pattern already used on `/net-neighbors/submit`).
- Future: optional middleware to attach pathname for protected deep links (Phase 1+).

### Site-wide privacy / terms

- No global `/privacy` or `/terms` page yet.
- Tool-specific safety copy exists (CIRCE, ASCLEPIAN ATLAS, Dice, SIGILVEIN, 0RVCL3).
- **Recommended before Android release:** site-wide privacy policy covering camera/mic/file permissions, notifications, and sensitive journal data.

### Account settings route

- Docs reference `/settings`; web app uses scattered settings under `/profile/*` and per-tool settings (e.g. `/arcane-tools/circe/settings`).
- Deep link `hadeswatch://settings` should map to `/profile/dossier` or a future unified settings hub.

## Deep link route mapping

| Custom scheme | Web route | Notes |
|---------------|-----------|-------|
| `hadeswatch://home` | `/` | Logged-in users see Underwatch Command dashboard |
| `hadeswatch://arcane-tools` | `/arcane-tools` | Approved users only |
| `hadeswatch://circe` | `/arcane-tools/circe` | Private emotional regulation — not therapy |
| `hadeswatch://sigilvein` | `/arcane-tools/sigilvein` | Reflective runes — not prophecy |
| `hadeswatch://asclepian-atlas` | `/arcane-tools/asclepian-atlas` | Body map — not diagnosis |
| `hadeswatch://dice` | `/mmo/dice` | Dice Against the Fates — fictional Edicts only |
| `hadeswatch://profile` | `/profile` → `/profile/world` | Redirect alias |
| `hadeswatch://settings` | *(pending)* | Use `/profile/dossier` until unified settings exists |

Protected routes: server-side `requireAuth` / `requireApprovedAuth` / `requireAdmin` unchanged.

## Arcane Tools navigation audit

All seven core tools are registered in `src/lib/arcane-tools/registry.ts` and appear in mobile nav via `getArcaneToolsForNav()`:

- CIRCE → `/arcane-tools/circe`
- SIGILVEIN → `/arcane-tools/sigilvein`
- 0RVCL3 → `/arcane-tools/0rvcl3`
- AUXILIARY PANZER → `/arcane-tools/auxiliary-panzer`
- GL1TCH LEXICON → `/arcane-tools/gl1tch-lexicon`
- ASCLEPIAN ATLAS → `/arcane-tools/asclepian-atlas`

Dice Against the Fates is under MMO nav: `/mmo/dice`.

## External link policy

- Untrusted external links use `target="_blank"` + `rel="noopener noreferrer nofollow ugc"`.
- Spotify embeds allowed via CSP `frame-src https://open.spotify.com`.
- Future native bridge must be origin-restricted to `https://hadeswatch.com` only.
- External links should open in the system browser when inside an Android shell (Phase 2+ bridge).

## Mobile layout status

Existing mobile support (pre-Phase 0):

- `MobileNavDrawer` for authenticated navigation
- `PageShell` responsive variants with split stacking ≤900px
- `hw-page-pad-x` clamp padding for small screens
- Arcane Tools hub and individual tool shells

Phase 0 additions:

- `viewport-fit: cover` + safe-area insets for Android status/nav bars
- Sticky header top inset

Known areas for manual QA:

- Wide tables (dice ledger, admin panels) use intentional `overflow-x-auto`
- SIGILVEIN casting surface on very small screens
- Auxiliary Panzer builder wizard on narrow viewports

## App detection (presentation only)

`src/lib/mobile/app-context.ts` exposes:

- `isStandaloneDisplayMode()` — installed PWA / standalone display
- `isLikelyAndroidWebView()` — heuristic WebView detection
- `getMobileAppContext()` — platform summary

**Do not use for authorization.** Server-side role checks remain mandatory.

## Future Capacitor bridge restrictions

When the Android shell is built (Phase 2+):

- Bridge origin allowlist: `https://hadeswatch.com` only
- No raw tokens, admin ops, or background camera/mic via bridge
- Capability negotiation before calling native methods
- See `/home/heathen/Projects/hades-watch-android/docs/ANDROID_NATIVE_BRIDGE_PLAN.md`

## Security unchanged in Phase 0

- No auth architecture changes
- No database migrations
- No weakened route protection
- No credentials or tokens in localStorage
- CSP and security headers in `next.config.ts` untouched

## Deploy notes

`public/` assets (manifest, icons, `.well-known/`) are copied into the standalone bundle by `scripts/copy-standalone-assets.sh` on build.

After deploy, verify:

- `https://hadeswatch.com/manifest.webmanifest`
- `https://hadeswatch.com/.well-known/assetlinks.json`
- `https://hadeswatch.com/icons/icon.svg`

## Related Android planning docs

```text
/home/heathen/Projects/hades-watch-android/docs/
  ANDROID_APP_ARCHITECTURE.md
  ANDROID_STRATEGY_DECISION.md
  ANDROID_DEEP_LINKS.md
  ANDROID_VPS_WEB_REQUIREMENTS.md
  MOBILE_APP_CAPABILITIES.md
  cursor-handoffs/PHASE_1_IMPLEMENTATION_NOTE.md
  cursor-handoffs/PHASE_2_IMPLEMENTATION_NOTE.md
```

## Phase 2 Android shell (2026-07-12)

The Capacitor app repo now enforces trusted navigation to `hadeswatch.com`, opens external links in the system browser, and scaffolds `hadeswatch://` deep links. Verified App Links remain disabled until production `assetlinks.json` uses the real release signing fingerprint.

**This web repo's Phase 0 assets are still required on production** for PWA install metadata and future verified links. After deploy, verify:

- `https://hadeswatch.com/manifest.webmanifest`
- `https://hadeswatch.com/.well-known/assetlinks.json`

## Suggested commit message

```text
Prepare Hades Watch web app for Android PWA shell
```
