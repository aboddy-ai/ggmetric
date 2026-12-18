# GGMetric — GSC + GA4 API Setup

**Purpose:** Wire Google Search Console and GA4 so Sunday Site Health (and X Weekly) can pull numbers without Chrome screenshots.

**Repo:** `aboddy-ai/ggmetric` · site: `https://ggmetric.com`  
**Last Chrome pass:** 2026-12-18 (Claude in `bosley.boddy`)

| | |
|--|--|
| **Service account** | `ggmetric-site-health@project-9fab8cf5-9c85-4e49-bf7.iam.gserviceaccount.com` |
| **GCP project** | `project-9fab8cf5-9c85-4e49-bf7` (“My First Project”) |
| **GSC** | `sc-domain:ggmetric.com` — owner `bosley.boddy@gmail.com` |
| **GA4** | Property **ggmetric** · account `418035081` · **property ID `566649647`** · measurement `G-XVJHBG1D41` |
| **GTM** | `GTM-WTH8VJRM` (do not also fire a second GA4 tag) |

---

## Status (2026-12-18)

### Confirmed

- Service account exists, enabled; email matches character-for-character.
- APIs already enabled on the project: Search Console API, Google Analytics Data API, Google Analytics Admin API, PageSpeed Insights API.
- GSC and GA4 UIs are owned only by `bosley.boddy@gmail.com` (correct personal account).

### Still failing (not a typo)

Adding the SA via the normal UIs fails:

| Surface | Error |
|---------|--------|
| GSC → Users and permissions → Add user (Full) | **Failed to add user: email not found.** |
| GA4 → Property access management → Add users (Viewer) | **This email doesn't match a Google Account.** |

**Root cause:** Known Google bug (reported ~April 2026, still present): newly created service accounts are rejected by the GSC and GA4 **user-add UIs**. Waiting / retrying / retyping does not fix it. APIs are enabled; property and account are correct.

### GA4 workaround (in progress)

Use Admin API instead of the UI:

- Call `properties.accessBindings.create` (v1alpha) with:
  - `parent` = `properties/566649647`
  - user = the service account email
  - role = `predefinedRoles/viewer`
- Google’s API Explorer opens an **OAuth consent** popup for Aaron.
- **Not done yet:** consent not approved; SA not yet visible in Property access management.

### GSC — decision needed

There is **no** API to add a normal GSC user. Options:

| Option | Pros | Cons | Recommend? |
|--------|------|------|------------|
| **A. OAuth refresh token for `bosley.boddy`** (Search Console API as the owner) | Least privilege for the SA; UI bug irrelevant; common pattern | Token is a user credential; must refresh / revoke carefully; store as Cursor secret | **Yes — prefer this** |
| **B. Site Verification API → SA as delegated owner** | Keeps SA-only auth for GSC | Grants more than “Full”; heavier blast radius if key leaks | Only if you insist on SA-only |
| **C. Keep pasting GSC into Sunday chat** | Zero setup | Manual every week | Fallback only |

**Recommendation:** Finish GA4 Admin API grant for the SA (Viewer). For GSC, use **option A** (owner OAuth refresh token) until Google fixes the user-add UI. Do **not** promote the SA to site owner unless you explicitly want that.

### Still unchecked

- Whether Cursor secret `GOOGLE_OAUTH_CLIENT_JSON` is a **service_account** key or an OAuth **client** JSON.
- Whether the SA already has a downloadable key in GCP.
- Live tag check: `G-XVJHBG1D41` vs duplicate GA4 inside GTM `GTM-WTH8VJRM`.

---

## Next steps for Claude (Chrome) / Aaron

1. **Aaron:** Approve the GA4 Admin API OAuth consent popup (API Explorer) so `accessBindings.create` can finish. Then confirm the SA appears under GA4 → Property access management as Viewer.
2. **Aaron (GSC):** Say **`GSC = OAuth`** (recommended) or **`GSC = SA owner`** (Site Verification). Claude/Cursor then follow that path only.
3. **GCP:** Confirm or create a JSON key for `ggmetric-site-health`. Aaron adds it to Cursor secrets (never paste into chat).
4. **Cursor secrets** (Cloud Agents → Secrets):

| Secret | Value |
|--------|--------|
| `GA4_PROPERTY_ID` | `566649647` |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | SA key JSON (`"type": "service_account"`) |
| `GSC_OAUTH_REFRESH_TOKEN` (if option A) | Refresh token for `bosley.boddy` + client id/secret as needed |
| `PAGESPEED_API_KEY` | Optional API key (PSI API already enabled) |
| `DATABASE_URL` | Neon — separate from Google |

If an existing secret is named `GOOGLE_OAUTH_CLIENT_JSON` but contains `"type": "service_account"`, rename/replace to `GOOGLE_SERVICE_ACCOUNT_JSON`.

5. After access works, tell Cursor to wire API callers + update `.cursor/desk/SITE-HEALTH.md` (code not in the repo yet).

---

## Browser rules (Claude)

- Personal Chrome only (`bosley.boddy`). Never One Firefly / work.
- New tabs only; close them when done.
- Do not paste private keys into chat.
- Do not Validate Fix, Request Indexing, remove URLs, or change Cloudflare/GitHub/site settings beyond access grants.

---

## What this unlocks (once access works)

| Consumer | Needs | Gets |
|----------|--------|------|
| Sunday Site Health | GSC API (SA or owner OAuth) | Clicks, impressions, CTR, position, indexing |
| Sunday Site Health | GA4 Data API + property `566649647` | Traffic / X referral line |
| Sunday Site Health | `PAGESPEED_API_KEY` | PSI without the web UI |
| X Weekly (Sat) | GA4 UI or API | `ga4_x_sessions` in Neon `social_weekly` |
| Cursor agents | `DATABASE_URL` | `site_health_reports` + read `social_weekly` |

---

## Quick links

- GSC: https://search.google.com/search-console?resource_id=sc-domain:ggmetric.com  
- GA4 Admin API Explorer (accessBindings): https://developers.google.com/analytics/devguides/config/admin/v1/rest/v1alpha/properties.accessBindings/create  
- GCP service accounts: https://console.cloud.google.com/iam-admin/serviceaccounts  
- Site Health prompt: `.cursor/desk/SITE-HEALTH.md`  
- Live data page: https://ggmetric.com/data-health  
