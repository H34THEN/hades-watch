import { SYNC_PROTOCOL_VERSION, CURSOR_PREFIX } from "@/lib/xenobiology/companion/constants";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";

export function encodeSyncCursor(sequence: bigint): string {
  const payload = `${CURSOR_PREFIX}${sequence.toString()}`;
  return Buffer.from(payload, "utf8").toString("base64url");
}

export function decodeSyncCursor(cursor: string | null | undefined): bigint | null {
  if (!cursor?.trim()) return null;
  try {
    const decoded = Buffer.from(cursor, "base64url").toString("utf8");
    if (!decoded.startsWith(CURSOR_PREFIX)) {
      throw new CompanionBridgeError("SYNC_CURSOR_INVALID", "Invalid sync cursor.");
    }
    const raw = decoded.slice(CURSOR_PREFIX.length);
    if (!/^\d+$/.test(raw)) {
      throw new CompanionBridgeError("SYNC_CURSOR_INVALID", "Invalid sync cursor.");
    }
    return BigInt(raw);
  } catch (error) {
    if (error instanceof CompanionBridgeError) throw error;
    throw new CompanionBridgeError("SYNC_CURSOR_INVALID", "Invalid sync cursor.");
  }
}

export function syncProtocolHeader() {
  return {
    syncProtocolVersion: SYNC_PROTOCOL_VERSION,
  };
}
