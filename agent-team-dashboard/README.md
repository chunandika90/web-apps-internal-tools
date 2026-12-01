# AI agent team dashboard

A one-page dashboard that shows what a team of Claude Code agents is doing: the task board, which agent is running and what it did last, how much time and money each agent used, and why QA was slow.

## The business problem

Two products were being built by role agents (front end, back end, QA, ops, security, release, product, docs, and a content team) running in parallel. As the owner I could not see which agent was stuck, which tasks waited on my approval, or where the hours and API spend went. Reading session transcripts by hand took longer than the work itself.

## What was built

- **Task board**: open tasks by column (Backlog, Running, QA, Waiting for owner), with the team, the agents involved, and a "needs owner yes" flag.
- **Active work per team**: each agent's status (running, done, stopped), current task, last action, and its last 12 actions on click.
- **Actions per agent**: every tool call since the start, split by kind (read, edit, test, shell, git, browser, web).
- **Last 40 actions** on a timeline, with the action text on hover.
- **Why QA was slow**: minutes spent waiting for the lead, stuck requests, and repeated test commands.
- **Hours by model, hours vs cost, cost per hour, and a summary card per agent.**

The data is built by Python scripts that read the Claude Code session transcripts on the Mac (including subagents), then embedded in the page. The page itself is static HTML with D3.

## Stack

HTML, CSS and D3 v7. Python 3 for the data scripts.

## Key decisions and why

| Decision | Why |
|---|---|
| Read the transcripts directly instead of asking agents to report | Agents report what they think they did; the transcript shows what they did. |
| Charts instead of tables, one sentence summary at the top | The owner reads it in under a minute on a laptop. |
| Show figures that could not be reproduced as such | One earlier QA figure (75 of 173 test commands repeated) recounted as 36 of 162; the page says so instead of hiding it. |
| Static file with embedded data | Opens anywhere, no server, safe to share as a snapshot. |

What changed because of it: the QA agents got a rule to run the same test command at most twice per round, and a test-duration logger was added to six developer and QA agents.

## Numbers you can check

From the embedded data (snapshot 22 Nov 2026, 00:21 WIB, covering 20–21 Nov):

- 27.6 active agent hours, 111 tasks, about 1,008 million tokens, about $489 at API list prices.
- Busiest agent 7.4 hours; most expensive $33 per active hour.
- 203 minutes of QA spent waiting for the lead.

## Demo and screenshots

- `demo/index.html` opens from a file or GitHub Pages with no server and no internet. D3 v7.9.2 is bundled next to it (`d3.min.js`, ISC license in `d3-LICENSE.txt`); fonts fall back to the system font. Product, agent and character names were replaced with generic ones ("Media Studio", "Team Hub", "app-frontend", "Character A/B/C"), local paths were removed, and one empty chart section was hidden. All numbers are unchanged.
- Things to click: an agent row under "Proses aktif per tim" opens its last 12 actions; dots under "40 aksi terakhir" show the action on hover; "Selesai" opens finished tasks.
- `screenshots/01-overview-task-board.png`, `02-actions-per-agent.png`, `03-hours-and-cost.png`, taken from the demo file at 1440 px. `demo-test-agent-actions.png` and `demo-test-tooltip.png` are from the user test below.

## Test

1 Dec 2026, Playwright (Chromium, 1440×900) on the file URL with every non-file request blocked: page rendered 6 charts, the "Selesai" panel opened, the first agent row expanded to its action list, a timeline dot showed its tooltip. Console errors: 0. Outside requests: 0.

The page text is in Indonesian, the team's working language.
