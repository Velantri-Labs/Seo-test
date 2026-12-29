// SEO Test Lab: imitate a firewall that blocks AI crawlers robots.txt allows.
// It runs only on this one test page.
export const config = { matcher: "/test-lab/firewall-blocks-ai-crawlers" };

export default function middleware(request) {
  if (/GPTBot|ClaudeBot/i.test(request.headers.get("user-agent") ?? "")) {
    return new Response("Forbidden", { status: 403 });
  }
}
