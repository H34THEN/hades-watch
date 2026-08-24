const BLOCKED_STRUCTURED_KEYS = new Set([
  "password",
  "passwordhash",
  "privatekey",
  "private_key",
  "sshprivatekey",
  "recoverycode",
  "recoverycodes",
  "accesstoken",
  "refreshtoken",
  "apisecret",
  "clientsecret",
  "vaultrecord",
  "reliquary",
  "encryptedcredential",
  "credentialblob",
]);

function isBlockedKey(key: string): boolean {
  return BLOCKED_STRUCTURED_KEYS.has(key.toLowerCase());
}

/** Reject structured secret-bearing keys recursively. Does not scan free-text prose. */
export function assertNoSecretStructuredKeys(
  value: unknown,
  path = "payload",
): void {
  if (value === null || value === undefined) return;

  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoSecretStructuredKeys(item, `${path}[${index}]`));
    return;
  }

  if (typeof value === "object") {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (isBlockedKey(key)) {
        throw new Error(`Structured field "${key}" is not permitted in Xenobiology payloads (${path}).`);
      }
      assertNoSecretStructuredKeys(child, `${path}.${key}`);
    }
  }
}
