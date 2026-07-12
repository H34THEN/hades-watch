"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { loadSigilveinSettings, saveSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import {
  resolveSigilveinRuneTheme,
  SIGILVEIN_DEFAULT_THEME_SLUG,
} from "@/lib/arcane-tools/sigilvein/themes";

type SigilveinThemeContextValue = {
  themeSlug: string;
  preferredThemeSlug: string;
  unlockedKeys: string[];
  themeFallbackMessage: string | null;
  setRuneTheme: (slug: string) => void;
};

const SigilveinThemeContext = createContext<SigilveinThemeContextValue>({
  themeSlug: SIGILVEIN_DEFAULT_THEME_SLUG,
  preferredThemeSlug: SIGILVEIN_DEFAULT_THEME_SLUG,
  unlockedKeys: [],
  themeFallbackMessage: null,
  setRuneTheme: () => {},
});

export function SigilveinThemeProvider({
  unlockedKeys,
  children,
}: {
  unlockedKeys: string[];
  children: React.ReactNode;
}) {
  const [preferredTheme, setPreferredTheme] = useState(() =>
    typeof window === "undefined" ? SIGILVEIN_DEFAULT_THEME_SLUG : loadSigilveinSettings().runeImageTheme,
  );

  const resolved = resolveSigilveinRuneTheme(preferredTheme, unlockedKeys);

  const setRuneTheme = useCallback((slug: string) => {
    const settings = loadSigilveinSettings();
    saveSigilveinSettings({ ...settings, runeImageTheme: slug });
    setPreferredTheme(slug);
  }, []);

  const value = useMemo(
    () => ({
      themeSlug: resolved,
      preferredThemeSlug: preferredTheme,
      unlockedKeys,
      themeFallbackMessage:
        preferredTheme !== resolved ? "Theme locked or unavailable; using EVA fallback." : null,
      setRuneTheme,
    }),
    [preferredTheme, resolved, unlockedKeys, setRuneTheme],
  );

  return <SigilveinThemeContext.Provider value={value}>{children}</SigilveinThemeContext.Provider>;
}

export function useSigilveinTheme() {
  return useContext(SigilveinThemeContext);
}

export function useSigilveinThemeSlug(override?: string) {
  const ctx = useContext(SigilveinThemeContext);
  if (override) {
    return resolveSigilveinRuneTheme(override, ctx.unlockedKeys);
  }
  return ctx.themeSlug;
}
