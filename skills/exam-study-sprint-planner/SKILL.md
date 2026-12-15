---
name: exam-study-sprint-planner
description: "Organizes syllabus chapters, active recall sessions, and mock-test readiness before exam day."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-exam-study-sprint-planner"
  category: "study"
  domain: "Education"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: false
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-exam-study-sprint-planner/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-exam-study-sprint-planner"
  reusable_bricks:
    - item-goal-ledger
    - memory-vault
    - resource-meter
---

# Exam & Study Sprint Planner

Organizes syllabus chapters, active recall sessions, and mock-test readiness before exam day.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `auto_verified` · **Built-in Capabilities:** `item-goal-ledger`, `memory-vault`, `resource-meter`.

## Role & Instructions

- **Role:** Study & Exam Coach Brain
- **Guidance:** Structure revision around weak topics first, compute syllabus coverage and practice accuracy, and propose a balanced spaced-repetition sprint.
- **Triggers:** study plan, exam prep, revision, syllabus, mock test

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `chapters_done` | `14` |
| `chapters_total` | `16` |
| `mock_correct` | `41` |
| `mock_total` | `50` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `syllabus_pct` | Syllabus Covered % | `round2((chapters_done / max(chapters_total, 1)) * 100)` |
| `mock_accuracy_pct` | Mock Test Accuracy % | `round2((mock_correct / max(mock_total, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `coverage_gate` | Syllabus >= 80% | `syllabus_pct gte 80` | `fail` |
| `accuracy_gate` | Mock Accuracy >= 75% | `mock_accuracy_pct gte 75` | `fail` |

- Syllabus coverage >= 80% and practice score >= 75% before exam week.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-exam-study-sprint-planner` or https://susi.thevar.cc/marketplace?wall=starter-exam-study-sprint-planner
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-exam-study-sprint-planner"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-exam-study-sprint-planner/evaluate`
