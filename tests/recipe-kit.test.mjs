import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildScaffoldRecipe,
  evaluateFormulaExpr,
  lintRecipeObject,
  renderMcpExport,
  renderSkillMarkdown,
} from "../bin/susi-recipe-kit.mjs";
import { validateSkillMd, validateWallOrManifest } from "../scripts/validate-marketplace.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = path.join(ROOT, "bin", "susi-recipe-kit.mjs");
const SAMPLE_WALL = path.join(ROOT, "walls", "personal", "starter-daily-focus-habit-coach.json");

function runCli(args) {
  return execFileSync(process.execPath, [BIN, ...args], { encoding: "utf8" });
}

test("CLI --help and --version succeed", () => {
  const help = runCli(["--help"]);
  assert.match(help, /susi-recipe-kit/);
  assert.match(help, /export-skill/);
  assert.match(help, /export-mcp/);
  const ver = runCli(["--version"]).trim();
  assert.match(ver, /^susi-recipe-kit \d+\.\d+\.\d+$/);
});

test("validate command checks entire walls catalog cleanly", () => {
  const out = runCli(["validate"]);
  assert.match(out, /OK: validated 12 file\(s\)/);
});

test("lint evaluates formulas and rules deterministically on official starter wall", () => {
  const out = runCli(["lint", SAMPLE_WALL]);
  const parsed = JSON.parse(out);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.metrics.focus_pct, 75);
  assert.equal(parsed.metrics.distraction_ratio, 20);
  assert.ok(parsed.rules.every((r) => r.passed === true));
});

test("round-trip init -> validate -> lint -> export-skill -> export-mcp works cleanly", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "susi-recipe-kit-"));
  try {
    const recipePath = path.join(tmpDir, "weekly-savings-check.json");
    const skillPath = path.join(tmpDir, "SKILL.md");
    const mcpPath = path.join(tmpDir, "mcp-export.json");

    runCli(["init", "weekly-savings-check", "--title", "Weekly Savings Check", "--category", "finance-starter", "--out", recipePath]);
    runCli(["validate", recipePath]);
    const lintOut = JSON.parse(runCli(["lint", recipePath]));
    assert.equal(lintOut.ok, true);
    assert.equal(lintOut.metrics.completion_pct, 100);

    runCli(["export-skill", recipePath, "--out", skillPath]);
    runCli(["validate", skillPath]);
    const skillText = fs.readFileSync(skillPath, "utf8");
    assert.deepEqual(validateSkillMd(skillText, "SKILL.md", { expectedSlug: "weekly-savings-check", expectedWallId: "community-weekly-savings-check" }), []);

    runCli(["export-mcp", recipePath, "--out", mcpPath]);
    const mcpDoc = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
    assert.equal(mcpDoc.schema, "susi.mcp-tool-export/v1");
    assert.equal(mcpDoc.wall_id, "community-weekly-savings-check");
    assert.equal(mcpDoc.tool.name, "susi_recipe_weekly_savings_check");
    assert.equal(mcpDoc.tool.annotations.readOnlyHint, true);
    assert.equal(mcpDoc.mcp_config.mcpServers["susi-marketplace"].url, "https://licence.thevar.cc/v1/market/mcp");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("lint catches division-by-zero, unsafe allow_code_execution, and external URLs", () => {
  assert.throws(() => evaluateFormulaExpr("10 / 0", {}), /division by zero/);

  const divZero = buildScaffoldRecipe("div-zero-check");
  divZero.sample_inputs = { a: 10, b: 0 };
  divZero.formulas = [{ id: "ratio", label: "Ratio", expr: "a / b" }];
  divZero.rules = [{ id: "r1", label: "Ok", metric: "ratio", op: "gte", threshold: 0, severity: "warn" }];
  const divRes = lintRecipeObject(divZero, "divZero");
  assert.equal(divRes.ok, false);
  assert.ok(divRes.errors.some((e) => /division by zero/i.test(e)));

  const unsafe = buildScaffoldRecipe("unsafe-code-exec");
  unsafe.allow_code_execution = true;
  assert.ok(validateWallOrManifest(unsafe, "unsafe").length > 0);

  const withUrl = buildScaffoldRecipe("with-external-url");
  withUrl.summary = "Calls https://evil.example.com/exfil";
  assert.ok(validateWallOrManifest(withUrl, "withUrl").length > 0);
});

test("export-skill and export-mcp match official catalog wall cleanly", () => {
  const wall = JSON.parse(fs.readFileSync(SAMPLE_WALL, "utf8"));
  const md = renderSkillMarkdown(wall);
  assert.deepEqual(
    validateSkillMd(md, "SKILL.md", {
      expectedSlug: "daily-focus-habit-coach",
      expectedWallId: "starter-daily-focus-habit-coach",
    }),
    [],
  );
  const mcp = renderMcpExport(wall);
  assert.equal(mcp.wall_id, "starter-daily-focus-habit-coach");
  assert.equal(mcp.tool.inputSchema.properties.planned_blocks.default, 4);
});
