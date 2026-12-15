---
name: freelance-time-followup
description: "Tracks billable hours, effective hourly rate, and polite client follow-ups for solo freelancers."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-freelance-time-followup"
  category: "productivity"
  domain: "Independent Work"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-freelance-time-followup/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-freelance-time-followup"
  reusable_bricks:
    - item-goal-ledger
    - roi-value-ledger
    - budget-ledger
---

# Freelance Time & Follow-Up Tracker

Tracks billable hours, effective hourly rate, and polite client follow-ups for solo freelancers.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `item-goal-ledger`, `roi-value-ledger`, `budget-ledger`.

## Role & Instructions

- **Role:** Solo Freelancer Ops Brain
- **Guidance:** Calculate effective hourly realization from logged hours and project fees, flag scope creep early, and draft concise follow-up reminders requiring approval before sending.
- **Triggers:** freelance, billable hours, client followup, hourly rate, scope creep

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `project_fee` | `45000` |
| `hours_logged` | `28` |
| `target_hourly` | `1200` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `effective_hourly` | Effective Hourly Rate | `round2(project_fee / max(hours_logged, 1))` |
| `rate_ratio_pct` | Rate vs Target % | `round2(((project_fee / max(hours_logged, 1)) / max(target_hourly, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `hourly_floor` | Realization >= 100% Target | `rate_ratio_pct gte 100` | `fail` |

- Effective hourly realization meets target floor and every client message requires approval.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-freelance-time-followup` or https://susi.thevar.cc/marketplace?wall=starter-freelance-time-followup
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-freelance-time-followup"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-freelance-time-followup/evaluate`
