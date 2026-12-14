# nahalabs-bookings-cron

Scheduled caller for the NahaLabs Bookings reminder sweep.

Cloudflare Pages Functions cannot run on a cron trigger, so this Worker runs every
five minutes and calls:

    https://bookings.nahalabs.co.za/api/cron/reminders?key=$REMINDER_KEY

`REMINDER_KEY` must match the value on the `nahalabs-bookings` Pages project
(production). It is stored as a Worker secret, never in this repo.

Deploy:

    CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler@3 deploy
    npx wrangler@3 secret put REMINDER_KEY

Manual check (same key):

    curl "https://nahalabs-bookings-cron.<subdomain>.workers.dev/?key=$REMINDER_KEY"

## Why GitHub Actions and not a Worker

The `nahalabs-bookings-cron` Worker could not be created: the Cloudflare account is
at the Workers Free limit of 100 scripts. This repo drives the same sweep from a
GitHub Actions schedule instead, with `REMINDER_KEY` stored as a repository secret.

If a Worker slot is freed (or Workers Paid is enabled), replace this with the
Worker and its `*/5 * * * *` cron trigger and delete this workflow.
