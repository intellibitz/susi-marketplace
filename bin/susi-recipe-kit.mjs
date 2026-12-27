#!/usr/bin/env node
// Apache-2.0 zero-dependency CLI for authoring, validating, linting, and exporting
// Susi declarative Automation Recipes (`susi.user-dsl/v1`, `allow_code_execution: false`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  validateMcpJson,
  validateSkillMd,
  validateWallOrManifest,
} from "../scripts/validate-marketplace.mjs";

const VERSION = "1.0.0";
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VALID_CATEGORIES = new Set([
  "personal",
  "productivity",
  "finance-starter",
  "study",
  "local-business",
  "developer-byok",
]);

function printHelp() {
  console.log(`susi-recipe-kit v${VERSION} (Apache-2.0)

Zero-dependency CLI to scaffold, validate, lint, and export Susi Automation Recipes
(susi.user-dsl/v1, allow_code_execution: false).

USAGE:
  susi-recipe-kit validate [file-or-dir ...]   5-layer zero-trust validator (defaults to walls/)
  susi-recipe-kit lint <file>                  Validate + evaluate formulas/rules against sample_inputs
  susi-recipe-kit export-skill <file> [--out <path>]  Generate & verify Agent Skills SKILL.md
  susi-recipe-kit export-mcp <file> [--out <path>]    Generate MCP tool schema & remote server snippet
  susi-recipe-kit init <id> [--title <t>] [--category <c>] [--out <file>]  Scaffold starter recipe
  susi-recipe-kit --help | --version
`);
}

function parseFlags(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(a);
    }
  }
  return { positionals, flags };
}

function collectJsonFiles(targetPath) {
  const full = path.resolve(targetPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Path not found: ${targetPath}`);
  }
  const st = fs.statSync(full);
  if (st.isFile()) return [full];
  const out = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.isFile() && ent.name.endsWith(".json")) out.push(p);
    }
  };
  walk(full);
  return out;
}

function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw);
}

function unwrapRecipe(obj) {
  if (obj && obj.schema === "susi.marketplace-wall/v1" && obj.manifest && typeof obj.manifest === "object") {
    return {
      envelope: obj,
      manifest: obj.manifest,
      id: String(obj.id || obj.manifest.id || ""),
      slug: String(obj.slug || String(obj.id || obj.manifest.id || "").replace(/^starter-/, "")),
      category: String(obj.category || "personal"),
      tier: String(obj.tier || "community"),
      version: String(obj.version || "1.0.0"),
      publisher: String(obj.publisher_handle || "community"),
    };
  }
  const id = String(obj?.id || "");
  return {
    envelope: null,
    manifest: obj,
    id,
    slug: id.replace(/^(starter|community|custom-wall|custom-brick)-/, ""),
    category: "personal",
    tier: "community",
    version: "1.0.0",
    publisher: "community",
  };
}

// Pure deterministic recursive-descent arithmetic evaluator supporting only
// numbers, identifiers, + - * / ( ), and allowlisted math functions (min, max, abs, round, round2).
// Never uses eval or Function.
export function evaluateFormulaExpr(expr, scope) {
  const src = String(expr || "");
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const num = Number(src.slice(i, j));
      if (!Number.isFinite(num)) throw new Error(`invalid number literal: ${src.slice(i, j)}`);
      tokens.push({ type: "num", value: num });
      i = j;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < src.length && /[a-zA-Z0-9_]/.test(src[j])) j++;
      tokens.push({ type: "ident", value: src.slice(i, j) });
      i = j;
      continue;
    }
    if ("+-*/(),".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    throw new Error(`unexpected character '${ch}' in expression '${src}'`);
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseUnary();
    while (peek()?.type === "op" && (peek().value === "*" || peek().value === "/")) {
      const op = consume().value;
      const right = parseUnary();
      if (op === "/") {
        if (right === 0) throw new Error(`division by zero in expression '${src}'`);
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary() {
    if (peek()?.type === "op" && peek().value === "-") {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === "op" && peek().value === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error(`unexpected end of expression '${src}'`);
    if (tok.type === "num") {
      consume();
      return tok.value;
    }
    if (tok.type === "op" && tok.value === "(") {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== "op" || peek().value !== ")") {
        throw new Error(`missing closing ')' in expression '${src}'`);
      }
      consume();
      return val;
    }
    if (tok.type === "ident") {
      consume();
      if (peek()?.type === "op" && peek().value === "(") {
        consume();
        const args = [];
        if (!(peek()?.type === "op" && peek().value === ")")) {
          args.push(parseAddSub());
          while (peek()?.type === "op" && peek().value === ",") {
            consume();
            args.push(parseAddSub());
          }
        }
        if (peek()?.type !== "op" || peek().value !== ")") {
          throw new Error(`missing closing ')' after call to ${tok.value}`);
        }
        consume();
        if (tok.value === "min") {
          if (args.length < 2) throw new Error("min() requires at least 2 arguments");
          return Math.min(...args);
        }
        if (tok.value === "max") {
          if (args.length < 2) throw new Error("max() requires at least 2 arguments");
          return Math.max(...args);
        }
        if (tok.value === "abs") {
          if (args.length !== 1) throw new Error("abs() requires 1 argument");
          return Math.abs(args[0]);
        }
        if (tok.value === "round") {
          if (args.length !== 1) throw new Error("round() requires 1 argument");
          return Math.round(args[0]);
        }
        if (tok.value === "round2") {
          if (args.length !== 1) throw new Error("round2() requires 1 argument");
          return Math.round(args[0] * 100) / 100;
        }
        throw new Error(`unsupported function '${tok.value}'`);
      }
      if (!Object.prototype.hasOwnProperty.call(scope, tok.value)) {
        throw new Error(`unknown variable '${tok.value}' in expression '${src}'`);
      }
      return Number(scope[tok.value]);
    }
    throw new Error(`unexpected token '${tok.value}' in expression '${src}'`);
  }

  const out = parseAddSub();
  if (pos !== tokens.length) {
    throw new Error(`unexpected trailing token '${tokens[pos].value}' in expression '${src}'`);
  }
  if (!Number.isFinite(out)) {
    throw new Error(`non-finite result in expression '${src}'`);
  }
  return out;
}

function checkRule(op, actual, threshold) {
  switch (op) {
    case "lte": return actual <= threshold;
    case "lt": return actual < threshold;
    case "gte": return actual >= threshold;
    case "gt": return actual > threshold;
    case "eq": return Math.abs(actual - threshold) < 1e-9;
    default: throw new Error(`unsupported rule op '${op}'`);
  }
}

export function lintRecipeObject(obj, label = "recipe") {
  const errors = [...validateWallOrManifest(obj, label)];
  const warnings = [];
  const metrics = {};
  const ruleResults = [];
  if (errors.length) {
    return { ok: false, errors, warnings, metrics, ruleResults };
  }
  const { manifest } = unwrapRecipe(obj);
  const scope = {};
  const sampleInputs = manifest.sample_inputs && typeof manifest.sample_inputs === "object" ? manifest.sample_inputs : {};
  for (const [k, v] of Object.entries(sampleInputs)) {
    scope[k] = Number(v);
  }
  const usedIdents = new Set();
  for (const f of manifest.formulas || []) {
    for (const m of String(f.expr || "").matchAll(/[a-zA-Z_][a-zA-Z0-9_]*/g)) {
      usedIdents.add(m[0]);
    }
    try {
      const val = evaluateFormulaExpr(f.expr, scope);
      scope[f.id] = val;
      metrics[f.id] = val;
    } catch (err) {
      errors.push(`${label}: formula '${f.id}' failed on sample_inputs: ${err.message}`);
    }
  }
  for (const r of manifest.rules || []) {
    if (!Object.prototype.hasOwnProperty.call(scope, r.metric)) {
      errors.push(`${label}: rule '${r.id}' references missing metric '${r.metric}'`);
      continue;
    }
    const actual = scope[r.metric];
    const passed = checkRule(r.op, actual, Number(r.threshold));
    ruleResults.push({ id: r.id, metric: r.metric, actual, op: r.op, threshold: Number(r.threshold), severity: r.severity || "warn", passed });
    if (!passed && (r.severity || "warn") === "fail") {
      warnings.push(`${label}: rule '${r.id}' fails on sample_inputs (${actual} ${r.op} ${r.threshold})`);
    }
  }
  for (const k of Object.keys(sampleInputs)) {
    if (!usedIdents.has(k)) {
      warnings.push(`${label}: sample_input '${k}' is never referenced by any formula`);
    }
  }
  if (!Array.isArray(manifest.domain_triggers) || manifest.domain_triggers.length === 0) {
    warnings.push(`${label}: consider adding domain_triggers for better natural-language activation`);
  }
  return { ok: errors.length === 0, errors, warnings, metrics, ruleResults };
}

export function renderSkillMarkdown(obj) {
  const { manifest, id, slug, category, tier, version, publisher } = unwrapRecipe(obj);
  const q = (s) => JSON.stringify(String(s ?? ""));
  const bricks = Array.isArray(manifest.reusable_bricks) ? manifest.reusable_bricks : [];
  const triggers = Array.isArray(manifest.domain_triggers) ? manifest.domain_triggers : [];
  const inputs = manifest.sample_inputs && typeof manifest.sample_inputs === "object" ? manifest.sample_inputs : {};
  const formulas = Array.isArray(manifest.formulas) ? manifest.formulas : [];
  const rules = Array.isArray(manifest.rules) ? manifest.rules : [];
  const vRules = Array.isArray(manifest.verification_rules)
    ? manifest.verification_rules
    : manifest.verification_rule
      ? [manifest.verification_rule]
      : [];

  const lines = [
    "---",
    `name: ${slug}`,
    `description: ${q(manifest.summary || manifest.title)}`,
    "license: Apache-2.0",
    "allow_code_execution: false",
    'compatibility: "Susi Buddy (Windows, Linux, macOS, Android, iOS, Web) and Agent Skills compatible AI hosts"',
    "metadata:",
    `  author: ${q(`@${publisher.replace(/^@/, "")}`)}`,
    `  version: ${q(version)}`,
    `  wall_id: ${q(id)}`,
    `  category: ${q(category)}`,
    `  domain: ${q(manifest.domain || "Personal")}`,
    `  tier: ${q(tier)}`,
    '  schema: "susi.user-dsl/v1"',
    "  allow_code_execution: false",
    `  requires_approval: ${Boolean(manifest.requires_approval)}`,
    '  mcp_endpoint: "https://licence.thevar.cc/v1/market/mcp"',
    `  evaluate_endpoint: ${q(`https://licence.thevar.cc/v1/market/community/${id}/evaluate`)}`,
    `  install_url: ${q(`https://susi.thevar.cc/marketplace?wall=${id}`)}`,
    "  reusable_bricks:",
    ...bricks.map((b) => `    - ${b}`),
    "---",
    "",
    `# ${manifest.title}`,
    "",
    String(manifest.summary || ""),
    "",
    "## Execution Policy",
    "",
    "- **Declarative Only:** `allow_code_execution: false` (`susi.user-dsl/v1`, `child_walls: []`, `Apache-2.0`, `$0`).",
    "- **Zero Scripts / Zero Hooks:** Never executes shell commands, touches local files, or sends hidden network beacons.",
    `- **Approval Default:** \`${manifest.default_approval_mode || (manifest.requires_approval ? "approval_gated" : "auto")}\` · **Built-in Capabilities:** ${bricks.map((b) => `\`${b}\``).join(", ")}.`,
    "",
    "## Role & Instructions",
    "",
    `- **Role:** ${String(manifest.role || manifest.title).replace(/\s+Brain$/i, "")}`,
    `- **Guidance:** ${manifest.meta_template || ""}`,
  ];
  if (triggers.length) {
    lines.push(`- **Triggers:** ${triggers.join(", ")}`);
  }
  lines.push(
    "",
    "## Sample Numeric Inputs",
    "",
    "| Input Key | Sample Value |",
    "| :--- | ---: |",
    ...Object.entries(inputs).map(([k, v]) => `| \`${k}\` | \`${v}\` |`),
    "",
    "## Deterministic Formulas",
    "",
    "| ID | Label | Expression |",
    "| :--- | :--- | :--- |",
    ...formulas.map((f) => `| \`${f.id}\` | ${f.label || f.id} | \`${f.expr}\` |`),
    "",
    "## Verification Rules",
    "",
    "| ID | Label | Check | Severity |",
    "| :--- | :--- | :--- | :--- |",
    ...rules.map((r) => `| \`${r.id}\` | ${r.label || r.id} | \`${r.metric} ${r.op} ${r.threshold}\` | \`${r.severity || "warn"}\` |`),
  );
  if (vRules.length) {
    lines.push("", ...vRules.map((vr) => `- ${vr}`));
  }
  lines.push(
    "",
    "## Run Anywhere",
    "",
    `- **Susi Buddy (6 OSes, \`$0\`):** \`susi vault market install ${id}\` or https://susi.thevar.cc/marketplace?wall=${id}`,
    `- **Remote MCP (\`2025-11-25\`, zero-auth read-only):** \`https://licence.thevar.cc/v1/market/mcp\` (\`tools/call\` -> \`susi_marketplace_evaluate_wall\` with \`wall_id: "${id}"\`)`,
    `- **Direct Deterministic Evaluate API:** \`POST https://licence.thevar.cc/v1/market/community/${id}/evaluate\``,
    "",
  );
  return lines.join("\n");
}

export function renderMcpExport(obj) {
  const { manifest, id, slug } = unwrapRecipe(obj);
  const properties = {};
  const required = [];
  for (const [k, v] of Object.entries(manifest.sample_inputs || {})) {
    properties[k] = { type: "number", default: Number(v), description: `Numeric input '${k}'` };
    required.push(k);
  }
  const mcpServerConfig = {
    mcpServers: {
      "susi-marketplace": {
        type: "http",
        url: "https://licence.thevar.cc/v1/market/mcp",
        description: "Susi Marketplace zero-auth read-only MCP server (2025-11-25)",
      },
    },
  };
  const mcpErrs = validateMcpJson(mcpServerConfig, "mcp_server");
  if (mcpErrs.length) {
    throw new Error(`internal MCP export failed validation: ${mcpErrs.join("; ")}`);
  }
  return {
    schema: "susi.mcp-tool-export/v1",
    wall_id: id,
    tool: {
      name: `susi_recipe_${slug.replace(/-/g, "_")}`,
      title: manifest.title,
      description: `${manifest.summary} (Declarative only, allow_code_execution: false).`,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
      inputSchema: {
        type: "object",
        properties,
        required,
        additionalProperties: false,
      },
    },
    remote_call: {
      endpoint: "https://licence.thevar.cc/v1/market/mcp",
      method: "tools/call",
      params: {
        name: "susi_marketplace_evaluate_wall",
        arguments: {
          wall_id: id,
          inputs: manifest.sample_inputs || {},
        },
      },
    },
    mcp_config: mcpServerConfig,
  };
}

export function buildScaffoldRecipe(rawId, { title, category = "personal" } = {}) {
  let id = String(rawId || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!/^(custom-(wall|brick)|starter|community)-/.test(id)) {
    id = `community-${id}`;
  }
  if (!/^(custom-(wall|brick)|starter|community)-[a-z0-9][a-z0-9-]{2,55}$/.test(id)) {
    throw new Error("recipe id must be lowercase kebab-case (3-56 slug chars, prefixed community-/starter-/custom-wall-)");
  }
  if (!VALID_CATEGORIES.has(category)) {
    throw new Error(`category must be one of: ${[...VALID_CATEGORIES].join(", ")}`);
  }
  const slug = id.replace(/^(custom-(wall|brick)|starter|community)-/, "");
  const cleanTitle =
    title ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  return {
    schema: "susi.user-dsl/v1",
    id,
    kind: "wall",
    title: cleanTitle,
    summary: `Deterministic on-device ${cleanTitle.toLowerCase()} tracker with clear pass/warn rules.`,
    domain: category === "finance-starter" ? "Personal Finance" : "Personal",
    role: `${cleanTitle} Advisor`,
    meta_template: `Guide the user through ${cleanTitle.toLowerCase()} using only deterministic calculations and clear next actions.`,
    allow_code_execution: false,
    requires_approval: false,
    default_approval_mode: "auto",
    reusable_bricks: ["item-goal-ledger", "resource-meter"],
    domain_triggers: [id.replace(/-/g, " "), cleanTitle.toLowerCase()],
    verification_rules: [
      "Never execute arbitrary code or external network calls.",
      "Verify actual progress meets or exceeds target threshold.",
    ],
    sample_inputs: {
      target_value: 100,
      actual_value: 100,
    },
    formulas: [
      {
        id: "completion_pct",
        label: "Completion %",
        expr: "round2((actual_value / max(target_value, 1)) * 100)",
      },
    ],
    rules: [
      {
        id: "target_met",
        label: "Target >= 100%",
        metric: "completion_pct",
        op: "gte",
        threshold: 100,
        severity: "warn",
      },
    ],
    child_walls: [],
  };
}

function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }
  if (args.includes("--version") || args.includes("-v")) {
    console.log(`susi-recipe-kit ${VERSION}`);
    process.exit(0);
  }
  const cmd = args[0];
  const { positionals, flags } = parseFlags(args.slice(1));

  if (cmd === "validate") {
    const targets = positionals.length ? positionals : [path.join(REPO_ROOT, "walls")];
    const errs = [];
    let checked = 0;
    for (const t of targets) {
      const full = path.resolve(t);
      if (fs.existsSync(full) && fs.statSync(full).isFile() && full.endsWith(".md")) {
        const raw = fs.readFileSync(full, "utf8");
        errs.push(...validateSkillMd(raw, t));
        checked++;
        continue;
      }
      for (const file of collectJsonFiles(t)) {
        const obj = readJsonFile(file);
        errs.push(...validateWallOrManifest(obj, path.relative(process.cwd(), file) || file));
        checked++;
      }
    }
    if (errs.length) {
      console.error(errs.join("\n"));
      process.exit(1);
    }
    console.log(`OK: validated ${checked} file(s) with zero errors (5-layer zero-trust PASS).`);
    return;
  }

  if (cmd === "lint") {
    const target = positionals[0];
    if (!target) {
      console.error("Usage: susi-recipe-kit lint <recipe.json>");
      process.exit(2);
    }
    const obj = readJsonFile(path.resolve(target));
    const res = lintRecipeObject(obj, target);
    if (!res.ok) {
      console.error(res.errors.join("\n"));
      process.exit(1);
    }
    for (const w of res.warnings) console.warn(`WARN: ${w}`);
    console.log(
      JSON.stringify(
        {
          ok: true,
          file: target,
          metrics: res.metrics,
          rules: res.ruleResults,
          warnings: res.warnings.length,
        },
        null,
        2,
      ),
    );
    return;
  }

  if (cmd === "export-skill") {
    const target = positionals[0];
    if (!target) {
      console.error("Usage: susi-recipe-kit export-skill <recipe.json> [--out <SKILL.md>]");
      process.exit(2);
    }
    const obj = readJsonFile(path.resolve(target));
    const errs = validateWallOrManifest(obj, target);
    if (errs.length) {
      console.error(errs.join("\n"));
      process.exit(1);
    }
    const { id, slug } = unwrapRecipe(obj);
    const md = renderSkillMarkdown(obj);
    const skillErrs = validateSkillMd(md, "generated SKILL.md", { expectedSlug: slug, expectedWallId: id });
    if (skillErrs.length) {
      console.error(`Generated SKILL.md failed self-check:\n${skillErrs.join("\n")}`);
      process.exit(1);
    }
    if (flags.out) {
      const outPath = path.resolve(String(flags.out));
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, md, "utf8");
      console.log(`Wrote verified SKILL.md to ${outPath}`);
    } else {
      process.stdout.write(md);
    }
    return;
  }

  if (cmd === "export-mcp") {
    const target = positionals[0];
    if (!target) {
      console.error("Usage: susi-recipe-kit export-mcp <recipe.json> [--out <mcp-export.json>]");
      process.exit(2);
    }
    const obj = readJsonFile(path.resolve(target));
    const errs = validateWallOrManifest(obj, target);
    if (errs.length) {
      console.error(errs.join("\n"));
      process.exit(1);
    }
    const payload = JSON.stringify(renderMcpExport(obj), null, 2) + "\n";
    if (flags.out) {
      const outPath = path.resolve(String(flags.out));
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, payload, "utf8");
      console.log(`Wrote verified MCP export to ${outPath}`);
    } else {
      process.stdout.write(payload);
    }
    return;
  }

  if (cmd === "init") {
    const id = positionals[0];
    if (!id) {
      console.error("Usage: susi-recipe-kit init <kebab-id> [--title <Title>] [--category <cat>] [--out <file.json>]");
      process.exit(2);
    }
    const recipe = buildScaffoldRecipe(id, {
      title: typeof flags.title === "string" ? flags.title : undefined,
      category: typeof flags.category === "string" ? flags.category : "personal",
    });
    const errs = validateWallOrManifest(recipe, id);
    if (errs.length) {
      console.error(errs.join("\n"));
      process.exit(1);
    }
    const outPath = path.resolve(typeof flags.out === "string" ? flags.out : `${recipe.id}.json`);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(recipe, null, 2) + "\n", "utf8");
    console.log(`Created validated Apache-2.0 starter recipe: ${outPath}`);
    return;
  }

  console.error(`Unknown command: ${cmd}\nRun 'susi-recipe-kit --help' for usage.`);
  process.exit(2);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(`susi-recipe-kit: ${err?.message || err}`);
    process.exit(1);
  }
}
