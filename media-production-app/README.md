# Media production web app

An internal web app for a small content agency. The team writes a brief, generates images and short videos through AI models, adds captions, keeps everything in a shared library, plans one video per character per day on a content calendar, and posts to the clients' social accounts. I owned the product and ran the build with a team of Claude Code agents (front end, back end, QA, security, ops, release, product, docs).

## The business problem

The agency produced short-form videos by hand across several tools: an AI video site, a spreadsheet calendar, a chat group for approvals, and each platform's own upload page. Costs per render were invisible until the monthly bill, nobody could see which video belonged to which day or account, and the same character looked different from one video to the next.

## What was built

- **Studio**: pick Image or Video, choose a preset (UGC review, talking head, street interview, podcast, product shot and others), add a saved character, a dialogue and a logo, see the price and wait time before pressing Generate.
- **Characters**: fixed AI personas with a name, voice and reference photos, so the same face is reused in every video.
- **Dialogues**: saved scripts with language, word count and estimated length; picked per video.
- **Content Calendar**: one slot per character per day. Each slot carries the dialogue, preset, length, caption and hashtags, moves through Planned → Generating → Generated → Posted, and shows what is still missing.
- **Library, Distribution, Social Insight**: finished media, bulk posting rules across many accounts, and post performance.
- **Costs, Service status, Connectors, Team**: spend per user and per model, a health check of every external service, OAuth apps for Instagram, Facebook, Threads, TikTok, YouTube, X, LinkedIn and others, and four roles (Creator, Manager, Admin, Superadmin).
- An MCP server and a Telegram bot use the same back end, so the team can also work from an AI client or chat.

## Stack

- Node.js 22 with no web framework (`http.createServer`) and the built-in `node:sqlite`. Two runtime dependencies: the Anthropic SDK and the MCP SDK.
- UI: a single HTML file with no build step.
- ffmpeg with libass for burned-in captions.
- One Docker container on a VPS behind Cloudflare Tunnel and Caddy.
- Providers: Higgsfield and fal.ai for renders, Claude for the in-app assistant, Meta/TikTok/Threads APIs for posting.

## Key decisions and why

| Decision | Why |
|---|---|
| No framework, one UI file, SQLite | One person directs the work and many agents edit it. Fewer moving parts meant fewer broken builds and a deploy that is one container. |
| Every paid call goes through the server, with a daily spend cap per user | API keys never reach the browser, and a runaway loop cannot burn the balance. |
| Without keys, renders are simulated | Anyone can run the app and the full test suite locally at zero cost. |
| One agent per file, one end-to-end suite at a time, owner approval before commit, deploy or paid render | Parallel agents stopped overwriting each other, and nothing costly happened without a human yes. |
| Mock servers for every external provider in tests | End-to-end tests exercise real flows (render, post, OAuth) without spending money. |

## Numbers you can check

Counted from the repository at commit `439918f` (main, 1 Dec 2026):

- 449 commits between 14 Nov and 1 Dec 2026.
- UI file: 12,219 lines. Server: 65 modules, 18,918 lines.
- Tests: 127 Playwright end-to-end spec files and 90 unit test files.
- 21 menu modules in the UI.

## Screenshots

Taken on 1 Dec 2026 from a local copy running against mock providers, with sample data (three characters made from free Mixkit stock photos, five dialogues, 35 calendar slots). Brand names in the UI were replaced with "Media Studio" before capture.

| File | Screen |
|---|---|
| `screenshots/01-studio-home.png` | Start screen: image or video, with price and wait time |
| `screenshots/02-studio-video.png` | Preset gallery for a new video |
| `screenshots/03-calendar.png` | Content Calendar, month view with status counts |
| `screenshots/04-calendar-slot.png` | One slot: next step, schedule, video settings, caption |
| `screenshots/05-characters.png` | Saved characters |
| `screenshots/06-dialogues.png` | Saved dialogues |
| `screenshots/07-connectors.png` | OAuth apps per social platform |

The source code is private.

## Demo

`demo/index.html` is a static rebuild of the main flows, written from scratch for this portfolio. It opens from a file or GitHub Pages with no server and no outside requests. Data is saved in the browser's localStorage (`mpdemo.v1`); "Reset demo data" in the sidebar restores the sample set. Renders are simulated and labelled as such.

What works: Studio (image or video, 12 presets with filter and search, price and ETA from the choices, a simulated render that lands in Library and Costs), Characters and Dialogues (create, edit, delete), Calendar (December 2026, filter by character, edit a slot, generate, mark posted, add and delete slots, one slot per character per day), Library, Costs.

Proof screenshots: `screenshots/demo-01-studio-home.png` to `demo-06-costs-after-render.png`.

## Test

1 Dec 2026, Playwright (Chromium) on the file URL at 1440×900 and 1280×900: 14 scripted user flows passed, including a render from Studio, a slot from Planned to Posted, persistence after reload, corrupt-data fallback and reset. Console errors: 0. Outside requests: 0. Also opened through a local static server at `/web-apps-internal-tools/`: 0 errors, Calendar renders.
