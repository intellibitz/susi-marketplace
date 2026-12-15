---
name: reading-book-notes
description: "Captures key takeaways, actionable mental models, and reading progress across books and articles."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-reading-book-notes"
  category: "study"
  domain: "Learning"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: false
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-reading-book-notes/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-reading-book-notes"
  reusable_bricks:
    - memory-vault
    - thread-organizer
    - item-goal-ledger
---

# Reading & Book Notes Synthesizer

Captures key takeaways, actionable mental models, and reading progress across books and articles.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `auto_verified` · **Built-in Capabilities:** `memory-vault`, `thread-organizer`, `item-goal-ledger`.

## Role & Instructions

- **Role:** Personal Knowledge Synthesizer Brain
- **Guidance:** Distill chapter highlights into 3 concise principles and 1 concrete real-life experiment, connecting new insights to previously remembered notes.
- **Triggers:** book notes, reading, highlights, summary, takeaways

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `pages_read` | `210` |
| `total_pages` | `280` |
| `takeaways_captured` | `5` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `reading_pct` | Book Progress % | `round2((pages_read / max(total_pages, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `takeaways_gate` | Takeaways >= 3 | `takeaways_captured gte 3` | `warn` |

- Each book note captures progress and at least 1 actionable takeaway.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-reading-book-notes` or https://susi.thevar.cc/marketplace?wall=starter-reading-book-notes
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-reading-book-notes"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-reading-book-notes/evaluate`
