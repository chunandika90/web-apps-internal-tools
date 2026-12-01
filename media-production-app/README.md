# Media production web app

An internal web app for a small content agency. The team writes a brief, generates images and short videos through AI models, adds captions, keeps everything in a shared library, plans one video per character per day on a content calendar, and posts to the clients' social accounts. I owned the product and ran the build with a team of Claude Code agents (front end, back end, QA, security, ops, release, product, docs).

## The business problem

The agency produced short-form videos by hand across several tools: an AI video site, a spreadsheet calendar, a chat group for approvals, and each platform's own upload page. Costs per render were invisible until the monthly bill, nobody could see which video belonged to which day or account, and the same character looked different from one video to the next.

## Outcomes

Owner's estimates as of December 2026. The app is still a prototype used by a small team; the numbers are not from system logs.

| | Before | With the app |
|---|---|---|
| Videos per week | not counted; each video edited by hand | 50–100 high-resolution videos, with prompts taken from the content plan built on Instagram research |
| Editing time per video | hours | 15–30 minutes |
| Cost per finished video | not tracked until the monthly bill | about USD 5–20, mostly AI render cost, shown before Generate |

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

## What I decided, what the agents did

The agents wrote the code, ran the tests and prepared each release. These were my calls. Dates are 2026 and times are Jakarta time; quotes are my own words, translated from Indonesian. Status comes from the request board the agents kept.

**22–23 Nov: hold the Create redesign, then ship it behind a backup.**
Decision: the redesign waits until the other module updates are in the app. Around 01:00 on 23 Nov I agreed to deploy it at once, "but back up first".
Why: the redesign changes the same single UI file those updates were changing.
Agents: tagged the production code and image as a rollback point (`backup-before-redesign-20261123`), finished the redesign and deployed it.
Result: live at 02:05 on 23 Nov, with the rollback point kept. The audit behind it (15 problems on the live screens) is in the UI redesign piece in this portfolio.

**22–24 Nov: a cost cap on the MCP, then lifting it on purpose.**
Decision: the MCP gets a cap of $20 per account per day, and anyone with MCP access may create characters, the same as in the app. On 23 Nov I lifted the cap and the daily limits for a test. On 24 Nov I kept them off: "I already asked for that."
Why: I was still testing the MCP and wanted no limits during the trial. Each step had a backup, so it could be undone.
Agents: backed up the server config before each change, wrote down the exact steps to restore the limits, and made the per-minute limit a setting instead of a hard-coded number.
Result: in production with the limits off since 23 Nov. The agents were told not to restore them or ask again.

**24 Nov: the app and the MCP must match.**
Decision: "from now on, what we build in the app must be the same as in the MCP."
Why: the team works from the web app and from an AI client. A feature that exists in one place only splits how people work.
Agents: brought the MCP tools up to the app (for example, editing a dialogue through the MCP works the same way as adding one). Every later request on the board names the app side and the MCP side together.
Result: live on 24 Nov.

**25 Nov: one request door and two release windows.**
Decision: every request goes through one door and is written as one line on a request board. Work runs in four fixed lanes (server and MCP, UI, knowledge hub, ops and content). Releases go out at 12:00 and 21:00, bug fixes for production at any time. Only the UI lane may change the UI file, with no refactors.
Why: parallel agents had been overwriting each other's work, and each request needed one place that shows whether it is waiting, in progress, ready or live.
Agents: set up the board, the lane rules, a release script and a check that shows which commit is live, and wrote the rules into each repo's instructions.
Result: live. A request I make counts as a yes to deploy, inside a window.

**25 Nov and 1 Dec: a fixed budget for trend research.**
Decision: the research module that collects public posts and suggests video ideas keeps a fixed budget: $3.50 a day for the AI model, $1 a day for scraping, $120 a month. When scraping credits get low, the agents tell me and I buy them. On 1 Dec I raised the scraping cap to $3 a day.
Why: scraping and model calls are paid per use, and the job runs every night.
Agents: kept the caps as server settings, moved scraping to a new vendor on my request (28 Nov), and changed the cap when I asked.
Result: live; I added the new vendor's token myself on 1 Dec.

**26 Nov: content rules change only when I ask.**
Decision: "the content policy file changes only if I ask for it and approve it." No agent may propose or make changes to it, locally or on the server.
Why: what the app may generate is my call as the business owner.
Agents: report anything that touches the rules as found, with no proposal. A pending caption check item in the policy work was cancelled.
Result: rule in force; the caption item is marked cancelled on the board.

**24–26 Nov: cutting work I did not ask for.**
Decision: a preset update across 16 calendar slots that I had not asked for was removed: "take it out, I didn't ask for that update." On 26 Nov I also dropped a separate access key for the content agents and parked a plan to move the server to another region.
Why: I review what ships. Work nobody requested adds review and release time and makes it harder to see what changed.
Agents: removed the preset change, switched the content agents back to the standard MCP access, and kept the server move material in one folder for later.
Result: done; the server move is parked, not deleted.

Cost: the agent work ran on a flat $200 a month Claude plan. AI renders are paid per render, and the app shows the price before Generate (for example, an image model added on 25 Nov at an estimated $0.084 per image).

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
