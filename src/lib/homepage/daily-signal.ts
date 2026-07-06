const DAILY_SIGNALS = [
  "The Archive whispers: update one part of your dossier before the next moonless hour.",
  "A Daedalus note surfaces: repair something small, document what changed, and keep the receipt of care.",
  "The Oracular Circuit marks a pattern: solve one cipher or read one privacy resource today.",
  "The Styx Rats left a sticker on the terminal: post something kind, useful, or beautifully strange.",
  "Asclepian Veil reminder: check in with your body signal before the day hardens around you.",
  "Myrmidon Grinders dispatch: complete one steady field action and log it in your ledger.",
  "Underwatch echo: read one transmission or lore fragment you have not opened yet.",
  "Field ops note: visit your profile world and leave one trace of who you are becoming.",
] as const;

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getDailyArcaneSignal(userId: string, localDate: string): string {
  const idx = hashSeed(`${userId}:${localDate}`) % DAILY_SIGNALS.length;
  return DAILY_SIGNALS[idx]!;
}
