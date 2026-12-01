# Web apps and internal tools

Four web apps and internal tools built 14 Nov – 1 Dec 2026, each with a static demo that runs in the browser with sample data. I acted as product owner and directed a team of Claude Code role agents (front end, back end, QA, security, ops, release, product, docs). The real apps' source is private; the demos were written from scratch for this portfolio. Product, client and people names are replaced.

Live page: https://chunandika90.github.io/web-apps-internal-tools/ (open `index.html` locally for the same page).

| # | Work | Demo | What it shows |
|---|---|---|---|
| 01 | [Media production app](media-production-app/) | [demo](media-production-app/demo/index.html) | AI image and video generation from presets, a content calendar with one video per character per day, library, cost per render. 449 commits, 127 end-to-end test files. |
| 02 | [Team knowledge hub](team-knowledge-hub/) | [demo](team-knowledge-hub/demo/index.html) | Guides, a reviewed reference library, content orders and an assistant for freelancers. 347 API tests passing. |
| 03 | [AI agent team dashboard](agent-team-dashboard/) | [demo](agent-team-dashboard/demo/index.html) | Task board, agent activity, hours and API cost read from Claude Code transcripts. 27.6 agent hours, 111 tasks in the snapshot. |
| 04 | [Agency website with its own CMS](agency-website-cms/) | [demo](agency-website-cms/demo/index.html) | Company profile and blog with drafts, versions, SEO tab, required alt text and instant refresh on publish. |

Each folder has a case study (`README.md`: problem, what was built, stack, decisions, numbers with sources), screenshots of the real app, and proof screenshots of the demo (`screenshots/demo-*.png`).

## How the demos work

- Plain HTML, CSS and JavaScript. No build step, no server, no outside requests. The dashboard bundles D3 v7.9.2 (`agent-team-dashboard/demo/d3.min.js`, ISC license).
- Data is saved in your browser's localStorage. Each demo has a "Reset demo data" control.
- Renders and the hub assistant are simulated in the demos and say so on screen.

## Testing

Tested 1 Dec 2026 with Playwright (Chromium) as a user: each demo's main flows clicked through on the file URL, then every page opened through a local static server at `/web-apps-internal-tools/`. Console errors: 0. Outside requests: 0. Broken links from `index.html`: 0. Per-demo results are in each case study under "Test". The live GitHub Pages site was checked on 1 Dec 2026: every page and link returned 200.
