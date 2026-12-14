<div align="center">

# Susi Marketplace — Open Free-Wall Registry (`Apache-2.0`)

**One unified store for every Susi Buddy Wall — Free Starter & Community Walls (`$0`) alongside Official Paid Licensed Walls.**

[![Open Live Marketplace](https://img.shields.io/badge/Browse-Susi%20Marketplace%20(%240)-e4572e?style=for-the-badge)](https://susi.thevar.cc/marketplace)
[![Download Susi Buddy Free](https://img.shields.io/badge/App-Susi%20Buddy%20Free%20(6%20OS)-0f766e?style=for-the-badge)](https://github.com/intellibitz/susi-buddy)
[![Apache-2.0 Free Walls](https://img.shields.io/badge/Free%20Walls-Apache--2.0-2563eb?style=for-the-badge)](./LICENSE)

</div>

---

## How Susi Marketplace Works

Every user starts with **one single free app per OS** — [**Susi Buddy Free (`$0`)**](https://github.com/intellibitz/susi-buddy) across **Windows, Linux, macOS, Android, iOS, and Web** — and discovers all additional capabilities inside **Settings → Marketplace** (or at **[susi.thevar.cc/marketplace](https://susi.thevar.cc/marketplace)**):

| Tier | Licence & Pricing | How It Runs | Discovery & Installation |
| :--- | :--- | :--- | :--- |
| **Free Starter & Community Walls** *(Mirrored Here)* | **`$0` · Apache-2.0** | Pure declarative `susi.user-dsl/v1` (`allow_code_execution: false`, `<= 16 KB`, 5-layer zero-trust scanned) running locally on your device | **Zero sign-in required** — 1-click **Install Free** in `Settings → Marketplace`, `susi.thevar.cc/marketplace`, or `susi vault market install <wall-id>` |
| **Official Paid Licensed Walls** *(Private Commercial IP)* | **Paid · Signed Commercial Licence** | `Buddy+`, `Buddy-Work`, `Buddy-Finance`, `Buddy-Personal-Finance`, `Buddy-ERP`, `Buddy-Logistics`, `Buddy-Security`, `Buddy-Ops`, `Buddy-Engineering`, `Buddy-GST` | Unlocked inside **Settings → Marketplace** via Google Play Billing, Razorpay India (UPI/GST), or Dodo Payments (Global) once promoted from QA Testing → Live |

> **Security Guarantee:** Every public Wall in this registry is pure declarative DSL with `allow_code_execution: false` and empty `child_walls`. Community walls can never execute shell commands, touch local files, call external webhooks, or expose creator emails (`@handle` attribution only).

---

## Live Free Walls Directory (`$0 · Apache-2.0`)

<!-- BEGIN_LIVE_DIRECTORY -->
| Wall | Category | Publisher | Tier | 1-Click Install |
| :--- | :--- | :--- | :--- | :--- |
| **[Local Ollama Developer PR Checklist](walls/developer-byok/starter-local-ollama-pr-checklist.json)**<br><sub>Advisory-only (allow_code_execution: false) pull-request review rubric for local Ollama or BYOK models.</sub> | `developer-byok` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-local-ollama-pr-checklist) |
| **[Household Bill & Renewal Radar](walls/finance-starter/starter-household-bill-renewal-radar.json)**<br><sub>Tracks recurring utilities, subscriptions, and insurance renewals so nothing auto-renews by surprise.</sub> | `finance-starter` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-household-bill-renewal-radar) |
| **[Personal Monthly Expense Cap](walls/finance-starter/starter-personal-monthly-expense-cap.json)**<br><sub>Tracks everyday household spending against your monthly budget and flags overspend early.</sub> | `finance-starter` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-personal-monthly-expense-cap) |
| **[Small Shop Evening Cash & Stock Tally Starter](walls/local-business/starter-small-shop-evening-tally.json)**<br><sub>Simple end-of-day drawer reconciliation checking cash, UPI receipts, and opening float.</sub> | `local-business` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-small-shop-evening-tally) |
| **[Daily Focus & Habit Coach](walls/personal/starter-daily-focus-habit-coach.json)**<br><sub>Plans realistic daily deep-work blocks and scores daily completion without overwhelm.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-daily-focus-habit-coach) |
| **[Fitness & Hydration Streak Ledger](walls/personal/starter-fitness-hydration-streak.json)**<br><sub>Tracks weekly workout consistency, daily steps, and hydration habits purely on your device.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-fitness-hydration-streak) |
| **[Home Pantry & Grocery Budget](walls/personal/starter-home-pantry-grocery-budget.json)**<br><sub>Builds zero-waste weekly grocery lists and checks basket totals against your weekly food budget.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-home-pantry-grocery-budget) |
| **[Trip Packing & Travel Budget Check](walls/personal/starter-trip-packing-travel-budget.json)**<br><sub>Verifies flights, lodging, daily spend buffer, and essential packing readiness before departure.</sub> | `personal` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-trip-packing-travel-budget) |
| **[Freelance Time & Follow-Up Tracker](walls/productivity/starter-freelance-time-followup.json)**<br><sub>Tracks billable hours, effective hourly rate, and polite client follow-ups for solo freelancers.</sub> | `productivity` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-freelance-time-followup) |
| **[Meeting Action-Item & Decision Log](walls/productivity/starter-meeting-action-item-log.json)**<br><sub>Turns messy meeting notes into crisp decisions, single owners, due dates, and follow-up checks.</sub> | `productivity` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-meeting-action-item-log) |
| **[Exam & Study Sprint Planner](walls/study/starter-exam-study-sprint-planner.json)**<br><sub>Organizes syllabus chapters, active recall sessions, and mock-test readiness before exam day.</sub> | `study` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-exam-study-sprint-planner) |
| **[Reading & Book Notes Synthesizer](walls/study/starter-reading-book-notes.json)**<br><sub>Captures key takeaways, actionable mental models, and reading progress across books and articles.</sub> | `study` | `@intellibitz` | **Official Free** (`$0`) | [Open in Susi Marketplace](https://susi.thevar.cc/marketplace?wall=starter-reading-book-notes) |
<!-- END_LIVE_DIRECTORY -->

---

## Publish Your Own Free Wall in 3 Steps

1. **Create & Test Locally (`$0`):** Open **Susi Buddy** (or **[susi.thevar.cc/marketplace](https://susi.thevar.cc/marketplace)**) → **Settings → Marketplace → Your Custom Bricks & Walls**, synthesize or import your `susi.user-dsl/v1` Wall, and click **Run DSL Check (`$0` Local)**.
2. **Submit In-App:** Sign in to your free Susi Account, click **Publish Free to Marketplace**, claim your unique non-PII `@handle`, and accept `Apache-2.0`.
3. **5-Layer Scan & Live Listing:** Clean walls pass automated security checks immediately and enter the **IntelliBitz Marketplace Review** queue. Once approved **Live**, every Susi Buddy user across all 6 OSes can install your Wall in 1 click, and it mirrors automatically into this public directory.

See [PUBLISHING.md](./PUBLISHING.md) and [SECURITY.md](./SECURITY.md) for the full specification and zero-trust rules.

---

## Install Any Free Wall from the CLI (Zero Sign-In)

```sh
susi vault market offers
susi vault market install starter-daily-focus-habit-coach
```

## Related Repositories
- **[intellibitz/susi-buddy](https://github.com/intellibitz/susi-buddy)** — Flagship Susi Buddy Free (`$0`) showcase, signed 6-OS releases, Scoop & WinGet manifests
- **[intellibitz/susi-tools](https://github.com/intellibitz/susi-tools)** — Apache-2.0 autonomous engineering & gating tools
