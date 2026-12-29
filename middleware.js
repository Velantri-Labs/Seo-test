// SEO Test Lab: imitate firewalls that treat AI crawlers differently from robots.txt.
// It runs only on these test pages.
export const config = {
  matcher: [
    "/test-lab/firewall-blocks-ai-crawlers",
    "/test-lab/firewall-allows-real-crawler",
    "/test-lab/firewall-blocks-real-crawler",
    "/test-lab/firewall-challenge-page",
    "/test-lab/firewall-rate-limit",
  ],
};

const AI = /GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User/i;
const LIMIT = 4;
const WINDOW_MS = 30_000;
// Kept in memory, so each server instance counts separately.
const visits = new Map();

const forbidden = () => new Response("Forbidden", { status: 403 });

function overLimit(address) {
  const now = Date.now();
  for (const [key, times] of visits) {
    if (now - times.at(-1) > WINDOW_MS) visits.delete(key);
  }
  const recent = (visits.get(address) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) return true;
  visits.set(address, [...recent, now]);
  return false;
}

export default function middleware(request) {
  const agent = request.headers.get("user-agent") ?? "";
  // A real firewall checks the crawler's IP address. This header stands in for that.
  const real = request.headers.has("x-lab-real-crawler");

  switch (new URL(request.url).pathname.split("/").pop()) {
    case "firewall-blocks-ai-crawlers":
      if (/GPTBot|ClaudeBot/i.test(agent)) return forbidden();
      break;
    case "firewall-allows-real-crawler":
      if (AI.test(agent) && !real) return forbidden();
      break;
    case "firewall-blocks-real-crawler":
      if (AI.test(agent) && real) return forbidden();
      break;
    case "firewall-challenge-page":
      if (AI.test(agent)) {
        return new Response(
          "<!doctype html><title>Just a moment...</title><h1>Checking your browser</h1>",
          { headers: { "content-type": "text/html; charset=utf-8" } },
        );
      }
      break;
    case "firewall-rate-limit":
      if (overLimit(request.headers.get("x-real-ip") ?? "unknown")) return forbidden();
      break;
  }
}
