let auxiliaryPanzerIdCounter = 0;

export function nextAuxiliaryPanzerId(prefix: string): string {
  auxiliaryPanzerIdCounter += 1;
  return `${prefix}-${auxiliaryPanzerIdCounter}`;
}

export function pickRandomEntry<T>(entries: readonly T[]): T {
  return entries[Math.floor(Math.random() * entries.length)]!;
}
