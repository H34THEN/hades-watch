import { AIRequestError } from "@/lib/ai/errors";

type QueueTicket = {
  resolve: (release: () => void) => void;
  reject: (error: Error) => void;
  signal?: AbortSignal;
  enqueuedAt: number;
};

function readIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function maxConcurrentGenerations(): number {
  return readIntEnv("AI_MAX_CONCURRENT_GENERATIONS", 1);
}

export function maxQueuedGenerations(): number {
  return readIntEnv("AI_MAX_QUEUED_GENERATIONS", 8);
}

class GenerationQueue {
  private active = 0;
  private waiting: QueueTicket[] = [];

  async acquire(
    signal?: AbortSignal,
  ): Promise<{ release: () => void; queuedDurationMs: number; queuePosition: number }> {
    if (signal?.aborted) {
      throw new AIRequestError("AI_REQUEST_CANCELED", "Generation canceled.", 499);
    }

    const enqueuedAt = Date.now();

    if (this.active < maxConcurrentGenerations()) {
      this.active += 1;
      return { release: () => this.release(), queuedDurationMs: 0, queuePosition: 0 };
    }

    if (this.waiting.length >= maxQueuedGenerations()) {
      throw new AIRequestError(
        "AI_QUEUE_FULL",
        "EID0LON channel queue is full — local inference core is processing other requests.",
        503,
      );
    }

    const queuePosition = this.waiting.length + 1;

    return new Promise((resolve, reject) => {
      const ticket: QueueTicket = {
        enqueuedAt,
        resolve: (release) =>
          resolve({ release, queuedDurationMs: Date.now() - enqueuedAt, queuePosition }),
        reject,
        signal,
      };

      const onAbort = () => {
        const idx = this.waiting.indexOf(ticket);
        if (idx >= 0) this.waiting.splice(idx, 1);
        reject(new AIRequestError("AI_REQUEST_CANCELED", "Queued generation canceled.", 499));
      };

      if (signal) {
        if (signal.aborted) {
          onAbort();
          return;
        }
        signal.addEventListener("abort", onAbort, { once: true });
      }

      this.waiting.push(ticket);
    });
  }

  private release(): void {
    this.active = Math.max(0, this.active - 1);
    const next = this.waiting.shift();
    if (!next) return;

    if (next.signal?.aborted) {
      next.reject(new AIRequestError("AI_REQUEST_CANCELED", "Queued generation canceled.", 499));
      this.release();
      return;
    }

    this.active += 1;
    next.resolve(() => this.release());
  }

  snapshot(): { active: number; queued: number; maxConcurrent: number; maxQueued: number } {
    return {
      active: this.active,
      queued: this.waiting.length,
      maxConcurrent: maxConcurrentGenerations(),
      maxQueued: maxQueuedGenerations(),
    };
  }
}

export const generationQueue = new GenerationQueue();
