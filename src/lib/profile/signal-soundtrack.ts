import type { SignalSoundtrackData } from "@/lib/profile/profile-module-data";

export const SIGNAL_SOUNDTRACK_DEFAULT_TITLE = "SIGNAL SOUNDTRACK";

export const SIGNAL_SOUNDTRACK_DEFAULT_INTRO =
  "No signal soundtrack has been tuned yet. When this relic receives a selected broadcast, this chamber will show its mood, faction resonance, and playback link.";

export const SIGNAL_SOUNDTRACK_TEMPLATE_ROWS = [
  { title: "Underwatch Night Broadcast", statusLabel: "Preview tone" },
  { title: "Black Clinic Soft Signal", statusLabel: "Preview tone" },
  { title: "Rat Nest Radio", statusLabel: "Preview tone" },
  { title: "Archive Whisper Tone", statusLabel: "Preview tone" },
] as const;

export function defaultSignalSoundtrackData(): SignalSoundtrackData {
  return {
    title: SIGNAL_SOUNDTRACK_DEFAULT_TITLE,
    intro: SIGNAL_SOUNDTRACK_DEFAULT_INTRO,
  };
}

export function hasActiveSoundtrack(
  spotifyEmbedUrl: string | null | undefined,
  dossierSpotify: { embedUrl: string } | null | undefined,
): boolean {
  return !!(spotifyEmbedUrl || dossierSpotify?.embedUrl);
}
