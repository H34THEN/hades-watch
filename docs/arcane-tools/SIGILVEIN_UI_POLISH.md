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
- Compact dropdown on cast controls (question, shuffle, scatter-cast bar)
- EVA + K0R3 unlocked for all users
- Distinct preview paths per theme (`fehu` vs `ansuz` preview runes)

## Components added/updated

- `SigilveinSafetyPanel.tsx`
- `SigilveinSafetyDisclosure.tsx`
- `SigilveinThemeSelect.tsx`
- `SigilveinThemePicker.tsx` (simplified)
- `SigilveinThemeProvider.tsx` (live theme state)
- `sigilvein/page.tsx` (landing layout)
- `SigilveinReadingFlow.tsx` (routing fix + theme on cast)

## Remaining TODOs

- Optional `/arcane-tools/sigilvein/cast` redirect alias to `/read`
- Optional "Clean View" screenshot mode scaffold
- Ship asset packs for placeholder themes when art is ready
