export type XenobiologyErrorCode =
  | "INVALID_IDENTITY"
  | "INVALID_FINGERPRINT"
  | "FINGERPRINT_MISMATCH"
  | "IDENTITY_NOT_SEALED"
  | "IDENTITY_LOCKED"
  | "UNSUPPORTED_IDENTITY_SCHEMA"
  | "RECORD_NOT_OWNED"
  | "RECORD_ARCHIVED"
  | "PUBLICATION_CONSENT_REQUIRED"
  | "PUBLICATION_NOT_OWNED"
  | "IDEMPOTENCY_KEY_REQUIRED"
  | "IDEMPOTENCY_KEY_REUSED"
  | "RATE_LIMITED"
  | "FIELD_ENCOUNTER_NOT_VERIFIED"
  | "PROHIBITED_SECRET_FIELD"
  | "REJECTED_PAYLOAD"
  | "NAMING_NOT_ELIGIBLE"
  | "NAMING_PROPOSAL_ALREADY_ACTIVE"
  | "NAMING_PROPOSAL_NOT_FOUND"
  | "NAMING_PROPOSAL_NOT_OWNED"
  | "NAMING_PROPOSAL_NOT_PENDING"
  | "NAMING_PROPOSAL_INVALID"
  | "NAMING_RATE_LIMITED"
  | "MODERATOR_PERMISSION_REQUIRED";

export class XenobiologyServiceError extends Error {
  code: XenobiologyErrorCode;
  status: number;

  constructor(code: XenobiologyErrorCode, message: string, status = 400) {
    super(message);
    this.name = "XenobiologyServiceError";
    this.code = code;
    this.status = status;
  }
}

export function isXenobiologyServiceError(error: unknown): error is XenobiologyServiceError {
  return error instanceof XenobiologyServiceError;
}
