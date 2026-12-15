---
name: personal-monthly-expense-cap
description: "Tracks everyday household spending against your monthly budget and flags overspend early."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-personal-monthly-expense-cap"
  category: "finance-starter"
  domain: "Personal Finance"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-personal-monthly-expense-cap/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-personal-monthly-expense-cap"
  reusable_bricks:
    - budget-ledger
    - memory-vault
    - gate-matrix
---

# Personal Monthly Expense Cap

Tracks everyday household spending against your monthly budget and flags overspend early.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `budget-ledger`, `memory-vault`, `gate-matrix`.

## Role & Instructions

- **Role:** Personal Budget Guardian Brain
- **Guidance:** Summarize household spending strictly from user-entered amounts, calculate remaining safe daily budget, and warn before discretionary spend breaches the monthly cap.
- **Triggers:** monthly budget, expense cap, spending limit, household budget

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `spent_total` | `18500` |
| `monthly_cap` | `25000` |
| `days_left` | `10` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `cap_used_pct` | Budget Used % | `round2((spent_total / max(monthly_cap, 1)) * 100)` |
| `safe_daily_left` | Safe Daily Allowance | `round2(max(monthly_cap - spent_total, 0) / max(days_left, 1))` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `within_cap` | Budget Used <= 100% | `cap_used_pct lte 100` | `fail` |
| `early_warning` | Budget Used <= 85% | `cap_used_pct lte 85` | `warn` |

- Total monthly spending stays at or below 100% of the user's cap.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-personal-monthly-expense-cap` or https://susi.thevar.cc/marketplace?wall=starter-personal-monthly-expense-cap
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-personal-monthly-expense-cap"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-personal-monthly-expense-cap/evaluate`
