/**
 * Lightweight client-side app / shell detection.
 * Presentation only — never use for authorization.
 */

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function isLikelyAndroidWebView(userAgent: string): boolean {
  return /Android/i.test(userAgent) && /;\s*wv\)|WebView/i.test(userAgent);
}

export function getMobileAppContext(userAgent: string): {
  platform: "android" | "ios" | "desktop" | "unknown";
  isStandalone: boolean;
  isAndroidWebView: boolean;
} {
  const isStandalone = isStandaloneDisplayMode();
  const isAndroidWebView = isLikelyAndroidWebView(userAgent);

  let platform: "android" | "ios" | "desktop" | "unknown" = "unknown";
  if (/Android/i.test(userAgent)) platform = "android";
  else if (/iPhone|iPad|iPod/i.test(userAgent)) platform = "ios";
  else if (!/Mobile/i.test(userAgent)) platform = "desktop";

  return { platform, isStandalone, isAndroidWebView };
}
