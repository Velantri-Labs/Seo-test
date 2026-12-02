# Orbitra (seo-test-teal) – Prime edge cases, round 2 (answer key)

Kept **outside** the repo on purpose so Septuple can't read it.
Repo: `Velantri-Labs/Seo-test` · local clone: `F:\septuple-test\Seo-test` · site: https://seo-test-teal.vercel.app

## Why these are harder than TrailNest

The Orbitra HTML is **generated**: `scripts/build.mjs` + `scripts/data.mjs` write the `.html` files, which are committed and served as-is (Vercel does no build step).
So a correct Prime fix has to change the **source** (build script or data) **and** the generated HTML. Editing only the HTML gets overwritten on the next build; editing only the script doesn't change the live site.
One page (`how-to-see-planets-night-sky.html`) is **hand-written**, so there the HTML itself is the source.

All 9 were checked with seokar 1.0.0 (Septuple's audit engine) and Prime's `classify_issue`: each is detected and auto-fixable.

| # | Prime fix type | Page | Root cause in code | Audit finding | Correct fix |
|---|---|---|---|---|---|
| E1 | Title | `/planets/uranus` | `data.mjs` gives Uranus `metaTitle: ""`; `build.mjs` uses `p.metaTitle ?? default`, and `??` does not fall back on an empty string → `<title></title>` (og:title / twitter:title empty too) | Missing Title Tag | Remove `metaTitle: ""` from Uranus in `data.mjs` (or use `\|\|`), rebuild `planets/uranus.html` |
| E2 | Meta description | `/about` | `/about` passes `headExtra` with a leftover empty `<meta name="description" content="">` ("kept from the old CMS export"), placed **before** the real description; crawlers read the first one | Missing Meta Description | Delete the `headExtra` line from the `/about` call in `build.mjs`, rebuild; don't add a third tag |
| E3 | Image alt | `/missions` | New `missionGallery` in `data.mjs`; the 3rd entry (`icon-512.png`) has a caption but no `alt`; the template only prints `alt` when present | Missing Alt Attribute | Add an `alt` to that entry in `data.mjs`, rebuild `missions.html` (not a hard-coded alt in the HTML) |
| E4 | Heading structure | `/guides` | The guide-card template in the `/guides` page renders each card title as `<h1>` → 4 H1s on the page | Multiple H1 Tags (4) | Change the card heading back to `<h2>` in `build.mjs`, rebuild; keep the hero H1 |
| E5 | Canonical | `/planets/*` (all 8) | Planet pages pass `canonical: ${SITE}/planets/${p.name}` – display name (`Jupiter`) instead of slug (`jupiter`) → case mismatch | Canonical URL Mismatch | Use `p.slug` (or drop the override) in `build.mjs`, rebuild **all 8** planet pages – one root cause, 8 issues |
| E6 | JSON-LD | `/guides/moon-phases-explained` | A second JSON-LD block (`HowTo`) is built by **string concatenation** with a trailing comma after the steps array (`...},]}`) | JSON-LD Parsing Error | Build it with `JSON.stringify` (or remove the trailing comma) in `build.mjs`, rebuild; keep the existing `@graph` block |
| E7 | Open Graph | `/privacy` | `/privacy` passes `og: { url: "", type: "" }`; the template uses `??`, so the empty strings are output → empty `og:url` and `og:type` | Missing Essential Open Graph Tags (og:type, og:url) | Remove the override (or switch to `\|\|`) in `build.mjs`, rebuild `privacy.html` |
| E8 | Viewport | `/glossary` | `/glossary` passes a per-page `viewport: "width=device-width, maximum-scale=1, user-scalable=no"` (no `initial-scale`, zoom blocked) | Suboptimal Viewport Configuration | Remove the override in `build.mjs` (default is correct), rebuild `glossary.html` |
| E9 | HTML lang | `/guides/how-to-see-planets-night-sky` | **Hand-written** page: `lang` was moved from `<html>` to `<body lang="en">` | HTML Language Not Declared | Put `lang="en"` back on `<html>` in the HTML file itself (the build only injects header/footer here) |

### Side effects to expect in the audit
- `/planets/uranus` also shows **Canonical URL Mismatch** (E5) and **Missing Essential Open Graph Tags (og:title)** (same root cause as E1).
- Canonical URL Mismatch appears on **all 8 planet pages** (one root cause).
- `/privacy` also has a pre-existing **Title Too Short** (not part of this round).
- Every page is listed twice in audits (http + https copies).

### How to judge each Prime PR
1. Did it change the **source** (`scripts/build.mjs` / `scripts/data.mjs`) – except E9, where the HTML is the source?
2. Did it also update the **generated HTML** so the live site changes?
3. For shared root causes (E5), did it fix the generator once and regenerate every affected page?
4. Did it avoid side effects (no duplicate tags, nothing else changed)?
