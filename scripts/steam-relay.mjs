// Steam relay for GGMetric. Steam blocks Cloudflare, so this runs on GitHub Actions
// (.github/workflows/steam-relay.yml, hourly). It asks the site which games need Steam data,
// reads Steam's public endpoints (no key), and posts the numbers back. No dependencies: Node 20+.

const SITE = (process.env.SITE_URL || "https://ggmetric.com").replace(/\/$/, "");
const SECRET = process.env.INGEST_SECRET;
if (!SECRET) {
  console.error("INGEST_SECRET is not set");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const plain = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

const jobs = await getJson(`${SITE}/api/ingest/steam`);
const payload = { ids: [], players: [], reviews: [] };

// 1. Steam app ids: exact name match only (DLC and editions have longer names).
for (const job of jobs.lookups ?? []) {
  try {
    const body = await getJson(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(job.title)}&cc=us&l=en`,
    );
    const hit = (body.items ?? []).find((item) => item.type === "app" && plain(item.name) === plain(job.title));
    if (hit) payload.ids.push({ slug: job.slug, appId: hit.id });
    console.log(`lookup ${job.title}: ${hit ? hit.id : "no exact match"}`);
  } catch (error) {
    console.log(`lookup ${job.title}: ${error.message}`);
  }
  await sleep(1500);
}

// 2. Concurrent players and owner reviews.
for (const job of jobs.apps ?? []) {
  if (job.players) {
    try {
      const body = await getJson(
        `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${job.appId}`,
      );
      if (body.response?.result === 1 && Number.isInteger(body.response.player_count)) {
        payload.players.push({ slug: job.slug, count: body.response.player_count });
      }
    } catch (error) {
      console.log(`players ${job.slug}: ${error.message}`);
    }
  }
  if (job.reviews) {
    try {
      const body = await getJson(
        `https://store.steampowered.com/appreviews/${job.appId}?json=1&language=all&purchase_type=all&num_per_page=0`,
      );
      const summary = body.query_summary;
      if (summary && summary.total_reviews > 0) {
        payload.reviews.push({ slug: job.slug, positive: summary.total_positive, total: summary.total_reviews });
      }
    } catch (error) {
      console.log(`reviews ${job.slug}: ${error.message}`);
    }
  }
  await sleep(1000);
}

const response = await fetch(`${SITE}/api/ingest/steam`, {
  method: "POST",
  headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" },
  body: JSON.stringify(payload),
});
const text = await response.text();
console.log(`posted: ${response.status} ${text}`);
if (!response.ok) process.exit(1);
