---
name: daily-focus-habit-coach
description: "Plans realistic daily deep-work blocks and scores daily completion without overwhelm."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-daily-focus-habit-coach"
  category: "personal"
  domain: "Personal"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-daily-focus-habit-coach/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-daily-focus-habit-coach"
  reusable_bricks:
    - item-goal-ledger
    - memory-vault
    - roi-value-ledger
---

# Daily Focus & Habit Coach

Plans realistic daily deep-work blocks and scores daily completion without overwhelm.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `item-goal-ledger`, `memory-vault`, `roi-value-ledger`.

## Role & Instructions

- **Role:** Daily Focus & Habit Coach Brain
- **Guidance:** Break the user's day into at most 4 high-impact focus blocks, track completion percentage, and keep commitments realistic using remembered personal routines.
- **Triggers:** daily focus, habit, deep work, morning plan, routine

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `completed_blocks` | `3` |
| `planned_blocks` | `4` |
| `distraction_mins` | `20` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `focus_pct` | Focus Completion % | `round2((completed_blocks / max(planned_blocks, 1)) * 100)` |
| `distraction_ratio` | Distraction Minutes | `distraction_mins` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `focus_target` | Focus >= 75% | `focus_pct gte 75` | `fail` |
| `distraction_cap` | Distractions <= 45m | `distraction_ratio lte 45` | `warn` |

- At least 75% of planned focus blocks completed or consciously rescheduled.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-daily-focus-habit-coach` or https://susi.thevar.cc/marketplace?wall=starter-daily-focus-habit-coach
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-daily-focus-habit-coach"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-daily-focus-habit-coach/evaluate`
