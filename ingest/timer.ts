import { advanceNextRun, ensureNextRun } from "./schedule";
import { runIngest } from "./run";

const timerFlag = Symbol.for("ggmetric.ingestTimer");
const RETRY_MS = 15 * 60 * 1000;

type TimerGlobal = typeof globalThis & { [timerFlag]?: boolean };

/**
 * Gather-and-rate pass, every three days. The wait is the stored next run, so
 * a restart keeps the same countdown the data page shows. The first boot does
 * not invent a new clock when that time is already on file.
 */
export function startIngestTimer(): void {
  const scope = globalThis as TimerGlobal;
  if (scope[timerFlag]) return;
  if (process.env.INGEST_TIMER === "0") {
    console.log("Ingest timer skipped: INGEST_TIMER=0");
    return;
  }
  scope[timerFlag] = true;
  void arm().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
  });
}

async function arm(): Promise<void> {
  const next = await ensureNextRun();
  const delay = Math.max(0, next.getTime() - Date.now());
  console.log(`Ingest timer armed. Next pass ${next.toISOString()} in ${delay}ms.`);
  const timer = setTimeout(() => {
    void runAndRearm(next);
  }, delay);
  timer.unref();
}

async function runAndRearm(scheduled: Date): Promise<void> {
  try {
    await runIngest();
    const following = await advanceNextRun(scheduled, new Date());
    const delay = Math.max(0, following.getTime() - Date.now());
    console.log(`Ingest timer finished. Next pass ${following.toISOString()} in ${delay}ms.`);
    const timer = setTimeout(() => {
      void runAndRearm(following);
    }, delay);
    timer.unref();
  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : error);
    const timer = setTimeout(() => {
      void runAndRearm(scheduled);
    }, RETRY_MS);
    timer.unref();
  }
}
