# Worker scripts removed to free an account slot

Cloudflare's free plan caps scripts at 100 and cron triggers at 5 per account.
Before removing any script, its version and deployment records are saved here.

## yfc-english-content-b69 - removed 14 December 2026

Assets-only Worker (no script, handlers null, no bindings, no route, no custom
domain, no cron), deployed 13 November 2026. Its workers.dev address returned 404
with an empty body on every path tried, so it served nothing. One record kept:
`yfc-english-content-b69-version.json`.
