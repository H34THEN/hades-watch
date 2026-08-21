/** Human-readable presentation code — not used for uniqueness or claim proof. */
export function fingerprintToDisplayCode(fullFingerprint: string): string {
  const hex = fullFingerprint.toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hex)) {
    throw new Error("Display code requires a 64-character lowercase hex SHA-256 fingerprint.");
  }
  const groups = [hex.slice(0, 4), hex.slice(4, 8), hex.slice(8, 12), hex.slice(12, 16)].map((g) =>
    g.toUpperCase(),
  );
  return `XB1-${groups.join("-")}`;
}
