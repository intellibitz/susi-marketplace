---
name: home-pantry-grocery-budget
description: "Builds zero-waste weekly grocery lists and checks basket totals against your weekly food budget."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-home-pantry-grocery-budget"
  category: "personal"
  domain: "Home"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: false
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-home-pantry-grocery-budget/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-home-pantry-grocery-budget"
  reusable_bricks:
    - item-goal-ledger
    - budget-ledger
    - memory-vault
---

# Home Pantry & Grocery Budget

Builds zero-waste weekly grocery lists and checks basket totals against your weekly food budget.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `auto_verified` · **Built-in Capabilities:** `item-goal-ledger`, `budget-ledger`, `memory-vault`.

## Role & Instructions

- **Role:** Household Grocery Planner Brain
- **Guidance:** Group grocery items by aisle, account for items already in the pantry to cut food waste, and verify the basket stays inside the weekly budget.
- **Triggers:** grocery, pantry, shopping list, weekly food, meal prep

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `basket_cost` | `2600` |
| `weekly_budget` | `3200` |
| `pantry_items_reused` | `5` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `budget_pct` | Grocery Budget Used % | `round2((basket_cost / max(weekly_budget, 1)) * 100)` |
| `savings_buffer` | Remaining Buffer | `round2(weekly_budget - basket_cost)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `under_budget` | Basket <= 100% Budget | `budget_pct lte 100` | `fail` |
| `buffer_positive` | Positive Buffer >= 0 | `savings_buffer gte 0` | `fail` |

- Weekly grocery basket stays within budget and tracks pantry reuse.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-home-pantry-grocery-budget` or https://susi.thevar.cc/marketplace?wall=starter-home-pantry-grocery-budget
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-home-pantry-grocery-budget"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-home-pantry-grocery-budget/evaluate`
