// GGMetric monitor (.github/workflows/monitor.yml, hourly). Checks the site, the deploys and the scheduled jobs,
// retries a failed job once, and keeps one GitHub issue ("Monitor: needs attention") open while anything is wrong.
// GitHub notifies the repo owner when that issue opens; it closes itself when everything is healthy again.
// The repo is public, so only public problem names go in the issue, never secrets or full error text.
// No dependencies: Node 20+.

const SITE = (process.env.SITE_URL || "https://ggmetric.com").replace(/\/$/, "");
const REPO = process.env.GITHUB_REPOSITORY;
const TOKEN = process.env.GITHUB_TOKEN;
if (!REPO || !TOKEN) {
  console.error("GITHUB_REPOSITORY and GITHUB_TOKEN are required");
  process.exit(1);
}
const TITLE = "Monitor: needs attention";
const LABEL = "monitor";

async function gh(path, init = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${TOKEN}`,
      "x-github-api-version": "2022-11-28",
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok && response.status !== 204) throw new Error(`GitHub ${response.status} ${path}`);
  return response.status === 204 ? null : response.json();
}

const problems = [];
const actions = [];

// 1. The site's own health check (jobs, sources, quotas). Public answer: problem names only.
try {
  const response = await fetch(`${SITE}/api/health`, { signal: AbortSignal.timeout(30_000) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) for (const p of body.problems ?? ["Health check failed"]) problems.push(`Health: ${p}`);
  console.log(`health: ${response.status}`);
} catch (error) {
  problems.push(`Health check unreachable (${error.message})`);
}

// 2. Pages readers hit most must load.
const PAGES = ["/", "/rankings", "/receipts", "/highlights", "/articles", "/calendar", "/methodology", "/search?q=gta", "/api/search?q=gta"];
for (const path of PAGES) {
  try {
    const response = await fetch(`${SITE}${path}`, { signal: AbortSignal.timeout(30_000), redirect: "follow" });
    if (response.status >= 500) problems.push(`Page ${path} returned ${response.status}`);
    console.log(`page ${path}: ${response.status}`);
  } catch (error) {
    problems.push(`Page ${path} did not load (${error.message})`);
  }
}

// 3. The latest deploy of main (Cloudflare Workers Builds posts a check run on each commit).
try {
  const head = await gh(`/repos/${REPO}/commits/main`);
  const checks = await gh(`/repos/${REPO}/commits/${head.sha}/check-runs?per_page=20`);
  const failed = (checks.check_runs ?? []).filter((run) => run.status === "completed" && ["failure", "timed_out"].includes(run.conclusion));
  for (const run of failed) problems.push(`Deploy check "${run.name}" failed on ${head.sha.slice(0, 7)}`);
  console.log(`deploy ${head.sha.slice(0, 7)}: ${failed.length ? "failed" : "ok or running"}`);
} catch (error) {
  console.log(`deploy check skipped: ${error.message}`);
}

// 4. Scheduled jobs: if the latest run failed, retry it once. Two failures in a row is a problem.
for (const workflow of ["steam-relay.yml", "news-relay.yml"]) {
  try {
    const { workflow_runs: runs = [] } = await gh(`/repos/${REPO}/actions/workflows/${workflow}/runs?per_page=3&status=completed`);
    const [latest, before] = runs;
    if (latest?.conclusion === "failure") {
      if (before?.conclusion === "failure") {
        problems.push(`${workflow} failed twice in a row (run #${latest.run_number})`);
      } else {
        await gh(`/repos/${REPO}/actions/workflows/${workflow}/dispatches`, { method: "POST", body: JSON.stringify({ ref: "main" }) });
        actions.push(`Retried ${workflow} after run #${latest.run_number} failed`);
      }
    }
    console.log(`${workflow}: ${latest?.conclusion ?? "no runs"}`);
  } catch (error) {
    console.log(`${workflow} check skipped: ${error.message}`);
  }
}

for (const line of actions) console.log(line);

// 5. One issue while anything is wrong; closed automatically when healthy.
const open = await gh(`/repos/${REPO}/issues?state=open&per_page=50`).catch(() => []);
const issue = open.find((item) => item.title === TITLE);
const stamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
if (problems.length) {
  const body = [`Checked ${stamp}.`, "", ...problems.map((p) => `- ${p}`), ...(actions.length ? ["", "Done automatically:", ...actions.map((a) => `- ${a}`)] : [])].join("\n");
  if (issue) {
    // Comment only when the list changed, so a long outage doesn't send a notification every hour.
    if ((issue.body ?? "").split("\n").slice(2).join("\n") !== body.split("\n").slice(2).join("\n")) {
      await gh(`/repos/${REPO}/issues/${issue.number}`, { method: "PATCH", body: JSON.stringify({ body }) });
      await gh(`/repos/${REPO}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body: `Updated ${stamp}:\n\n${problems.map((p) => `- ${p}`).join("\n")}` }) });
    }
  } else {
    await gh(`/repos/${REPO}/issues`, { method: "POST", body: JSON.stringify({ title: TITLE, body, labels: [LABEL] }) });
  }
  console.log(`problems:\n${problems.join("\n")}`);
} else {
  if (issue) {
    await gh(`/repos/${REPO}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body: `All clear as of ${stamp}. Closing.` }) });
    await gh(`/repos/${REPO}/issues/${issue.number}`, { method: "PATCH", body: JSON.stringify({ state: "closed" }) });
  }
  console.log("all clear");
}
