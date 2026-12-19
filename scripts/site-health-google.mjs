// Read-only Google pull for Sunday Site Health. Uses the ggmetric-site-health service account
// for Search Console and GA4, plus PAGESPEED_API_KEY for PSI. Prints one JSON object. Never
// prints the service-account key, private key, or API key.
//
//   node scripts/site-health-google.mjs
//
// Env: GOOGLE_SERVICE_ACCOUNT_JSON, GA4_PROPERTY_ID (default 566649647), PAGESPEED_API_KEY.
// GOOGLE_OAUTH_CLIENT_JSON is ignored.

import { createSign } from "node:crypto";
import { pathToFileURL } from "node:url";

export const GSC_SITE = "sc-domain:ggmetric.com";
export const DEFAULT_GA4_PROPERTY = "566649647";
const SCOPES = [
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
].join(" ");

export function b64url(value) {
  return Buffer.from(value).toString("base64url");
}

export function ymdInZone(date, timeZone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDays(ymd, days) {
  const [y, m, d] = ymd.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return utc.toISOString().slice(0, 10);
}

/** GSC dates are Pacific. Data usually lags ~2 days, so end two days ago. */
export function gscWindows(now = new Date()) {
  const todayPt = ymdInZone(now, "America/Los_Angeles");
  const end = addDays(todayPt, -2);
  const start = addDays(end, -6);
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -6);
  return {
    current: { startDate: start, endDate: end },
    previous: { startDate: prevStart, endDate: prevEnd },
  };
}

export function ga4Windows(now = new Date()) {
  const todayCt = ymdInZone(now, "America/Chicago");
  const end = addDays(todayCt, -1);
  const start = addDays(end, -6);
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -6);
  return {
    current: { startDate: start, endDate: end },
    previous: { startDate: prevStart, endDate: prevEnd },
  };
}

export function parseServiceAccount(raw) {
  if (!raw) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is missing");
  const sa = JSON.parse(raw);
  if (sa.type !== "service_account" || !sa.client_email || !sa.private_key) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not a service account key");
  }
  return sa;
}

export function signServiceAccountJwt(sa, nowSec = Math.floor(Date.now() / 1000)) {
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: SCOPES,
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  return `${header}.${claim}.${b64url(signer.sign(sa.private_key))}`;
}

async function googleToken(sa) {
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: signServiceAccountJwt(sa),
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(20_000),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok || !json.access_token) {
    throw new Error(`Google token ${response.status}: ${json.error || "no access_token"}`);
  }
  return json.access_token;
}

async function googleJson(url, token, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/json",
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...init.headers,
    },
    signal: AbortSignal.timeout(30_000),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = json.error?.message || json.error || response.statusText;
    throw new Error(`${response.status} ${url}: ${message}`);
  }
  return json;
}

function metricRow(row) {
  if (!row) return { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  return {
    clicks: row.clicks ?? 0,
    impressions: row.impressions ?? 0,
    ctr: row.ctr ?? 0,
    position: row.position ?? 0,
  };
}

async function gscQuery(token, range, extra = {}) {
  const site = encodeURIComponent(GSC_SITE);
  return googleJson(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
    token,
    {
      method: "POST",
      body: JSON.stringify({ ...range, ...extra }),
    },
  );
}

async function pullGsc(token) {
  const windows = gscWindows();
  const [current, previous, queries, pages, sitemaps] = await Promise.all([
    gscQuery(token, windows.current),
    gscQuery(token, windows.previous),
    gscQuery(token, windows.current, { dimensions: ["query"], rowLimit: 10 }),
    gscQuery(token, windows.current, { dimensions: ["page"], rowLimit: 10 }),
    googleJson(
      `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}/sitemaps`,
      token,
    ),
  ]);
  const lowClickPages = (pages.rows ?? [])
    .filter((row) => (row.impressions ?? 0) >= 100 && (row.clicks ?? 0) <= 1)
    .map((row) => ({ page: row.keys?.[0], ...metricRow(row) }));
  return {
    site: GSC_SITE,
    windows,
    current: metricRow(current.rows?.[0]),
    previous: metricRow(previous.rows?.[0]),
    topQueries: (queries.rows ?? []).map((row) => ({
      query: row.keys?.[0],
      ...metricRow(row),
    })),
    topPages: (pages.rows ?? []).map((row) => ({
      page: row.keys?.[0],
      ...metricRow(row),
    })),
    lowClickPages,
    sitemaps: (sitemaps.sitemap ?? []).map((item) => ({
      path: item.path,
      lastSubmitted: item.lastSubmitted,
      isPending: item.isPending,
      errors: item.errors,
      warnings: item.warnings,
    })),
    indexingByReason:
      "not in Search Console API; mark not captured unless a signed-in UI paste is available",
  };
}

function ga4Metric(report, name) {
  const headers = report.metricHeaders ?? [];
  const idx = headers.findIndex((h) => h.name === name);
  const values = report.rows?.[0]?.metricValues ?? [];
  return idx >= 0 ? Number(values[idx]?.value ?? 0) : 0;
}

async function ga4Report(token, propertyId, body) {
  return googleJson(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    token,
    { method: "POST", body: JSON.stringify(body) },
  );
}

async function pullGa4(token, propertyId) {
  const windows = ga4Windows();
  const metrics = [{ name: "sessions" }, { name: "totalUsers" }, { name: "screenPageViews" }];
  const [current, previous, sources] = await Promise.all([
    ga4Report(token, propertyId, {
      dateRanges: [windows.current],
      metrics,
    }),
    ga4Report(token, propertyId, {
      dateRanges: [windows.previous],
      metrics,
    }),
    ga4Report(token, propertyId, {
      dateRanges: [windows.current],
      dimensions: [{ name: "sessionSource" }],
      metrics: [{ name: "sessions" }],
      limit: 20,
    }),
  ]);
  const sourceRows = (sources.rows ?? []).map((row) => ({
    source: row.dimensionValues?.[0]?.value ?? "",
    sessions: Number(row.metricValues?.[0]?.value ?? 0),
  }));
  const xSessions = sourceRows
    .filter((row) => /^(t\.co|twitter\.com|x\.com|twitter|x)$/i.test(row.source))
    .reduce((sum, row) => sum + row.sessions, 0);
  return {
    propertyId,
    windows,
    current: {
      sessions: ga4Metric(current, "sessions"),
      totalUsers: ga4Metric(current, "totalUsers"),
      screenPageViews: ga4Metric(current, "screenPageViews"),
    },
    previous: {
      sessions: ga4Metric(previous, "sessions"),
      totalUsers: ga4Metric(previous, "totalUsers"),
      screenPageViews: ga4Metric(previous, "screenPageViews"),
    },
    topSources: sourceRows.slice(0, 10),
    xSessions,
  };
}

function psiSummary(json) {
  const categories = json.lighthouseResult?.categories ?? {};
  const audits = json.lighthouseResult?.audits ?? {};
  const opportunities = Object.values(audits)
    .filter((audit) => audit.details?.type === "opportunity" && (audit.score ?? 1) < 1)
    .sort((a, b) => (b.details?.overallSavingsMs ?? 0) - (a.details?.overallSavingsMs ?? 0))
    .slice(0, 3)
    .map((audit) => audit.title);
  return {
    performance: categories.performance?.score ?? null,
    lcp: audits["largest-contentful-paint"]?.displayValue ?? null,
    cls: audits["cumulative-layout-shift"]?.displayValue ?? null,
    tbt: audits["total-blocking-time"]?.displayValue ?? null,
    opportunities,
  };
}

async function pullPsi(url, strategy, key) {
  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  endpoint.searchParams.set("category", "performance");
  if (key) endpoint.searchParams.set("key", key);
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(60_000) });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`PSI ${response.status} ${strategy} ${url}: ${json.error?.message || "failed"}`);
  }
  return psiSummary(json);
}

export async function runSiteHealthGoogle(env = process.env) {
  const missing = [];
  if (!env.GOOGLE_SERVICE_ACCOUNT_JSON) missing.push("GOOGLE_SERVICE_ACCOUNT_JSON");
  const propertyId = env.GA4_PROPERTY_ID || DEFAULT_GA4_PROPERTY;
  const out = {
    ok: false,
    missing,
    ignored: env.GOOGLE_OAUTH_CLIENT_JSON ? ["GOOGLE_OAUTH_CLIENT_JSON"] : [],
    gsc: null,
    ga4: null,
    psi: null,
    errors: [],
  };
  if (missing.length) return out;

  const sa = parseServiceAccount(env.GOOGLE_SERVICE_ACCOUNT_JSON);
  out.serviceAccount = sa.client_email;
  const token = await googleToken(sa);

  try {
    out.gsc = await pullGsc(token);
  } catch (error) {
    out.errors.push(`gsc: ${error.message}`);
  }
  try {
    out.ga4 = await pullGa4(token, propertyId);
  } catch (error) {
    out.errors.push(`ga4: ${error.message}`);
  }

  const psiKey = env.PAGESPEED_API_KEY || "";
  const pages = ["https://ggmetric.com/", "https://ggmetric.com/games/halo-reach"];
  out.psi = {};
  for (const url of pages) {
    out.psi[url] = {};
    for (const strategy of ["mobile", "desktop"]) {
      try {
        out.psi[url][strategy] = await pullPsi(url, strategy, psiKey);
      } catch (error) {
        out.psi[url][strategy] = { error: error.message };
        out.errors.push(`psi: ${error.message}`);
      }
    }
  }
  if (!psiKey) out.errors.push("psi: PAGESPEED_API_KEY missing; unauthenticated PSI is rate-limited");

  out.ok = Boolean(out.gsc && out.ga4);
  return out;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  runSiteHealthGoogle()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.ok ? 0 : 2);
    })
    .catch((error) => {
      console.error(JSON.stringify({ ok: false, error: error.message }));
      process.exit(1);
    });
}
