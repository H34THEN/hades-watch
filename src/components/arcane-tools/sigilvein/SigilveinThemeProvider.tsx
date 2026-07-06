"use client";

import { createContext, useContext, useMemo } from "react";
import { loadSigilveinSettings } from "@/lib/arcane-tools/sigilvein/settings";
import {
  resolveSigilveinRuneTheme,
  SIGILVEIN_DEFAULT_THEME_SLUG,
} from "@/lib/arcane-tools/sigilvein/themes";

type SigilveinThemeContextValue = {
  themeSlug: string;
  preferredThemeSlug: string;
  unlockedKeys: string[];
  themeFallbackMessage: string | null;
};

const SigilveinThemeContext = createContext<SigilveinThemeContextValue>({
  themeSlug: SIGILVEIN_DEFAULT_THEME_SLUG,
  preferredThemeSlug: SIGILVEIN_DEFAULT_THEME_SLUG,
  unlockedKeys: [],
  themeFallbackMessage: null,
});

export function SigilveinThemeProvider({
  unlockedKeys,
  children,
}: {
  unlockedKeys: string[];
  children: React.ReactNode;
}) {
  const value = useMemo(() => {
    const settings = loadSigilveinSettings();
    const preferred = settings.runeImageTheme;
    const resolved = resolveSigilveinRuneTheme(preferred, unlockedKeys);
    const themeFallbackMessage =
      preferred !== resolved
        ? "Theme locked or unavailable; using EVA fallback."
        : null;
    return {
      themeSlug: resolved,
      preferredThemeSlug: preferred,
      unlockedKeys,
      themeFallbackMessage,
    };
  }, [unlockedKeys]);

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
