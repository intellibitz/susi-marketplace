---
name: small-shop-evening-tally
description: "Simple end-of-day drawer reconciliation checking cash, UPI receipts, and opening float."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-small-shop-evening-tally"
  category: "local-business"
  domain: "Small Business Starter"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-small-shop-evening-tally/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-small-shop-evening-tally"
  reusable_bricks:
    - budget-ledger
    - gate-matrix
    - item-goal-ledger
---

# Small Shop Evening Cash & Stock Tally Starter

Simple end-of-day drawer reconciliation checking cash, UPI receipts, and opening float.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `budget-ledger`, `gate-matrix`, `item-goal-ledger`.

## Role & Instructions

- **Role:** Daily Shop Cash Tally Brain
- **Guidance:** Reconcile opening cash float plus cash and UPI sales minus expenses against actual closing drawer count, flagging any non-zero variance for owner sign-off.
- **Triggers:** cash tally, shop close, daily cash, drawer count, upi sales

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `opening_float` | `2000` |
| `cash_sales` | `9400` |
| `cash_expenses` | `650` |
| `actual_drawer` | `10750` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `expected_drawer` | Expected Closing Cash | `round2(opening_float + cash_sales - cash_expenses)` |
| `cash_variance` | Drawer Variance | `round2(actual_drawer - (opening_float + cash_sales - cash_expenses))` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `zero_variance` | Drawer Variance = 0 | `cash_variance eq 0` | `fail` |

- Closing cash drawer variance reconciles within +/- 0 tolerance before sign-off.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-small-shop-evening-tally` or https://susi.thevar.cc/marketplace?wall=starter-small-shop-evening-tally
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-small-shop-evening-tally"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-small-shop-evening-tally/evaluate`
