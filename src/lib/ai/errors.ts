export type AIErrorCode =
  | "AI_PROVIDER_UNAVAILABLE"
  | "AI_MODEL_NOT_INSTALLED"
  | "AI_MODEL_NOT_ALLOWED"
  | "AI_QUEUE_FULL"
  | "AI_REQUEST_TIMEOUT"
  | "AI_REQUEST_CANCELED"
  | "AI_PROVIDER_STREAM_ERROR"
  | "AI_INVALID_RESPONSE"
  | "AI_INVALID_REQUEST";

export class AIRequestError extends Error {
  readonly code: AIErrorCode;
  readonly status: number;

  constructor(code: AIErrorCode, message: string, status = 400) {
    super(message);
    this.name = "AIRequestError";
    this.code = code;
    this.status = status;
  }
}

export function normalizeProviderError(error: unknown, signal?: AbortSignal): AIRequestError {
  if (signal?.aborted) {
    return new AIRequestError("AI_REQUEST_CANCELED", "Generation canceled.", 499);
  }
  if (error instanceof AIRequestError) return error;
  if (error instanceof Error && error.name === "AbortError") {
    return new AIRequestError("AI_REQUEST_CANCELED", "Generation canceled.", 499);
  }
  if (error instanceof Error && /timeout|aborted/i.test(error.message)) {
    return new AIRequestError("AI_REQUEST_TIMEOUT", "Generation timed out.", 504);
  }
  return new AIRequestError("AI_PROVIDER_STREAM_ERROR", "The intelligence provider encountered an error.", 502);
}
