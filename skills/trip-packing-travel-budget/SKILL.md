---
name: trip-packing-travel-budget
description: "Verifies flights, lodging, daily spend buffer, and essential packing readiness before departure."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-trip-packing-travel-budget"
  category: "personal"
  domain: "Travel"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-trip-packing-travel-budget/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-trip-packing-travel-budget"
  reusable_bricks:
    - item-goal-ledger
    - budget-ledger
    - gate-matrix
---

# Trip Packing & Travel Budget Check

Verifies flights, lodging, daily spend buffer, and essential packing readiness before departure.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `item-goal-ledger`, `budget-ledger`, `gate-matrix`.

## Role & Instructions

- **Role:** Travel Readiness Brain
- **Guidance:** Reconcile transport, stay, food, and emergency reserve against total trip budget and verify essential documents and packing items are checked off.
- **Triggers:** trip, travel budget, packing list, vacation, itinerary

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `booked_cost` | `32000` |
| `daily_est` | `2500` |
| `trip_days` | `4` |
| `trip_budget` | `48000` |
| `packed_pct` | `95` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `projected_total` | Projected Trip Cost | `round2(booked_cost + (daily_est * trip_days))` |
| `reserve_pct` | Contingency Reserve % | `round2(((trip_budget - (booked_cost + (daily_est * trip_days))) / max(trip_budget, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `reserve_gate` | Contingency >= 10% | `reserve_pct gte 10` | `fail` |
| `packing_gate` | Packing >= 90% | `packed_pct gte 90` | `warn` |

- Total trip cost stays within budget with at least 10% contingency reserve.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-trip-packing-travel-budget` or https://susi.thevar.cc/marketplace?wall=starter-trip-packing-travel-budget
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-trip-packing-travel-budget"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-trip-packing-travel-budget/evaluate`
