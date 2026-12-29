# Seo-test — Orbitra

A website created for testing **Septuple** SEO checks. It's a static site with no dependencies: an interactive 3D guide to the Solar System, with no login, no auth and no e-commerce.

## Pages

| URL | File | Notes |
| --- | --- | --- |
| `/` | `index.html` | 3D hero globe, scroll-driven 3D planet carousel, stats, timeline, FAQ |
| `/guides/how-to-see-planets-night-sky` | `guides/how-to-see-planets-night-sky.html` | Article + HowTo schema, image, table, TOC |
| `/about` | `about.html` | AboutPage schema |
| `/privacy` | `privacy.html` | |
| any unknown URL | `404.html` | `noindex` |

## SEO / AEO files

- `robots.txt`: allows all crawlers (AI crawlers included) and points to the sitemap
- `sitemap.xml`: every indexable URL, with `lastmod`, hreflang and image entries
- `llms.txt`: a summary for LLMs and answer engines
- `site.webmanifest`, `favicon.ico`, icons in `assets/img/`, and `og-image.png` (1200×630)
- `humans.txt` and `.well-known/security.txt`
- On every page: a unique title and meta description, canonical, hreflang, Open Graph, Twitter card and JSON-LD (Organization, WebSite, WebPage, FAQPage, Article, HowTo, BreadcrumbList)
- `vercel.json`: clean URLs, no trailing slash, security headers (CSP, HSTS and others) and caching

Every outbound link goes to an external authority domain (NASA, ESA, IAU, Wikipedia, Stellarium). There are no referral or affiliate links.

## SEO Test Lab (intentionally broken pages)

`/test-lab` is the answer key: it lists every intentionally broken page under `/test-lab/*`, the issue on each one, and the finding an SEO tool should report. The rest of the site is built to pass. Issues covered:

- **Meta tags:** missing title or description, duplicate titles, titles and descriptions that are too long or too short, missing canonical and social tags, missing viewport, lang and charset
- **Headings and content:** missing H1, multiple H1s, skipped heading levels, thin content, keyword stuffing, duplicate content
- **Images and links:** missing alt text, broken internal and external links, a broken image, poor anchor text, mixed content
- **Indexing:** a noindex page in the sitemap, a page blocked by robots.txt that's in the sitemap, a canonical pointing elsewhere, a canonical to a 404, a soft 404, invalid structured data, a bad URL format, an orphan page
- **Redirects (on Vercel only):** a 301→302 chain, a redirect loop, a 302 used for a permanent move, a 404 URL in the sitemap
- **Performance:** a ~4.8 MB image and a render-blocking script
- **AI:** hidden text that gives instructions to AI, harmless hidden text that should not be reported, a page opted out of AI training in robots.txt, and five firewall pages: one that blocks GPTBot and ClaudeBot, and four that can fool a check that only copies crawler names (on Vercel only, from `middleware.js`)

**Run Septuple against the deployed Vercel URL**, not `npx serve`: the redirects and the per-page headers (no CSP on `/test-lab/mixed-content`, no `charset` in the `Content-Type` of `/test-lab/missing-viewport-and-lang`) only exist on Vercel.

The lab pages come from `scripts/lab.mjs`, and the redirects live in `vercel.json`.

## Deploy on Vercel

1. Import the repo in Vercel. Set the framework preset to **Other**, leave the build command empty, and use the repo root as the output directory.
2. After the first deploy, put the real domain everywhere (canonical, OG, sitemap, robots, schema):

   ```bash
   node scripts/set-domain.mjs https://your-project.vercel.app
   ```

3. Commit and push. Vercel redeploys automatically.

## Run locally

```bash
npx serve .
```

`serve` handles clean URLs like `/about` the same way Vercel does.
