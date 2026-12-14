# nahamind-proxy - the copy deployed 14 December 2026

This is the exact code now running as the Cloudflare Worker `nahamind-proxy`
(keep-warm proxy for NahaMind), with one addition: its scheduled handler also
calls the NahaLabs Bookings reminder sweep.

Why here: the Cloudflare account is at the free plan limits of 100 Worker
scripts and 5 cron triggers, so the bookings sweep rides on this worker's
existing `*/10 * * * *` schedule instead of getting its own.

The added block is last in `scheduled()`, wrapped in try/catch with an 8 second
abort, and reads `REMINDER_KEY` from a Worker secret. If the key is missing or
the call fails in any way it logs and returns; the keep-warm ping above it is
untouched.
