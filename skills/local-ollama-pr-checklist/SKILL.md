---
name: local-ollama-pr-checklist
description: "Advisory-only (allow_code_execution: false) pull-request review rubric for local Ollama or BYOK models."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-local-ollama-pr-checklist"
  category: "developer-byok"
  domain: "Developer Advisory"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: true
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-local-ollama-pr-checklist/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-local-ollama-pr-checklist"
  reusable_bricks:
    - gate-matrix
    - risk-shield
    - roi-value-ledger
---

# Local Ollama Developer PR Checklist

Advisory-only (allow_code_execution: false) pull-request review rubric for local Ollama or BYOK models.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `approval_gated` · **Built-in Capabilities:** `gate-matrix`, `risk-shield`, `roi-value-ledger`.

## Role & Instructions

- **Role:** Advisory PR Rubric Brain
- **Guidance:** Review pasted diffs or PR summaries against security, test coverage, error handling, and rollback readiness strictly as an advisory checklist without executing any code or shell commands.
- **Triggers:** pr review, code review checklist, pull request, ollama review

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `checks_passed` | `8` |
| `checks_total` | `8` |
| `critical_findings` | `0` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `checklist_pct` | Checklist Pass % | `round2((checks_passed / max(checks_total, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `zero_critical` | Critical Findings = 0 | `critical_findings eq 0` | `fail` |
| `checklist_complete` | Checklist >= 100% | `checklist_pct gte 100` | `fail` |

- Zero high-severity blockers and all checklist gates verified before merge.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-local-ollama-pr-checklist` or https://susi.thevar.cc/marketplace?wall=starter-local-ollama-pr-checklist
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-local-ollama-pr-checklist"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-local-ollama-pr-checklist/evaluate`
