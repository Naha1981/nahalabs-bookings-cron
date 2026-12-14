var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var ORIGIN = "https://nahamind-fys7.onrender.com";
var PUBLIC = "https://nahamind.nahalabs.co.za";
var HEALTH_PATH = "/healthz";
var WAKING_STATUSES = /* @__PURE__ */ new Set([502, 503, 504]);
var WAKING_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="12">
<title>NahaMind is waking up</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#355241;color:#F2F4F7;font-family:Inter,system-ui,-apple-system,sans-serif}
.card{max-width:26rem;padding:2rem;text-align:center;line-height:1.5}
h1{font-weight:600;font-size:1.4rem}.dot{color:#C8AE82}
a{color:#C8AE82}
</style></head>
<body><div class="card">
<h1>NahaMind is waking up<span class="dot">.</span></h1>
<p>The app was resting to save resources and is starting now. This page refreshes itself in about 12 seconds - most starts take under a minute.</p>
</div></body></html>`;
function wakingResponse() {
  return new Response(WAKING_PAGE, {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "retry-after": "15",
      "cache-control": "no-store"
    }
  });
}
__name(wakingResponse, "wakingResponse");
async function proxyOnce(request) {
  const url = new URL(request.url);
  const target = ORIGIN + url.pathname + url.search;
  const headers = new Headers(request.headers);
  headers.delete("cf-connecting-ip");
  headers.set("X-Forwarded-Host", url.host);
  headers.set("X-Forwarded-Proto", "https");
  const resp = await fetch(target, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? void 0 : request.body,
    redirect: "manual"
  });
  const out = new Headers(resp.headers);
  const loc = out.get("Location");
  if (loc) out.set("Location", loc.split(ORIGIN).join(PUBLIC));
  out.delete("content-security-policy-report-only");
  return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: out });
}
__name(proxyOnce, "proxyOnce");
var sleep = /* @__PURE__ */ __name((ms) => new Promise((r) => setTimeout(r, ms)), "sleep");
var worker_default = {
  async fetch(request) {
    const accept = request.headers.get("accept") || "";
    const retriable = ["GET", "HEAD"].includes(request.method);
    const isPageLoad = retriable && accept.includes("text/html");
    const fallback = /* @__PURE__ */ __name(() => isPageLoad ? wakingResponse() : new Response("waking up", { status: 503, headers: { "retry-after": "15" } }), "fallback");
    try {
      const first = await proxyOnce(request);
      if (!WAKING_STATUSES.has(first.status) || !retriable) return first;
      await sleep(2e3);
      const second = await proxyOnce(request);
      return WAKING_STATUSES.has(second.status) ? fallback() : second;
    } catch (err) {
      if (!retriable) return fallback();
      await sleep(2e3);
      try {
        const retry = await proxyOnce(request);
        return WAKING_STATUSES.has(retry.status) ? fallback() : retry;
      } catch (err2) {
        return fallback();
      }
    }
  },
  async scheduled(event, env) {
    try {
      const r = await fetch(ORIGIN + HEALTH_PATH, { headers: { "user-agent": "nahamind-proxy-keepwarm" } });
      console.log("keep-warm ping", r.status);
    } catch (e) {
      console.log("keep-warm ping failed", String(e));
    }
    // NahaLabs Bookings reminder sweep. Independent of the keep-warm above and
    // unable to affect it: every failure is swallowed here.
    try {
      const key = (typeof env !== "undefined" && env && env.REMINDER_KEY) || "";
      if (key) {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 8000);
        const sweep = await fetch("https://bookings.nahalabs.co.za/api/cron/reminders?key=" + encodeURIComponent(key), { signal: ctl.signal });
        clearTimeout(timer);
        console.log("bookings sweep", sweep.status, (await sweep.text()).slice(0, 200));
      } else {
        console.log("bookings sweep skipped: REMINDER_KEY not set");
      }
    } catch (e) {
      console.log("bookings sweep failed", String(e));
    }
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map