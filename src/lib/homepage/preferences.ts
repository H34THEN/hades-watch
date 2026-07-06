import type { HomepageModuleId } from "@/lib/homepage/modules";

const HOMEPAGE_PREFS_KEY = "hades-watch-homepage-v1";

export type HomepagePreferences = {
  modules: Partial<Record<HomepageModuleId, boolean>>;
};

export function homepagePreferencesKey(userId: string): string {
  return `${HOMEPAGE_PREFS_KEY}:${userId}`;
}

export function loadHomepagePreferences(userId: string): HomepagePreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(homepagePreferencesKey(userId));
    if (!raw) return null;
    return JSON.parse(raw) as HomepagePreferences;
  } catch {
    return null;
  }
}

export function saveHomepagePreferences(userId: string, prefs: HomepagePreferences): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(homepagePreferencesKey(userId), JSON.stringify(prefs));
  } catch {
    /* ignore quota errors */
  }
}

export function clearHomepagePreferences(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(homepagePreferencesKey(userId));
  } catch {
    /* ignore */
  }
}
