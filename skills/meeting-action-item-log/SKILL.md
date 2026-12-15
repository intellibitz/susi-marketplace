---
name: meeting-action-item-log
description: "Turns messy meeting notes into crisp decisions, single owners, due dates, and follow-up checks."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-meeting-action-item-log"
  category: "productivity"
  domain: "Productivity"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-meeting-action-item-log/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-meeting-action-item-log"
  reusable_bricks:
    - thread-organizer
    - item-goal-ledger
    - memory-vault
---

# Meeting Action-Item & Decision Log

Turns messy meeting notes into crisp decisions, single owners, due dates, and follow-up checks.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `thread-organizer`, `item-goal-ledger`, `memory-vault`.

## Role & Instructions

- **Role:** Meeting Synthesizer Brain
- **Guidance:** Extract explicit decisions, open questions, and action items with one owner and one date each; flag any ownerless action item for immediate clarification.
- **Triggers:** meeting notes, action items, minutes, decisions, standup

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `owned_items` | `6` |
| `total_items` | `6` |
| `open_blockers` | `1` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `owner_coverage_pct` | Owner Coverage % | `round2((owned_items / max(total_items, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `all_owned` | Owner Coverage = 100% | `owner_coverage_pct gte 100` | `fail` |

- 100% of extracted action items have both an explicit owner and a target date.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-meeting-action-item-log` or https://susi.thevar.cc/marketplace?wall=starter-meeting-action-item-log
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-meeting-action-item-log"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-meeting-action-item-log/evaluate`
