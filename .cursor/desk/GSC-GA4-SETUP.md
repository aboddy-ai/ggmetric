# GGMetric — GSC + GA4 API Setup

**Purpose:** Wire Google Search Console and GA4 so Sunday Site Health (and X Weekly) can pull numbers without Chrome screenshots.

**Repo:** `aboddy-ai/ggmetric` · site: `https://ggmetric.com`  
**Access confirmed:** 2026-12-18 (Aaron)

| | |
|--|--|
| **Service account** | `ggmetric-site-health@project-9fab8cf5-9c85-4e49-bf7.iam.gserviceaccount.com` |
| **GCP project** | `project-9fab8cf5-9c85-4e49-bf7` (“My First Project”) |
| **GSC** | `sc-domain:ggmetric.com` — owner `bosley.boddy@gmail.com`; SA is a user |
| **GA4** | Property **ggmetric** · account `418035081` · **property ID `566649647`** · measurement `G-XVJHBG1D41` · SA is Viewer |
| **GTM** | `GTM-WTH8VJRM` (do not also fire a second GA4 tag) |

---

## Status (2026-12-18, access done)

- SA is **Viewer** on GA4 property `566649647`.
- SA is a **user** on GSC `sc-domain:ggmetric.com`. No OAuth refresh token.
- Use `GOOGLE_SERVICE_ACCOUNT_JSON` for both Search Console and GA4 Data API calls.
- APIs enabled: Search Console, Analytics Data, Analytics Admin, PageSpeed Insights.
- Cursor secrets set: `GA4_PROPERTY_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `PAGESPEED_API_KEY`, `DATABASE_URL`.
- `GOOGLE_OAUTH_CLIENT_JSON` is an OAuth installed-app client. Ignore it. Do not use it for GSC or GA4.

The April 2026 user-add UI bug is historical. Access is in place now.

Page indexing **by reason** is still not in the Search Console API. Performance, queries, pages, and sitemaps are.

---

## How Site Health pulls Google

```bash
node scripts/site-health-google.mjs
```

Reads `GOOGLE_SERVICE_ACCOUNT_JSON`, `GA4_PROPERTY_ID`, and `PAGESPEED_API_KEY`. Prints JSON. Never prints keys.

Sunday prompt: `.cursor/desk/SITE-HEALTH.md`

---

## Browser rules

- Personal Chrome only (`bosley.boddy`). Never One Firefly / work.
- Do not paste private keys into chat.
- Do not Validate Fix, Request Indexing, remove URLs, or change Cloudflare/GitHub/site settings during a health run.

---

## What this unlocks

| Consumer | Needs | Gets |
|----------|--------|------|
| Sunday Site Health | GSC API via SA | Clicks, impressions, CTR, position, top queries/pages, sitemaps |
| Sunday Site Health | GA4 Data API + property `566649647` | Sessions, users, page views, X referral sessions |
| Sunday Site Health | `PAGESPEED_API_KEY` | PSI without the web UI |
| X Weekly (Sat) | GA4 API | `ga4_x_sessions` in Neon `social_weekly` |
| Cursor agents | `DATABASE_URL` | `site_health_reports` + read `social_weekly` |

---

## Quick links

- GSC: https://search.google.com/search-console?resource_id=sc-domain:ggmetric.com  
- GA4: property `566649647`  
- Site Health prompt: `.cursor/desk/SITE-HEALTH.md`  
- Live data page: https://ggmetric.com/data-health  
