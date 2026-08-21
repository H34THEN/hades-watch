export type CompanionErrorCode =
  | "COMPANION_INVALID_CLIENT"
  | "COMPANION_INVALID_REDIRECT_URI"
  | "COMPANION_INVALID_SCOPE"
  | "COMPANION_PKCE_REQUIRED"
  | "COMPANION_AUTH_CODE_INVALID"
  | "COMPANION_AUTH_CODE_EXPIRED"
  | "COMPANION_AUTH_CODE_USED"
  | "COMPANION_PKCE_MISMATCH"
  | "COMPANION_ACCESS_TOKEN_INVALID"
  | "COMPANION_ACCESS_TOKEN_EXPIRED"
  | "COMPANION_REFRESH_TOKEN_INVALID"
  | "COMPANION_REFRESH_TOKEN_EXPIRED"
  | "COMPANION_REFRESH_REUSE_DETECTED"
  | "COMPANION_SESSION_REVOKED"
  | "COMPANION_SCOPE_REQUIRED"
  | "SYNC_CONFLICT"
  | "SYNC_CURSOR_INVALID"
  | "SYNC_MUTATION_REUSED"
  | "SYNC_CLIENT_RECORD_ID_CONFLICT"
  | "SYNC_RECORD_NOT_FOUND"
  | "SYNC_RECORD_LOCKED"
  | "SYNC_INVALID_RECIPE"
  | "SYNC_FINGERPRINT_MISMATCH"
  | "SYNC_PROHIBITED_FIELD"
  | "SYNC_PAYLOAD_TOO_LARGE";

export class CompanionBridgeError extends Error {
  code: CompanionErrorCode;
  status: number;
  details?: Record<string, unknown>;

  constructor(
    code: CompanionErrorCode,
    message: string,
    status = 400,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "CompanionBridgeError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function isCompanionBridgeError(error: unknown): error is CompanionBridgeError {
  return error instanceof CompanionBridgeError;
}

export function companionErrorResponse(error: CompanionBridgeError) {
  return {
    error: error.code,
    message: error.message,
    ...(error.details ? { details: error.details } : {}),
  };
}
