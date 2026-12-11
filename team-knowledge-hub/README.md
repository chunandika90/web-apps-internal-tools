# Team knowledge hub

A separate web app where freelancers and members outside the core team share references, read the team's guides, send content orders, and give feedback. Everything they send goes through a review queue before the production team or its AI agents use it.

## The business problem

Knowledge lived in chat threads: good hooks, caption patterns, reference accounts, rules about what not to post. New members asked the same questions, references got lost, and orders came in as loose messages with no status. The core team also did not want outside members inside the production app, which holds API keys and client accounts.

## What was built

- **Home with a knowledge map**: every approved item is a node, linked by module (trends, scripts, captions, risks and limits, design and others), so members see how much the team knows and where it is thin.
- **Knowledge and Library**: guides from the core team and references from members, searchable by module.
- **Send a reference**: members submit links, files or ideas; each lands in the review queue.
- **Review**: core members approve or reject submissions; approved items publish to the Library or Knowledge.
- **Orders**: content or product orders with a status the member can follow.
- **Assistant**: an embedded Claude chat that answers from the hub's knowledge, takes orders, and logs feedback under the member's name. It has a daily spend cap and a per-member message limit set by the owner.
- **Manage knowledge, Reports, Feedback, Admin** for the owner.
- Three roles: owner, core team, member.

## Stack

- Node.js 22, no framework, SQLite through `node:sqlite`. One runtime dependency (the Anthropic SDK).
- Plain HTML, CSS and JavaScript UI.
- Its own container on the same VPS as the production app, sharing only the reverse proxy and backups. No code, data or keys from the production app.
- Assistant provider is switchable between the Claude API and a local Ollama model, set in the environment.

## Key decisions and why

| Decision | Why |
|---|---|
| A separate app instead of extra roles in the production app | Outside members never get near client accounts or render keys. |
| Every submission is reviewed before agents can use it | Bad or risky references do not leak into generated content. |
| Written API contract (`API.md`) between UI and server | Front-end and back-end agents worked in parallel without guessing. |
| Spend cap and per-member limit on the assistant; a timed-out call is counted at its worst-case cost | Cost stays predictable even when the provider is slow. |
| Demo data and a mock Claude API built in (`npm run dev`) | Anyone can run it locally with no key and no cost. |
| Sign-in limits per client address, with a documented rule for when to trust the proxy header | Password guessing is slowed, and a misconfigured proxy cannot let one attacker lock everyone out. |

## Numbers you can check

- API test suite (`npm run test:api`) run on 1 Dec 2026 in a local copy: 347 tests, 347 passed, 0 failed, about 30 seconds.
- 22 Playwright end-to-end test files.
- Server: about 4,500 lines; UI: about 5,400 lines (JS and CSS).
- Built between 21 and 24 Nov 2026 (21 commits in the original repository).

## Screenshots

Taken on 1 Dec 2026 from a local copy with the hub's own demo data (fictional demo accounts) and its mock assistant. Brand names were replaced with "Team Hub" and "Media Studio" before capture. One agent name was replaced in the images afterwards. The UI is in Indonesian, the team's working language.

| File | Screen |
|---|---|
| `screenshots/01-home-knowledge-map.png` | Home: knowledge map, counts, recent activity, quick submit |
| `screenshots/02-knowledge.png` | Guides from the core team |
| `screenshots/03-library.png` | References from the team and members |
| `screenshots/04-review-queue.png` | Review queue for submissions |
| `screenshots/05-assistant.png` | Embedded assistant with daily message limit |
| `screenshots/06-manage-knowledge.png` | Owner view to write and tidy all items |

The source code is private.

## Demo

`demo/index.html` is a static rebuild of the main flows in English, written from scratch for this portfolio. It opens from a file or GitHub Pages with no server and no outside requests. Data is saved in localStorage (`hubdemo.v1`); "Reset demo data" restores the sample set of 10 modules and 80 items. Switch roles (Member, Core team, Owner) in the sidebar.

What works: knowledge map (SVG force layout, hover and click), Knowledge and Library with filter and search, feedback on items, Send a reference → Review → Approve (new node on the map) or Reject with a reason, Orders with status changes, an offline assistant that answers from the hub's items and creates orders from "order: ..." (no AI model; labelled in the UI), item and module management for the Owner.

Proof screenshots: `screenshots/demo-01-home-knowledge-map.png` to `demo-06-owner-manage.png`.

## Test

1 Dec 2026, Playwright (Chromium) on the file URL at 1440×900: 37 checks across the member, core team and owner flows passed, plus persistence after reload, corrupt-data fallback, reset, and no horizontal overflow at 1280. Console errors: 0. Outside requests: 0. Also opened through a local static server at `/web-apps-internal-tools/`: 0 errors, map drew 90 nodes. Phone width not tested.
