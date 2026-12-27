<div align="center">

# Susi Marketplace — Open Plugin & Skill Registry (`Apache-2.0`)

**One unified store for every Susi Buddy Plugin & Add-on — Free Starter & Community Plugins (`$0`) usable natively across Susi Buddy (6 OSes) AND every major AI coding & agent ecosystem (MCP, Agent Skills `SKILL.md`, OpenAPI 3.1, and Google A2A).**

[![Open Live Marketplace](https://img.shields.io/badge/Browse-Susi%20Marketplace%20(%240)-e4572e?style=for-the-badge)](https://susi.thevar.cc/marketplace)
[![Download Susi Buddy Free](https://img.shields.io/badge/App-Susi%20Buddy%20Free%20(6%20OS)-0f766e?style=for-the-badge)](https://github.com/intellibitz/susi-buddy)
[![Apache-2.0 Free Plugins](https://img.shields.io/badge/Free%20Plugins-Apache--2.0-2563eb?style=for-the-badge)](./LICENSE)
[![M8ven Verified](https://m8ven.ai/badge/mcp/intellibitz-susi-marketplace-zqeeev?v=9c15387b08baabfbb6c4e677c449f997&variant=verified)](https://m8ven.ai/mcp/intellibitz-susi-marketplace-zqeeev?s=readme)

</div>

> **Free Open Registry, Private Commercial Runtime:**
> - Everything in this repository — the `susi.user-dsl/v1` schema, all 12 starter recipes, generated `SKILL.md` / MCP / A2A manifests, and the **`susi-recipe-kit`** CLI — is **`$0` Apache-2.0**.
> - The **Susi Buddy** native runtime and commercial paid Add-ons (`Buddy+`, `Buddy-Work`, and domain Add-ons — held privately in QA testing) are **proprietary commercial software** maintained by **Saradha Automobiles (division IntelliBitz)** and never live in public repositories.
> - **Official Mirror Notice:** If you are viewing this repository on **GitLab** (`gitlab.com/intellibitz/susi-marketplace`), GitLab is an official commit mirror. Use **[susi.thevar.cc/marketplace](https://susi.thevar.cc/marketplace)**, **GitHub**, or `https://licence.thevar.cc/v1/market/mcp` for live installs and community submissions.

---

## Susi Recipe Kit CLI (`susi-recipe-kit` · Apache-2.0 · Zero Dependencies)

Author, validate, lint, and export declarative Susi Automation Recipes (`susi.user-dsl/v1`, `allow_code_execution: false`) locally with Node.js 18+ and zero third-party dependencies:

```sh
# 1. Scaffold a new Apache-2.0 starter recipe
node bin/susi-recipe-kit.mjs init my-weekly-savings-check --title "Weekly Savings Check" --category finance-starter

# 2. Run the 5-layer zero-trust validator (single file or entire catalog)
node bin/susi-recipe-kit.mjs validate walls/personal/starter-daily-focus-habit-coach.json
node bin/susi-recipe-kit.mjs validate

# 3. Lint & dry-run formulas/rules deterministically against sample_inputs
node bin/susi-recipe-kit.mjs lint walls/personal/starter-daily-focus-habit-coach.json

# 4. Export as an Agent Skills SKILL.md or MCP tool/server definition
node bin/susi-recipe-kit.mjs export-skill walls/personal/starter-daily-focus-habit-coach.json
node bin/susi-recipe-kit.mjs export-mcp walls/personal/starter-daily-focus-habit-coach.json
```

Run `npm test` (or `node scripts/validate-marketplace.mjs --self-test && node --test tests/recipe-kit.test.mjs`) to verify the full 5-layer validator and CLI test suite locally.

---

## Use Susi Marketplace in Any AI Host (1-Line Setup)

Every live Apache-2.0 free plugin in this registry is published simultaneously as a **declarative Automation Recipe (`susi.user-dsl/v1`)**, **Agent Skills (`skills/<slug>/SKILL.md`)**, **zero-auth read-only MCP `2025-11-25`**, **OpenAPI 3.1**, and **Google A2A**:

| AI Host / Standard | 1-Line Install / Connect | Registry Manifest / Endpoint |
| :--- | :--- | :--- |
| **Claude Code** | `/plugin marketplace add intellibitz/susi-marketplace` *(or `claude mcp add --transport http susi-marketplace https://licence.thevar.cc/v1/market/mcp`)* | [`.claude-plugin/marketplace.json`](./.claude-plugin/marketplace.json) · [`.claude-plugin/plugin.json`](./.claude-plugin/plugin.json) |
| **Cursor** | Add `intellibitz/susi-marketplace` plugin marketplace or remote MCP URL `https://licence.thevar.cc/v1/market/mcp` in `~/.cursor/mcp.json` *(or `susi buddy mcp register cursor`)* | [`.cursor-plugin/marketplace.json`](./.cursor-plugin/marketplace.json) · [`.mcp.json`](./.mcp.json) |
| **Codex** | `codex mcp add susi-marketplace --url https://licence.thevar.cc/v1/market/mcp` *(or `susi buddy mcp register codex`)* | [`skills/`](./skills) · [`.mcp.json`](./.mcp.json) |
| **Antigravity** | `susi buddy mcp register antigravity` *(or add `https://licence.thevar.cc/v1/market/mcp` in `~/.gemini/antigravity/mcp_config.json`)* | [`skills/`](./skills) · [`.mcp.json`](./.mcp.json) |
| **Gemini CLI** | `gemini extensions install https://github.com/intellibitz/susi-marketplace` *(or `gemini mcp add --transport http susi-marketplace https://licence.thevar.cc/v1/market/mcp`)* | [`gemini-extension.json`](./gemini-extension.json) |
| **VS Code** | `code --add-mcp '{"name":"susi-marketplace","type":"http","url":"https://licence.thevar.cc/v1/market/mcp"}'` *(or `susi buddy mcp register vscode`)* | [`.mcp.json`](./.mcp.json) · [`server.json`](./server.json) |
| **Windsurf** | `susi buddy mcp register windsurf` *(or add `https://licence.thevar.cc/v1/market/mcp` to `~/.codeium/windsurf/mcp_config.json`)* | [`.mcp.json`](./.mcp.json) |
| **ChatGPT / OpenAPI 3.1** | Import OpenAPI action schema directly from `https://licence.thevar.cc/v1/openapi.json` *(or `https://susi.thevar.cc/.well-known/ai-plugin.json`)* | [`https://licence.thevar.cc/v1/openapi.json`](https://licence.thevar.cc/v1/openapi.json) |
| **Google A2A** | Discover Agent Card at `https://susi.thevar.cc/.well-known/agent-card.json` and call JSON-RPC `message/send` at `https://licence.thevar.cc/v1/market/a2a` | [`agent-card.json`](./agent-card.json) |
| **Official MCP Registry** | Reference `cc.thevar.susi/marketplace` (`https://licence.thevar.cc/v1/market/mcp` public read-only · `https://licence.thevar.cc/v1/mcp` OAuth 2.1) | [`server.json`](./server.json) |

---

## How Susi Marketplace Works

Every user starts with **one single free app per OS** — [**Susi Buddy Free (`$0`)**](https://github.com/intellibitz/susi-buddy) across **Windows, Linux, macOS, Android, iOS, and Web** — and discovers all additional capabilities inside **Settings → Marketplace** (or at **[susi.thevar.cc/marketplace](https://susi.thevar.cc/marketplace)**):

| Tier | Licence & Pricing | How It Runs | Discovery & Installation |
| :--- | :--- | :--- | :--- |
| **Free Starter & Community Plugins** *(Mirrored Here)* | **`$0` · Apache-2.0** | Pure declarative `susi.user-dsl/v1` (`allow_code_execution: false`, `<= 16 KB`, 5-layer zero-trust scanned) running locally on your device or exported as `SKILL.md` / MCP / A2A | **Zero sign-in required** — 1-click **Install Free** in `Settings → Marketplace`, `susi.thevar.cc/marketplace`, `susi vault market install <plugin-id>`, or any MCP/A2A/Skills host |
| **Official Paid Licensed Add-ons** *(Private Commercial IP)* | **Paid · Signed Commercial Licence** | `Buddy+`, `Buddy-Work`, `Buddy-Finance`, `Buddy-Personal-Finance`, `Buddy-ERP`, `Buddy-Logistics`, `Buddy-Security`, `Buddy-Ops`, `Buddy-Engineering`, `Buddy-GST` | Unlocked inside **Settings → Marketplace** via Google Play Billing, Razorpay India (UPI/GST), or Dodo Payments (Global) once promoted from QA Testing → Live |

> **Security Guarantee:** Every public Plugin and generated `SKILL.md` in this registry is a pure declarative recipe (`susi.user-dsl/v1`) with `allow_code_execution: false` and empty `child_walls`. Community listings can never embed inline secrets, auto-downloaders (`npx`/`uvx`), shell wrappers, local paths, tracking beacons, or creator emails (`@handle` attribution only).

---

## Live Free Plugins Directory (`$0 · Apache-2.0`)

<!-- BEGIN_LIVE_DIRECTORY -->
| Plugin / Skill | Category | Publisher | Tier | Install / Skill |
| :--- | :--- | :--- | :--- | :--- |
| **[Local Ollama Developer PR Checklist](walls/developer-byok/starter-local-ollama-pr-checklist.json)**<br><sub>Advisory-only pull-request review rubric for local Ollama or your own AI keys.</sub> | `developer-byok` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-local-ollama-pr-checklist) · [SKILL.md](skills/local-ollama-pr-checklist/SKILL.md) |
| **[Household Bill & Renewal Radar](walls/finance-starter/starter-household-bill-renewal-radar.json)**<br><sub>Tracks recurring utilities, subscriptions, and insurance renewals so nothing auto-renews by surprise.</sub> | `finance-starter` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-household-bill-renewal-radar) · [SKILL.md](skills/household-bill-renewal-radar/SKILL.md) |
| **[Personal Monthly Expense Cap](walls/finance-starter/starter-personal-monthly-expense-cap.json)**<br><sub>Tracks everyday household spending against your monthly budget and flags overspend early.</sub> | `finance-starter` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-personal-monthly-expense-cap) · [SKILL.md](skills/personal-monthly-expense-cap/SKILL.md) |
| **[Small Shop Evening Cash & Stock Tally Starter](walls/local-business/starter-small-shop-evening-tally.json)**<br><sub>Simple end-of-day drawer reconciliation checking cash, UPI receipts, and opening float.</sub> | `local-business` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-small-shop-evening-tally) · [SKILL.md](skills/small-shop-evening-tally/SKILL.md) |
| **[Daily Focus & Habit Coach](walls/personal/starter-daily-focus-habit-coach.json)**<br><sub>Plans realistic daily deep-work blocks and scores daily completion without overwhelm.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-daily-focus-habit-coach) · [SKILL.md](skills/daily-focus-habit-coach/SKILL.md) |
| **[Fitness & Hydration Streak Ledger](walls/personal/starter-fitness-hydration-streak.json)**<br><sub>Tracks weekly workout consistency, daily steps, and hydration habits purely on your device.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-fitness-hydration-streak) · [SKILL.md](skills/fitness-hydration-streak/SKILL.md) |
| **[Home Pantry & Grocery Budget](walls/personal/starter-home-pantry-grocery-budget.json)**<br><sub>Builds zero-waste weekly grocery lists and checks basket totals against your weekly food budget.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-home-pantry-grocery-budget) · [SKILL.md](skills/home-pantry-grocery-budget/SKILL.md) |
| **[Trip Packing & Travel Budget Check](walls/personal/starter-trip-packing-travel-budget.json)**<br><sub>Verifies flights, lodging, daily spend buffer, and essential packing readiness before departure.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-trip-packing-travel-budget) · [SKILL.md](skills/trip-packing-travel-budget/SKILL.md) |
| **[Freelance Time & Follow-Up Tracker](walls/productivity/starter-freelance-time-followup.json)**<br><sub>Tracks billable hours, effective hourly rate, and polite client follow-ups for solo freelancers.</sub> | `productivity` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-freelance-time-followup) · [SKILL.md](skills/freelance-time-followup/SKILL.md) |
| **[Meeting Action-Item & Decision Log](walls/productivity/starter-meeting-action-item-log.json)**<br><sub>Turns messy meeting notes into crisp decisions, single owners, due dates, and follow-up checks.</sub> | `productivity` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-meeting-action-item-log) · [SKILL.md](skills/meeting-action-item-log/SKILL.md) |
| **[Exam & Study Sprint Planner](walls/study/starter-exam-study-sprint-planner.json)**<br><sub>Organizes syllabus chapters, active recall sessions, and mock-test readiness before exam day.</sub> | `study` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-exam-study-sprint-planner) · [SKILL.md](skills/exam-study-sprint-planner/SKILL.md) |
| **[Reading & Book Notes Synthesizer](walls/study/starter-reading-book-notes.json)**<br><sub>Captures key takeaways, actionable mental models, and reading progress across books and articles.</sub> | `study` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-reading-book-notes) · [SKILL.md](skills/reading-book-notes/SKILL.md) |
<!-- END_LIVE_DIRECTORY -->

---

## Publish Your Own World-Interoperable Free Plugin in 3 Steps

1. **Create & Test Locally (`$0`):** Open **Susi Buddy** (or **[susi.thevar.cc/marketplace](https://susi.thevar.cc/marketplace)**) → **Settings → Marketplace → Your Custom Skills & Recipes**, author or import your Automation Recipe (`susi.user-dsl/v1`) or world `SKILL.md` / MCP / OpenAPI / A2A plugin, and click **Run Recipe (`$0` Local)**.
2. **Submit In-App:** Sign in to your free Susi Account, click **Publish Free to Marketplace**, claim your unique non-PII `@handle`, and accept `Apache-2.0`.
3. **5-Layer Scan, Firewall & Multi-Ecosystem Mirror:** Clean plugins pass automated security checks immediately and enter the **IntelliBitz Marketplace Review** queue. Once approved **Live**, every Susi Buddy user across all 6 OSes can install your Plugin in 1 click, and it automatically publishes here as `walls/<cat>/<id>.json`, `skills/<slug>/SKILL.md`, Claude/Cursor/Gemini plugin manifests, MCP `server.json`, and A2A `agent-card.json`.

See [PUBLISHING.md](./PUBLISHING.md) and [SECURITY.md](./SECURITY.md) for the full specification, `world_interop` metadata rules, and zero-trust checks.

---

## Install or Import Any Plugin from the CLI (Zero Sign-In)

```sh
susi vault market offers
susi vault market install starter-daily-focus-habit-coach
susi vault market export starter-daily-focus-habit-coach --format skill_md
```

## Related Repositories
- **[intellibitz/susi-buddy](https://github.com/intellibitz/susi-buddy)** — Flagship Susi Buddy Free (`$0`) showcase, signed 6-OS releases, Scoop & WinGet manifests
- **[intellibitz/susi-tools](https://github.com/intellibitz/susi-tools)** — Apache-2.0 autonomous engineering & gating tools
