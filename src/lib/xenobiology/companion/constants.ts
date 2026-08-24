export const COMPANION_CLIENT_ID = "xenobiome-forge-android" as const;

export const AUTH_PROTOCOL_VERSION = "xenobiology.companion-auth.v1" as const;
export const SYNC_PROTOCOL_VERSION = "xenobiology.sync.v1" as const;
export const MANIFEST_SCHEMA = "xenobiology.companion-manifest.v1" as const;
export const SYNC_RECORD_SCHEMA = "xenobiology.sync-record.v1" as const;

export const AUTH_CODE_TTL_MS = 5 * 60 * 1000;
export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MUTATION_RECEIPT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const MAX_PULL_BATCH = 100;
export const MAX_PUSH_BATCH = 25;
export const MAX_REQUEST_BYTES = 512_000;
export const MAX_DEVICE_NAME_LENGTH = 120;
export const MAX_CLIENT_RECORD_ID_LENGTH = 64;
export const MAX_CLIENT_MUTATION_ID_LENGTH = 64;
export const MAX_STATE_LENGTH = 256;
export const MAX_CODE_CHALLENGE_LENGTH = 128;
export const MAX_PKCE_VERIFIER_LENGTH = 128;

export const CURSOR_PREFIX = "xs1:" as const;

export const COMPANION_CALLBACK_PATH = "/xenobiology/companion/callback" as const;
