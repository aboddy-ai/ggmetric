# GGMetric — GSC + GA4 API Setup (Claude-in-Chrome)

**Purpose:** Let Claude, in Aaron’s personal Chrome (`bosley.boddy`), finish wiring Google Search Console and GA4 so Sunday Site Health (and X Weekly) can pull numbers without pasting screenshots.

**Repo:** `aboddy-ai/ggmetric` · site: `https://ggmetric.com`  
**GSC property:** `sc-domain:ggmetric.com`  
**GA4 measurement ID (on the site today):** `G-XVJHBG1D41`  
**GTM (do not also fire a second GA4 tag):** `GTM-WTH8VJRM`

---

## The issue (read this first)

Aaron already created a Google Cloud **service account** for site health:

```
ggmetric-site-health@project-9fab8cf5-9c85-4e49-bf7.iam.gserviceaccount.com
```

GCP project id fragment: `project-9fab8cf5-9c85-4e49-bf7`.

**What broke:** When adding that email as a user in Search Console and/or GA4, Google kept saying the user **doesn’t exist** — for **12+ hours** after the SA was created. That is a known Google lag / wrong-surface problem, not “Aaron typed it wrong.”

**Likely causes to check in Chrome (in order):**

1. **Wrong add surface** — GSC and GA4 each have their own Users / Property access UI. Adding the SA only in Google Cloud IAM does **not** grant GSC or GA4 Data API access.
2. **Propagation delay** — New SA emails sometimes fail “user not found” for hours. Retry after waiting; refresh the page; try again later the same day.
3. **Wrong property** — Must be domain property `sc-domain:ggmetric.com`, not a leftover URL-prefix property.
4. **Wrong account** — Must be the Google account that **owns** GSC + GA4 for ggmetric (personal / `bosley.boddy` Chrome). Never a work (One Firefly) profile.
5. **JSON key confusion** — Cursor secrets currently show something like `GOOGLE_OAUTH_CLIENT_JSON`. Site Health needs a **service account key JSON** (type `service_account`), not an OAuth *client* JSON. Confirm which file was uploaded.
6. **APIs not enabled** on that GCP project: Search Console API, Google Analytics Data API, (optional) PageSpeed Insights API.

**What “done” looks like:**

- SA email appears as a user on GSC (`sc-domain:ggmetric.com`) with at least **Full** (or Restricted that can read performance + indexing).
- SA email appears on the GA4 property with at least **Viewer**.
- Cursor Cloud Agent secret holds the SA JSON under a clear name (prefer `GOOGLE_SERVICE_ACCOUNT_JSON`) plus `GA4_PROPERTY_ID` (numeric, from GA4 Admin → Property settings).
- Optional: `PAGESPEED_API_KEY` for PSI without a browser.

Until that works, Sunday Site Health marks GSC/GA4 **not captured** and X Weekly may leave `ga4_x_sessions` null if the UI isn’t signed in.

---

## Browser rules for Claude

- Use Aaron’s **personal** Chrome only (`bosley.boddy`). Confirm GitHub `aboddy-ai` and that GSC opens without “no access.”
- Work only in **new tabs** you open; close them when finished.
- **Do not** paste private key JSON into chat. Prefer: verify UI access, then tell Aaron which Cursor secret names to set / fix.
- **Do not** Validate Fix, Request Indexing, remove URLs, or change site settings beyond Users / API access.
- Never use a work Chrome profile.

---

## Checklist — what Claude should do in Chrome

### A. Confirm the Google Cloud project

1. Open [Google Cloud Console](https://console.cloud.google.com/) signed in as the ggmetric owner.
2. Select project that contains `ggmetric-site-health@…` (id contains `9fab8cf5` / `9c85-4e49-bf7`).
3. **APIs & Services → Enabled APIs** — enable if missing:
   - Search Console API
   - Google Analytics Data API
   - PageSpeed Insights API (optional but useful)
4. **IAM & Admin → Service Accounts** — confirm `ggmetric-site-health` exists and has a key created (or create a new JSON key if the old one is lost; Aaron stores it in Cursor secrets, not in the repo).

### B. Add the service account to Search Console

1. Open [Search Console](https://search.google.com/search-console?resource_id=sc-domain:ggmetric.com).
2. Settings → **Users and permissions** → **Add user**.
3. Paste exactly:
   `ggmetric-site-health@project-9fab8cf5-9c85-4e49-bf7.iam.gserviceaccount.com`
4. Permission: **Full** (or the minimum that can read Performance + Indexing).
5. If Google says **user doesn’t exist**:
   - Wait 30–60 minutes and retry (propagation).
   - Confirm the email matches the Service Accounts page character-for-character.
   - Try adding from a different browser tab after hard refresh.
   - Do **not** invent a different email.
6. Success = the SA appears in the users list.

### C. Add the service account to GA4

1. Open [Google Analytics](https://analytics.google.com/) → property for **ggmetric.com** (measurement ID `G-XVJHBG1D41`).
2. Admin → **Property access management** → **Add users**.
3. Same SA email; role **Viewer** (or Analyst).
4. Same “user doesn’t exist” retries as GSC.
5. Copy **Property ID** (numeric, Admin → Property settings) — Aaron needs this as Cursor secret `GA4_PROPERTY_ID`.

### D. Sanity-check site tagging (read-only)

1. On a live `https://ggmetric.com` tab, confirm GA fires as `G-XVJHBG1D41` (and that GTM `GTM-WTH8VJRM` is not also loading a duplicate GA4 config).
2. Note: layout loads GA4 **directly**; do not add a second GA4 tag inside GTM or sessions double-count.

### E. Report back to Aaron (short)

When finished, tell Aaron:

1. GSC: SA added? (yes/no + any error text)
2. GA4: SA added? Property ID?
3. APIs enabled on the GCP project? (list)
4. Whether the Cursor secret looks like a **service_account** JSON vs OAuth client JSON (from filename / Aaron’s confirmation — don’t dump the secret)
5. Blockers still open

---

## What this unlocks (once access works)

| Consumer | Needs | Gets |
|----------|--------|------|
| **Sunday Site Health** (Cursor Automation) | GSC API + SA | Clicks, impressions, CTR, position, indexing reasons — no paste |
| **Sunday Site Health** | GA4 Data API + property id | Traffic / X referral line without Chrome |
| **Sunday Site Health** | `PAGESPEED_API_KEY` | PSI mobile/desktop without pagespeed.web.dev UI |
| **X Weekly** (Claude Sat) | GA4 UI *or* API | `ga4_x_sessions` in Neon `social_weekly` |
| **Cursor Cloud Agent** | `DATABASE_URL` (separate) | Neon history + `social_weekly` read — **not** Google; still missing today |

Code to call these APIs is **not** in the repo yet. After Claude confirms GSC/GA4 accept the SA, Aaron tells Cursor to wire `scripts/` + update `.cursor/desk/SITE-HEALTH.md`.

---

## Cursor secrets (Aaron, after Claude succeeds)

Prefer these names (Cloud Agents → Secrets — **not** paste into chat):

| Secret | What |
|--------|------|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Full SA key JSON (`"type": "service_account"`) |
| `GA4_PROPERTY_ID` | Numeric GA4 property id |
| `PAGESPEED_API_KEY` | Optional GCP API key for PSI |
| `DATABASE_URL` | Neon — Site Health history + social_weekly (separate from Google) |

If an old secret is named `GOOGLE_OAUTH_CLIENT_JSON` but the file is actually a service account key, rename/replace so the agent doesn’t look for OAuth client fields.

---

## Out of scope for this Chrome pass

- Changing Cloudflare, Workers, or GitHub.
- Requesting indexing / validating fixes in GSC.
- Logging into X or posting.
- Committing the private key to `aboddy-ai/ggmetric`.
- Fixing entity merges in Neon (that’s ingest / `DATABASE_URL`, not GSC).

---

## Quick reference links

- GSC: https://search.google.com/search-console?resource_id=sc-domain:ggmetric.com  
- GA4: https://analytics.google.com/  
- GCP IAM / Service accounts: https://console.cloud.google.com/iam-admin/serviceaccounts  
- Site Health prompt: `.cursor/desk/SITE-HEALTH.md`  
- Live health page: https://ggmetric.com/data-health  
