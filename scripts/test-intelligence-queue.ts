import { AIRequestError } from "../src/lib/ai/errors";

process.env.AI_MAX_CONCURRENT_GENERATIONS = "1";
process.env.AI_MAX_QUEUED_GENERATIONS = "2";

function fail(message: string): never {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const { generationQueue } = await import("../src/lib/ai/queue/generation-queue-core");

  const a = await generationQueue.acquire();
  let bStarted = false;
  const bPromise = generationQueue.acquire().then((ticket) => {
    bStarted = true;
    return ticket;
  });
  await sleep(20);
  assert(!bStarted, "second request queued while active");

  a.release();
  const b = await bPromise;
  assert(b.queuePosition > 0, "queued request gets position");

  const cancelController = new AbortController();
  const cancelPromise = generationQueue.acquire(cancelController.signal);
  await sleep(10);
  cancelController.abort();
  let canceled = false;
  try {
    await cancelPromise;
  } catch (error) {
    canceled = error instanceof AIRequestError && error.code === "AI_REQUEST_CANCELED";
  }
  assert(canceled, "cancel queued request");

  b.release();

  const x = await generationQueue.acquire();
  const yPromise = generationQueue.acquire();
  const zPromise = generationQueue.acquire();

  let queueFull = false;
  try {
    await generationQueue.acquire();
  } catch (error) {
    queueFull = error instanceof AIRequestError && error.code === "AI_QUEUE_FULL";
  }
  assert(queueFull, "queue full rejects overflow");

  x.release();
  (await yPromise).release();
  (await zPromise).release();

  const snap = generationQueue.snapshot();
  assert(snap.active === 0 && snap.queued === 0, "slots released after completion");

  console.log("PASS: intelligence generation queue");
}

void main();
