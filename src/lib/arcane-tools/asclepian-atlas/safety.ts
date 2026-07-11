export const ATLAS_SAFETY_COPY = {
  primary:
    "ASCLEPIAN ATLAS is a private body check-in and self-tracking tool. It does not diagnose, treat, or replace medical care.",
  emergency:
    "If symptoms are severe, sudden, dangerous, or rapidly worsening, contact emergency services or a qualified medical professional.",
  complexity:
    "Medication, cannabis, nicotine, withdrawal, pain, injury, disability, and mental health experiences can be complex. Use this tool to record observations, not to make medical decisions alone.",
  patterns:
    "The Atlas helps you notice patterns. It does not decide what those patterns mean.",
  exportFooter:
    "ASCLEPIAN ATLAS records what you noticed. It does not diagnose, treat, or replace medical care.",
  circeEcho:
    "This can create a private CIRCE reflection draft. CIRCE will not diagnose or interpret the body map automatically.",
} as const;

export const ATLAS_EMERGENCY_REMINDERS = [
  "sudden chest pain",
  "difficulty breathing",
  "sudden weakness or numbness on one side",
  "severe allergic reaction",
  "fainting",
  "severe injury",
  "suicidal thoughts or immediate danger",
  "severe medication reaction",
  "rapidly worsening symptoms",
] as const;

export const ATLAS_PROHIBITED_PHRASES = [
  "You have…",
  "This means…",
  "This is caused by…",
  "You should stop/start medication…",
  "This confirms…",
  "Your pain is from…",
  "You are safe.",
  "You are not safe.",
] as const;

export const ATLAS_PREFERRED_PHRASES = [
  "You marked…",
  "You noticed…",
  "This entry records…",
  "You may want to discuss this with a professional if it concerns you.",
  "This pattern may be worth reviewing.",
  "This tool cannot determine cause.",
] as const;
