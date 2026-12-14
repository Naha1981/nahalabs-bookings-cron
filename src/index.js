// NahaLabs Bookings - reminder sweep scheduler.
// Cloudflare Pages Functions cannot run on a cron trigger, so this Worker calls
// the sweep endpoint on the Pages project every five minutes.
const SWEEP = "https://bookings.nahalabs.co.za/api/cron/reminders";

async function run(env) {
  if (!env.REMINDER_KEY) return { ok: false, error: "REMINDER_KEY not set" };
  const url = SWEEP + "?key=" + encodeURIComponent(env.REMINDER_KEY);
  const res = await fetch(url, { method: "GET" });
  const body = await res.text();
  console.log("reminder sweep", res.status, body.slice(0, 300));
  return { status: res.status, body: body.slice(0, 300) };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env));
  },
  async fetch(request, env) {
    const key = new URL(request.url).searchParams.get("key") || "";
    if (!env.REMINDER_KEY || key !== env.REMINDER_KEY) {
      return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "content-type": "application/json" } });
    }
    const out = await run(env);
    return new Response(JSON.stringify(out), { headers: { "content-type": "application/json" } });
  },
};
