export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startIngestTimer } = await import("./ingest/timer");
    startIngestTimer();
  }
}
