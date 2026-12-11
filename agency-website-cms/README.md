# Agency website with its own CMS

A company profile and blog for a digital marketing agency, with a separate admin CMS so non-technical staff can write and publish articles. The website updates within seconds of a publish and is set up for search from day one.

## The business problem

The agency needed a site that ranks for its articles and that the team can update without a developer. Page builders were slow and produced weak SEO markup; a plain static site meant every new article needed a developer.

## What was built

**Website**
- Home (tagline, latest articles, services, about, contact), blog with pagination, article pages with gallery, tags, WhatsApp button and related articles, category pages, sitemap and robots.txt.
- Per-page title, meta description, canonical URL, Open Graph and Twitter card.
- JSON-LD: `Organization` on every page, `BlogPosting` and `BreadcrumbList` on articles. One H1 per page.
- WebP images with `srcset` and fixed sizes, so the layout does not shift while images load.

**CMS**
- Articles with draft and publish, version history (last 30), rich text with images and H2–H4, gallery, category, tags, author and publish date.
- SEO tab per article with Google preview and character count; falls back to title, excerpt and cover image when empty.
- Image uploads up to 15 MB, converted to WebP at 400, 800 and 1600 px. SVG is refused. Alt text is required.
- Company profile (name, tagline, logo, about, services, WhatsApp, email, address, social links).
- Every publish, edit or delete calls the website's revalidate endpoint, so the site shows the change without a rebuild.

## Stack

- Website: Next.js 16, server-rendered, content cached and refreshed on publish.
- CMS: Payload 3 on Next.js with SQLite, the official SEO plugin.
- Both in Docker.

## Key decisions and why

| Decision | Why |
|---|---|
| CMS and website as two apps | The admin can be locked down and kept out of search, and the public site stays fast. |
| On-demand revalidation instead of rebuilds | A new article is live in seconds and the site still serves cached pages. |
| Alt text required, SVG refused, images converted to WebP | Accessibility and page speed are enforced by the CMS, not by staff remembering. |
| SQLite | No database server to run. |

## Numbers you can check

Checked on 1 Dec 2026 in a local copy with sample articles:

- An article page returns a canonical link, 9 Open Graph tags, a Twitter card, JSON-LD for `Organization`, `BlogPosting` and `BreadcrumbList`, one `<h1>`, and responsive `srcset` images.
- Editing a published article in the CMS triggered `POST /api/revalidate` on the website (HTTP 200 in the server log), and the new title appeared on the home page.
- `/sitemap.xml` lists the home page, blog, categories and every published article.

## Screenshots

Sample company name ("Sample Company"; the name was edited into screenshots 01 to 03), sample articles, and free Mixkit stock photos. Taken at 1440 px. The site language is Indonesian.

| File | Screen |
|---|---|
| `screenshots/01-home.png` | Home, first screen |
| `screenshots/02-home-full-page.png` | Home, full page (articles, services, about, contact) |
| `screenshots/03-article.png` | Article page |
| `screenshots/04-cms-articles.png` | CMS article list |
| `screenshots/05-cms-edit-article.png` | CMS article editor |

The source code is private.

## Demo

`demo/index.html` is a static rebuild of the public site and the CMS, written from scratch for this portfolio, with hash routes (`#/`, `#/blog`, `#/blog/<slug>`, `#/category/<slug>`, `#/admin`). It opens from a file or GitHub Pages with no server and no outside requests. Content is saved in localStorage; "Reset demo data" restores 9 sample articles. No login in the demo.

What works: home, blog with pagination, article, category; per-route title, meta description, canonical, Open Graph, Twitter card and JSON-LD (a "View SEO tags" button shows them); CMS article list, editor with required alt text, SEO tab with counters and Google preview, draft and publish, last 10 versions with restore, categories, company profile. Publishing updates the public site at once and logs "Site refreshed: /blog/<slug>", mirroring the real revalidate call.

Differences from the real site: no sitemap.xml or robots.txt, and og:image points to an example.com path.

Proof screenshots: `screenshots/demo-01-home.png` to `demo-06-home-mobile.png`.

## Test

1 Dec 2026, Playwright (Chromium) on the file URL at 1440×900: 46 checks passed, including save blocked without alt text, publish → live on home, title edit → public page updated, version restore, unpublish → 404 with noindex, HTML sanitizing, persistence, reset, and no sideways scroll at 390×844. Console errors: 0. Outside requests: 0. Also opened through a local static server at `/web-apps-internal-tools/`: 0 errors, CMS list shows 9 articles. CMS screens below 760 px wide not checked.

11 Dec 2026, after renaming the sample company: save blocked without alt text, publish shows on home and survives a reload, no sideways scroll at 390×844, 0 console errors, 0 outside requests. Demo screenshots retaken.
