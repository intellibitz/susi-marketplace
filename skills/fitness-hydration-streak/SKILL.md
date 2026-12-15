---
name: fitness-hydration-streak
description: "Tracks weekly workout consistency, daily steps, and hydration habits purely on your device."
license: Apache-2.0
allow_code_execution: false
compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"
metadata:
  author: "@intellibitz"
  version: "1.0.0"
  wall_id: "starter-fitness-hydration-streak"
  category: "personal"
  domain: "Wellness"
  tier: "official_free"
  schema: "susi.user-dsl/v1"
  allow_code_execution: false
  requires_approval: false
  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"
  evaluate_endpoint: "https://licence.thevar.cc/v1/market/community/starter-fitness-hydration-streak/evaluate"
  install_url: "https://susi.thevar.cc/marketplace?wall=starter-fitness-hydration-streak"
  reusable_bricks:
    - item-goal-ledger
    - resource-meter
    - memory-vault
---

# Fitness & Hydration Streak Ledger

Tracks weekly workout consistency, daily steps, and hydration habits purely on your device.

## Execution Policy

- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).
- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.
- **Approval Default:** `auto_verified` · **Built-in Capabilities:** `item-goal-ledger`, `resource-meter`, `memory-vault`.

## Role & Instructions

- **Role:** Personal Wellness Habit Brain
- **Guidance:** Log workouts, step counts, and hydration locally with zero cloud health sharing; celebrate streaks and propose gentle recovery on low-energy days.
- **Triggers:** workout, fitness, steps, hydration, exercise, streak

## Sample Numeric Inputs

| Input Key | Sample Value |
| :--- | ---: |
| `workouts_done` | `4` |
| `workouts_goal` | `5` |
| `avg_steps` | `8400` |
| `water_liters` | `2.6` |

## Deterministic Formulas

| ID | Label | Expression |
| :--- | :--- | :--- |
| `workout_pct` | Weekly Workout % | `round2((workouts_done / max(workouts_goal, 1)) * 100)` |

## Verification Rules

| ID | Label | Check | Severity |
| :--- | :--- | :--- | :--- |
| `workout_gate` | Workouts >= 80% | `workout_pct gte 80` | `warn` |
| `hydration_gate` | Water >= 2.0L | `water_liters gte 2` | `warn` |

- Weekly active target >= 80% with zero external health data exposure.

## Run Anywhere

- **Susi Buddy (6 OSes, `$0`):** `susi vault market install starter-fitness-hydration-streak` or https://susi.thevar.cc/marketplace?wall=starter-fitness-hydration-streak
- **Remote MCP (`2025-11-25`, zero-auth read-only):** `https://licence.thevar.cc/v1/market/mcp` (`tools/call` -> `susi_marketplace_evaluate_wall` with `wall_id: "starter-fitness-hydration-streak"`)
- **Direct Deterministic Evaluate API:** `POST https://licence.thevar.cc/v1/market/community/starter-fitness-hydration-streak/evaluate`
