// Steam relay for GGMetric. Steam blocks Cloudflare, so this runs on GitHub Actions
// (.github/workflows/steam-relay.yml, hourly). It asks the site which games need Steam data,
// reads Steam's public endpoints (no key), and posts the numbers back. No dependencies: Node 20+.

const SITE = (process.env.SITE_URL || "https://ggmetric.com").replace(
  /\/$/,
  "",
);
const SECRET = process.env.INGEST_SECRET;
if (!SECRET) {
  console.error("INGEST_SECRET is not set");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const plain = (value) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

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
    const hit = (body.items ?? []).find(
      (item) => item.type === "app" && plain(item.name) === plain(job.title),
    );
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
      if (
        body.response?.result === 1 &&
        Number.isInteger(body.response.player_count)
      ) {
        payload.players.push({
          slug: job.slug,
          count: body.response.player_count,
        });
      }
    } catch (error) {
      console.log(`players ${job.slug}: ${error.message}`);
    }
  }
  if (job.reviews) {
    try {
      // The old appreviews JSON endpoint now redirects to the store home, so read the store page's
      // review summary ("82% of the 47,345 user reviews for this game are positive").
      const response = await fetch(
        `https://store.steampowered.com/app/${job.appId}/?l=english&cc=us`,
        {
          headers: {
            "user-agent":
              "Mozilla/5.0 (GGMetric steam relay; public review summary only)",
            cookie:
              "birthtime=0; lastagecheckage=1-0-1990; wants_mature_content=1",
          },
          signal: AbortSignal.timeout(20_000),
        },
      );
      const html = await response.text();
      const tips = [
        ...html.matchAll(
          /(\d{1,3})% of the ([\d,]+) user reviews([^"<]*?) are positive/g,
        ),
      ]
        .map((m) => ({
          pct: Number(m[1]),
          total: Number(m[2].replace(/,/g, "")),
          scope: m[3],
        }))
        .filter((tip) => !/last 30 days/i.test(tip.scope));
      const all =
        tips.find((tip) => /for this game/i.test(tip.scope)) ?? tips[0];
      if (all && all.total > 0) {
        payload.reviews.push({
          slug: job.slug,
          positive: Math.round((all.pct / 100) * all.total),
          total: all.total,
        });
      }
      console.log(
        `reviews ${job.slug}: ${all ? `${all.pct}% of ${all.total}` : "no summary on page"}`,
      );
    } catch (error) {
      console.log(`reviews ${job.slug}: ${error.message}`);
    }
  }
  await sleep(1000);
}

// 3. Breakout watch: Steam's most-played chart, plus store details for chart apps the site doesn't know yet.
payload.chart = [];
payload.apps = [];
try {
  const body = await getJson(
    "https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/",
  );
  for (const row of body.response?.ranks ?? []) {
    if (
      Number.isInteger(row.appid) &&
      Number.isInteger(row.rank) &&
      Number.isInteger(row.peak_in_game)
    ) {
      payload.chart.push({
        appId: row.appid,
        rank: row.rank,
        peak: row.peak_in_game,
      });
    }
  }
  console.log(`chart: ${payload.chart.length} apps`);
} catch (error) {
  console.log(`chart: ${error.message}`);
}
const toIso = (text) => {
  const time = Date.parse(`${text} UTC`);
  return Number.isNaN(time) ? null : new Date(time).toISOString().slice(0, 10);
};
for (const appId of jobs.chartApps ?? []) {
  try {
    const body = await getJson(
      `https://store.steampowered.com/api/appdetails?appids=${appId}&cc=us&l=en`,
    );
    const data = body[appId]?.data;
    if (body[appId]?.success && data?.name) {
      payload.apps.push({
        appId,
        name: data.name,
        developer: data.developers?.[0] ?? null,
        publisher: data.publishers?.[0] ?? null,
        releaseDate: data.release_date?.coming_soon
          ? null
          : toIso(data.release_date?.date ?? ""),
        isFree: Boolean(data.is_free),
        headerUrl: data.header_image ?? null,
      });
    }
  } catch (error) {
    console.log(`appdetails ${appId}: ${error.message}`);
  }
  await sleep(1500);
}

// 4. Backfill for older games: app ids, owner review summaries, and SteamCharts monthly peaks.
const MONTHS = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};
async function reviewSummary(appId) {
  const response = await fetch(
    `https://store.steampowered.com/app/${appId}/?l=english&cc=us`,
    {
      headers: {
        "user-agent":
          "Mozilla/5.0 (GGMetric steam relay; public review summary only)",
        cookie: "birthtime=0; lastagecheckage=1-0-1990; wants_mature_content=1",
      },
      signal: AbortSignal.timeout(20_000),
    },
  );
  const html = await response.text();
  const tips = [
    ...html.matchAll(
      /(\d{1,3})% of the ([\d,]+) user reviews([^"<]*?) are positive/g,
    ),
  ]
    .map((m) => ({
      pct: Number(m[1]),
      total: Number(m[2].replace(/,/g, "")),
      scope: m[3],
    }))
    .filter((tip) => !/last 30 days/i.test(tip.scope));
  return (
    tips.find((tip) => /for this game/i.test(tip.scope)) ?? tips[0] ?? null
  );
}
const jobsBackfill = jobs.backfill ?? {};
payload.backfill = { lookups: [], reviews: [], history: [] };
for (const job of jobsBackfill.lookups ?? []) {
  try {
    const body = await getJson(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(job.title)}&cc=us&l=en`,
    );
    const hit = (body.items ?? []).find(
      (item) => item.type === "app" && plain(item.name) === plain(job.title),
    );
    payload.backfill.lookups.push({
      slug: job.slug,
      appId: hit ? hit.id : null,
    });
    console.log(
      `backfill lookup ${job.title}: ${hit ? hit.id : "no exact match"}`,
    );
  } catch (error) {
    console.log(`backfill lookup ${job.title}: ${error.message}`);
  }
  await sleep(1500);
}
for (const job of jobsBackfill.reviews ?? []) {
  try {
    const all = await reviewSummary(job.appId);
    payload.backfill.reviews.push(
      all && all.total > 0
        ? {
            slug: job.slug,
            positive: Math.round((all.pct / 100) * all.total),
            total: all.total,
          }
        : { slug: job.slug, positive: null, total: null },
    );
    console.log(
      `backfill reviews ${job.slug}: ${all ? `${all.pct}% of ${all.total}` : "none"}`,
    );
  } catch (error) {
    console.log(`backfill reviews ${job.slug}: ${error.message}`);
  }
  await sleep(1500);
}
for (const job of jobsBackfill.history ?? []) {
  try {
    const response = await fetch(`https://steamcharts.com/app/${job.appId}`, {
      headers: {
        "user-agent": "Mozilla/5.0 (GGMetric steam relay; monthly peaks only)",
      },
      signal: AbortSignal.timeout(20_000),
    });
    if (response.status === 404) {
      payload.backfill.history.push({ slug: job.slug, months: [] });
      console.log(`backfill history ${job.slug}: no SteamCharts page`);
    } else if (response.ok) {
      const html = await response.text();
      // Monthly table rows: <td class="month-cell left">March 2022</td> ... last cell is Peak Players.
      const months = [];
      for (const row of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
        const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(
          (c) => c[1].replace(/<[^>]+>/g, "").trim(),
        );
        const label = cells[0]?.match(/^([A-Z][a-z]+) (\d{4})$/);
        if (!label || !MONTHS[label[1]] || cells.length < 5) continue;
        const peak = Number(cells[cells.length - 1].replace(/,/g, ""));
        if (Number.isFinite(peak))
          months.push({
            month: `${label[2]}-${MONTHS[label[1]]}`,
            peak: Math.round(peak),
          });
      }
      payload.backfill.history.push({ slug: job.slug, months });
      console.log(`backfill history ${job.slug}: ${months.length} months`);
    } else {
      // Blocked or down: send nothing, so the job is tried again next hour instead of counted as missing.
      console.log(`backfill history ${job.slug}: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`backfill history ${job.slug}: ${error.message}`);
  }
  await sleep(1500);
}

const response = await fetch(`${SITE}/api/ingest/steam`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${SECRET}`,
    "content-type": "application/json",
  },
  body: JSON.stringify(payload),
});
const text = await response.text();
console.log(`posted: ${response.status} ${text}`);
if (!response.ok) process.exit(1);
