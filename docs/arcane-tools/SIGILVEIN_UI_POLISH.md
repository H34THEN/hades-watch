# SIGILVEIN UI Polish

**Date:** 2026-07-12

## Landing page hierarchy

**Before:** Full `SigilveinSafetyNotice` dominated content below header.

**After:**

- Compact safety chip under title: `Reflective Tool · Not Prophecy`
- Primary action cards immediately visible
- Desktop: grey glass safety rail (`SigilveinSafetyPanel`) top-right
- Mobile: collapsible safety disclosure after actions

## Theme picker UX

**Before:** Card grid with lock states; K0R3 showed EVA preview when locked; theme change required page reload.

**After:**

- Dropdown select in settings with live preview
- Compact dropdown on shuffle step and scatter-cast settings bar (removed from question step to reduce clutter)
- Settings: 3-rune preview strip per theme (fehu, ansuz, algiz)
- EVA + K0R3 unlocked for all users

## Clean View (2026-07-12)

- `SigilveinCleanReadingView` — screenshot-ready signal plate
- Toggle on reading results; print support; copy link for saved readings
- See [SIGILVEIN_CLEAN_VIEW.md](./SIGILVEIN_CLEAN_VIEW.md)

## Components added/updated

- `SigilveinSafetyPanel.tsx`
- `SigilveinSafetyDisclosure.tsx`
- `SigilveinThemeSelect.tsx`
- `SigilveinThemePicker.tsx`
- `SigilveinCleanReadingView.tsx`
- `SigilveinThemeProvider.tsx` (live theme state)
- `sigilvein/page.tsx` (landing layout)
- `sigilvein/cast/page.tsx` (alias redirect)
- `SigilveinReadingFlow.tsx` (routing fix + theme on cast)

## Remaining TODOs

- Optional PNG download export (no dependency added)
- Ship asset packs for placeholder themes when art is ready
