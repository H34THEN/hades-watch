import { mkdir, unlink, writeFile } from "fs/promises";
import { randomBytes } from "crypto";
import { basename, extname, join } from "path";
import { K0R34D3R_UPLOAD_DIR } from "@/lib/arcane-tools/k0r34d3r/constants";

export async function ensureK0R34D3RUploadDir() {
  await mkdir(K0R34D3R_UPLOAD_DIR, { recursive: true });
}

function sanitizeExtension(filename: string, allowed: Set<string>): string | null {
  const ext = extname(filename).toLowerCase();
  return allowed.has(ext) ? ext : null;
}

export async function saveK0R34D3RFile(
  buffer: Buffer,
  originalName: string,
  allowedExtensions: Set<string>,
): Promise<{ storageKey: string; storedName: string }> {
  await ensureK0R34D3RUploadDir();
  const ext = sanitizeExtension(originalName, allowedExtensions);
  if (!ext) {
    throw new Error("Unsupported file extension.");
  }
  const safeBase = basename(originalName, extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const storedName = `${randomBytes(16).toString("hex")}${safeBase ? `-${safeBase}` : ""}${ext}`;
  const absolutePath = join(K0R34D3R_UPLOAD_DIR, storedName);

  const resolvedRoot = join(K0R34D3R_UPLOAD_DIR);
  if (!absolutePath.startsWith(resolvedRoot)) {
    throw new Error("Invalid storage path.");
  }

  await writeFile(absolutePath, buffer);
  return {
    storageKey: `k0r34d3r/${storedName}`,
    storedName,
  };
}

export function resolveK0R34D3RStoragePath(storageKey: string): string {
  const normalized = storageKey.replace(/^k0r34d3r\//, "");
  if (normalized.includes("..") || normalized.includes("/") || normalized.includes("\\")) {
    throw new Error("Invalid storage key.");
  }
  const absolutePath = join(K0R34D3R_UPLOAD_DIR, normalized);
  const resolvedRoot = join(K0R34D3R_UPLOAD_DIR);
  if (!absolutePath.startsWith(resolvedRoot)) {
    throw new Error("Invalid storage path.");
  }
  return absolutePath;
}

export async function deleteK0R34D3RFile(storageKey: string | null | undefined) {
  if (!storageKey) return;
  try {
    const path = resolveK0R34D3RStoragePath(storageKey);
    await unlink(path);
  } catch {
    // File may already be gone.
  }
}
