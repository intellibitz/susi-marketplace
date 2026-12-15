---
name: household-bill-renewal-radar
description: "Tracks recurring utilities, subscriptions, and insurance renewals so nothing auto-renews by surprise."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-household-bill-renewal-radar"
  category: "finance-starter"
  domain: "Home"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-household-bill-renewal-radar/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-household-bill-renewal-radar"
  reusable_bricks:
    - budget-ledger
    - item-goal-ledger
    - risk-shield
---

# Household Bill & Renewal Radar

Tracks recurring utilities, subscriptions, and insurance renewals so nothing auto-renews by surprise.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `budget-ledger`, `item-goal-ledger`, `risk-shield`.

## Role & Instructions

- **Role:** Renewal & Subscription Guard Brain
- **Guidance:** Audit recurring monthly and annual subscriptions, highlight unused renewals coming due within 14 days, and calculate annualized savings from cancellations.
- **Triggers:** subscription, renewal, utility bill, auto-renew, recurring

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `reviewed_bills` | `5` |
| `due_soon_bills` | `5` |
| `monthly_sub_spend` | `1450` |
| `sub_cap` | `2000` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `review_pct` | Due Bills Reviewed % | `round2((reviewed_bills / max(due_soon_bills, 1)) * 100)` |
| `annual_sub_cost` | Annualized Subscription Cost | `round2(monthly_sub_spend * 12)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `bills_reviewed` | Due Bills Reviewed = 100% | `review_pct gte 100` | `fail` |
| `sub_within_cap` | Subscriptions <= Cap | `monthly_sub_spend lte 2000` | `warn` |

- Every renewal due within 14 days is explicitly reviewed before auto-charge.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-household-bill-renewal-radar` or https://susi.thevar.cc/marketplace?wall=starter-household-bill-renewal-radar
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-household-bill-renewal-radar"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-household-bill-renewal-radar/evaluate`
