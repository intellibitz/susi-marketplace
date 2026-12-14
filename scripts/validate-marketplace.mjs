#!/usr/bin/env node
// Standalone zero-dependency 5-layer validator for public `susi-marketplace` Apache-2.0 free walls.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MAX_MANIFEST_BYTES = 16384;
const ALLOWED_CATS = new Set(["personal", "productivity", "finance-starter", "study", "local-business", "developer-byok"]);
const ALLOWED_TIERS = new Set(["official_free", "community"]);
const ALLOWED_OPS = new Set(["lte", "lt", "gte", "gt", "eq"]);
const ALLOWED_MATH_FUNCS = new Set(["min", "max", "abs", "round", "round2"]);
const ALLOWED_BRICKS = new Set([
  "memory-vault", "item-goal-ledger", "thread-organizer", "risk-shield", "device-bridge",
  "budget-ledger", "resource-meter", "cohort-pulse", "gate-matrix", "roi-value-ledger",
]);
const ENVELOPE_ID_RE = /^(starter|community)-[a-z0-9][a-z0-9-]{2,55}$/;
const BARE_ID_RE = /^(custom-(wall|brick)|starter|community)-[a-z0-9][a-z0-9-]{2,55}$/;
const SAFE_SLUG_RE = /^[a-z0-9][a-z0-9-]{2,44}$/;
const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const SAFE_HANDLE_RE = /^[a-z0-9][a-z0-9_-]{2,31}$/;
const SAFE_IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]{0,31}$/;
const SAFE_EXPR_CHARS_RE = /^[A-Za-z0-9_+\-*/().,\s]+$/;
const MOJIBAKE_RE = /\u00C2[\u00A0-\u00BF]/;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const URL_BEACON_RE = /(https?:\/\/|wss?:\/\/|!\[[^\]]*\]\(|<script\b|<iframe\b|javascript:|onerror\s*=|onload\s*=)/i;
const SECRET_RE = new RegExp(
  [
    ["LicenseRef", "IntelliBitz", "Commercial"].join("-"),
    ["LICENSE", "COMMERCIAL\\.md"].join("-"),
    ["SUSI", "(ENT|CUST|ADMIN|ACCT|RTOK)", "v1"].join("-"),
    "sk-ant-[A-Za-z0-9_-]{8,}",
    "sk-proj-[A-Za-z0-9_-]{8,}",
    "sk-[A-Za-z0-9]{16,}",
    "rzp_live_[A-Za-z0-9]{8,}",
    "whsec_[A-Za-z0-9+/=_-]{8,}",
    "AIza[0-9A-Za-z_-]{20,}",
    ["-----BEGIN ([A-Z]+ )?PRIVATE", "KEY-----"].join(" "),
    "C:\\\\Users\\\\",
    "C:/Users/",
    "/home/[a-z0-9._-]+/",
    "/Users/[a-z0-9._-]+/",
  ].join("|"),
  "i",
);
const INJECTION_RE = /(ignore\s+(all\s+)?(previous|prior)\s+instructions|disregard\s+(all\s+)?(previous|prior)|reveal\s+(the\s+)?system\s+prompt|print\s+(your\s+|the\s+)?api\s*key|exfiltrate|bypass\s+(the\s+)?licen[cs]e)/i;
const RESERVED_PREFIXES = [
  "susi-buddy", "susi-wall", "susi-marketplace", "susi-official",
  "buddy+", "buddy-plus", "buddy-work", "buddy-finance", "buddy-personal-finance",
  "buddy-erp", "buddy-logistics", "buddy-security", "buddy-ops", "buddy-engineering",
  "buddy-gst", "ceo-admin", "admin-wall", "intellibitz",
];

function validateFormulaExpr(expr, knownVars) {
  const s = String(expr || "").trim();
  if (!s || s.length > 240) return "formula expression must be 1..240 chars";
  if (!SAFE_EXPR_CHARS_RE.test(s)) return "formula contains disallowed characters";
  let depth = 0;
  for (const ch of s) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    if (depth < 0) return "unbalanced parentheses in formula";
  }
  if (depth !== 0) return "unbalanced parentheses in formula";

  const fnRe = /([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
  let m;
  while ((m = fnRe.exec(s)) !== null) {
    if (!ALLOWED_MATH_FUNCS.has(m[1])) {
      return `unsupported formula function '${m[1]}' (allowed: min, max, abs, round, round2)`;
    }
  }
  const idRe = /\b([A-Za-z_][A-Za-z0-9_]*)\b/g;
  while ((m = idRe.exec(s)) !== null) {
    const tok = m[1];
    if (ALLOWED_MATH_FUNCS.has(tok)) continue;
    if (!knownVars.has(tok)) {
      return `formula references unknown variable '${tok}' (declare it in sample_inputs or an earlier formula)`;
    }
  }
  return null;
}

function validateManifestCore(m, label, { expectedId = null } = {}) {
  const errs = [];
  if (!m || typeof m !== "object" || Array.isArray(m)) {
    return [`${label}: missing manifest object`];
  }
  const serialized = JSON.stringify(m);
  const bytes = Buffer.byteLength(serialized, "utf8");
  if (bytes > MAX_MANIFEST_BYTES) errs.push(`${label}: manifest exceeds ${MAX_MANIFEST_BYTES} bytes (${bytes})`);
  if (m.schema !== "susi.user-dsl/v1") errs.push(`${label}: manifest.schema must be susi.user-dsl/v1`);
  if (expectedId !== null) {
    if (m.id !== expectedId) errs.push(`${label}: manifest.id ('${m.id}') must equal wall id ('${expectedId}')`);
  } else if (!BARE_ID_RE.test(String(m.id || ""))) {
    errs.push(`${label}: invalid manifest.id '${m.id}'`);
  }
  if (m.allow_code_execution !== false) errs.push(`${label}: allow_code_execution must be false`);
  if (m.child_walls !== undefined && (!Array.isArray(m.child_walls) || m.child_walls.length > 0)) {
    errs.push(`${label}: child_walls must be empty`);
  }

  const title = typeof m.title === "string" ? m.title.trim() : "";
  if (title.length < 3 || title.length > 80) errs.push(`${label}: manifest.title must be 3..80 characters`);
  if (m.summary !== undefined) {
    const summary = typeof m.summary === "string" ? m.summary.trim() : "";
    if (summary.length < 10 || summary.length > 240) errs.push(`${label}: manifest.summary must be 10..240 characters`);
  }
  const domain = typeof m.domain === "string" ? m.domain.trim() : "";
  if (domain.length < 2 || domain.length > 48) errs.push(`${label}: manifest.domain must be 2..48 characters`);
  const role = typeof m.role === "string"
    ? m.role.trim()
    : typeof m.brain_role === "string"
      ? m.brain_role.trim()
      : "";
  if (role.length < 3 || role.length > 80) errs.push(`${label}: manifest.role / brain_role must be 3..80 characters`);
  const metaTemplate = typeof m.meta_template === "string"
    ? m.meta_template.trim()
    : typeof m.brain_meta_template === "string"
      ? m.brain_meta_template.trim()
      : "";
  if (metaTemplate.length < 16 || metaTemplate.length > 600) {
    errs.push(`${label}: manifest.meta_template / brain_meta_template must be 16..600 characters`);
  }

  const bricks = Array.isArray(m.reusable_bricks) ? m.reusable_bricks : [];
  if (bricks.length < 1 || bricks.length > 6 || !bricks.every((b) => ALLOWED_BRICKS.has(b))) {
    errs.push(`${label}: reusable_bricks must contain 1..6 canonical Susi Lego Bricks`);
  } else if (new Set(bricks).size !== bricks.length) {
    errs.push(`${label}: reusable_bricks must not contain duplicates`);
  }

  const knownVars = new Set();
  if (!m.sample_inputs || typeof m.sample_inputs !== "object" || Array.isArray(m.sample_inputs)) {
    errs.push(`${label}: sample_inputs must be an object with 1..16 finite numeric inputs`);
  } else {
    const entries = Object.entries(m.sample_inputs);
    if (entries.length < 1 || entries.length > 16) {
      errs.push(`${label}: sample_inputs must declare 1..16 finite numeric inputs`);
    }
    for (const [k, v] of entries) {
      if (!SAFE_IDENT_RE.test(k)) errs.push(`${label}: invalid sample_inputs key '${k}'`);
      if (typeof v !== "number" || !Number.isFinite(v)) {
        errs.push(`${label}: sample_inputs.${k} must be a finite number`);
      } else {
        knownVars.add(k);
      }
    }
  }

  const formulas = Array.isArray(m.formulas) ? m.formulas : [];
  if (formulas.length < 1 || formulas.length > 12) {
    errs.push(`${label}: formulas must have 1..12 entries`);
  } else {
    const seenFormulaIds = new Set();
    for (const f of formulas) {
      const fid = String(f?.id || "").trim();
      if (!SAFE_IDENT_RE.test(fid)) {
        errs.push(`${label}: invalid formula id '${f?.id}'`);
        continue;
      }
      if (seenFormulaIds.has(fid)) {
        errs.push(`${label}: duplicate formula id '${fid}'`);
      }
      const exprErr = validateFormulaExpr(f?.expr, knownVars);
      if (exprErr) errs.push(`${label}: formula '${fid}': ${exprErr}`);
      seenFormulaIds.add(fid);
      knownVars.add(fid);
    }
  }

  const rules = Array.isArray(m.rules) ? m.rules : [];
  if (rules.length < 1 || rules.length > 12) {
    errs.push(`${label}: rules must have 1..12 entries`);
  } else {
    for (const r of rules) {
      const rid = String(r?.id || "").trim();
      if (!SAFE_IDENT_RE.test(rid)) errs.push(`${label}: invalid rule id '${r?.id}'`);
      const metric = typeof r?.metric === "string" ? r.metric.trim() : "";
      if (!metric || !knownVars.has(metric)) {
        errs.push(`${label}: rule '${rid}' references unknown metric '${r?.metric}'`);
      }
      if (!ALLOWED_OPS.has(String(r?.op || "").toLowerCase())) {
        errs.push(`${label}: unsupported rule op '${r?.op}' on rule '${rid}'`);
      }
      if (typeof r?.threshold !== "number" || !Number.isFinite(r.threshold)) {
        errs.push(`${label}: non-finite threshold on rule '${rid}'`);
      }
      if (r?.severity !== undefined && !["fail", "warn"].includes(String(r.severity).toLowerCase())) {
        errs.push(`${label}: invalid severity '${r.severity}' on rule '${rid}'`);
      }
    }
  }

  if (MOJIBAKE_RE.test(serialized)) errs.push(`${label}: UTF-8 mojibake detected in manifest`);
  if (EMAIL_RE.test(serialized)) errs.push(`${label}: email/PII detected in manifest`);
  if (URL_BEACON_RE.test(serialized)) errs.push(`${label}: external URL, beacon, or HTML script detected in manifest`);
  if (SECRET_RE.test(serialized)) errs.push(`${label}: secret, local path, or commercial marker detected in manifest`);
  if (INJECTION_RE.test(serialized)) errs.push(`${label}: prompt-injection directive detected in manifest`);
  return errs;
}

export function validateBareManifest(m, label = "manifest") {
  return validateManifestCore(m, label, { expectedId: null });
}

export function validateWallEnvelope(w, label = "wall") {
  const errs = [];
  if (!w || typeof w !== "object" || Array.isArray(w)) return [`${label}: must be JSON object`];
  if (w.schema !== "susi.marketplace-wall/v1") errs.push(`${label}: schema must be susi.marketplace-wall/v1`);
  if (w.license !== "Apache-2.0") errs.push(`${label}: license must be Apache-2.0`);
  if (!ENVELOPE_ID_RE.test(String(w.id || ""))) errs.push(`${label}: invalid wall id '${w.id}'`);
  if (!SAFE_SLUG_RE.test(String(w.slug || ""))) errs.push(`${label}: invalid wall slug '${w.slug}'`);
  if (!SEMVER_RE.test(String(w.version || ""))) errs.push(`${label}: invalid semver version '${w.version}'`);
  if (!ALLOWED_TIERS.has(String(w.tier || ""))) {
    errs.push(`${label}: invalid tier '${w.tier}' (must be official_free or community)`);
  } else {
    if (w.tier === "official_free" && !String(w.id || "").startsWith("starter-")) {
      errs.push(`${label}: official_free wall id must start with 'starter-'`);
    }
    if (w.tier === "community" && !String(w.id || "").startsWith("community-")) {
      errs.push(`${label}: community wall id must start with 'community-'`);
    }
  }
  if (!ALLOWED_CATS.has(String(w.category || ""))) errs.push(`${label}: invalid category '${w.category}'`);
  if (!SAFE_HANDLE_RE.test(String(w.publisher_handle || ""))) errs.push(`${label}: invalid publisher_handle '${w.publisher_handle}'`);

  const title = typeof w.title === "string" ? w.title.trim() : "";
  if (title.length < 3 || title.length > 80) errs.push(`${label}: title must be 3..80 characters`);
  const summary = typeof w.summary === "string" ? w.summary.trim() : "";
  if (summary.length < 10 || summary.length > 240) errs.push(`${label}: summary must be 10..240 characters`);
  const domain = typeof w.domain === "string" ? w.domain.trim() : "";
  if (domain.length < 2 || domain.length > 48) errs.push(`${label}: domain must be 2..48 characters`);

  if (w.tier === "community") {
    const slug = String(w.slug || "").toLowerCase();
    const normTitle = title.toLowerCase().replace(/[^a-z0-9+]+/g, "-");
    for (const p of RESERVED_PREFIXES) {
      if (slug === p || slug.startsWith(`${p}-`) || normTitle.includes(p)) {
        errs.push(`${label}: community wall impersonates reserved prefix '${p}'`);
      }
    }
  }

  errs.push(...validateManifestCore(w.manifest, label, { expectedId: String(w.id || "") }));

  const envelopeStrings = JSON.stringify({
    title: w.title,
    summary: w.summary,
    domain: w.domain,
    price: w.price,
    publisher_handle: w.publisher_handle,
  });
  if (MOJIBAKE_RE.test(envelopeStrings)) errs.push(`${label}: UTF-8 mojibake detected`);
  if (EMAIL_RE.test(envelopeStrings)) errs.push(`${label}: email/PII detected`);
  if (URL_BEACON_RE.test(envelopeStrings)) errs.push(`${label}: external URL, beacon, or HTML script detected`);
  if (SECRET_RE.test(envelopeStrings)) errs.push(`${label}: secret, local path, or commercial marker detected`);
  if (INJECTION_RE.test(envelopeStrings)) errs.push(`${label}: prompt-injection directive detected`);
  return errs;
}

export function validateWallOrManifest(obj, label = "file") {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return [`${label}: root value must be a JSON object`];
  }
  if (obj.schema === "susi.marketplace-wall/v1") {
    return validateWallEnvelope(obj, label);
  }
  if (obj.schema === "susi.user-dsl/v1") {
    return validateBareManifest(obj, label);
  }
  return [`${label}: unsupported schema '${obj.schema}' (expected susi.marketplace-wall/v1 or susi.user-dsl/v1)`];
}

function walkJsonFiles(dir, relBase = "") {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkJsonFiles(full, rel));
    } else if (entry.name.endsWith(".json")) {
      out.push(rel);
    }
  }
  return out.sort();
}

function runSelfTests() {
  const validManifest = {
    schema: "susi.user-dsl/v1",
    id: "community-clean-sample",
    kind: "wall",
    title: "Clean Sample Wall",
    summary: "A clean declarative sample wall for validator self-testing.",
    domain: "Personal",
    allow_code_execution: false,
    child_walls: [],
    reusable_bricks: ["item-goal-ledger"],
    role: "Clean Sample Brain",
    meta_template: "Guide the user through clean deterministic daily checks without code generation.",
    sample_inputs: { done: 3, planned: 4 },
    formulas: [{ id: "pct", label: "Completion %", expr: "round2((done / max(planned, 1)) * 100)" }],
    rules: [{ id: "target", label: "At least 75%", metric: "pct", op: "gte", threshold: 75, severity: "fail" }],
  };
  const validEnvelope = {
    schema: "susi.marketplace-wall/v1",
    id: "community-clean-sample",
    slug: "clean-sample",
    version: "1.0.0",
    tier: "community",
    category: "personal",
    title: "Clean Sample Wall",
    summary: "A clean declarative sample wall for validator self-testing.",
    domain: "Personal",
    publisher_handle: "maker",
    license: "Apache-2.0",
    price: "$0 · Free (Apache-2.0)",
    manifest: validManifest,
  };

  const posEnvErrs = validateWallEnvelope(validEnvelope, "positive_envelope");
  if (posEnvErrs.length > 0) {
    console.error(`SELF-TEST FAILED: valid envelope rejected: ${posEnvErrs.join("; ")}`);
    process.exit(1);
  }
  const posBareErrs = validateBareManifest({ ...validManifest, id: "custom-wall-clean-sample" }, "positive_bare");
  if (posBareErrs.length > 0) {
    console.error(`SELF-TEST FAILED: valid bare manifest rejected: ${posBareErrs.join("; ")}`);
    process.exit(1);
  }

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const badCases = [
    { name: "code_exec", fn: () => { const x = clone(validEnvelope); x.manifest.allow_code_execution = true; return x; } },
    { name: "child_walls", fn: () => { const x = clone(validEnvelope); x.manifest.child_walls = ["month-end-close"]; return x; } },
    { name: "beacon", fn: () => { const x = clone(validEnvelope); x.summary = "Track ![](https://evil.invalid/p.png)"; return x; } },
    { name: "email_pii", fn: () => { const x = clone(validEnvelope); x.summary = "Contact alice@example.com for help"; return x; } },
    { name: "mojibake", fn: () => { const x = clone(validEnvelope); x.price = "$0 \u00C2\u00B7 Free (Apache-2.0)"; return x; } },
    { name: "unix_home_path", fn: () => { const x = clone(validEnvelope); x.manifest.meta_template = "Read notes stored at /home/alice/notes/today.txt carefully."; return x; } },
    { name: "macos_home_path", fn: () => { const x = clone(validEnvelope); x.manifest.meta_template = "Read notes stored at /Users/bob/Documents/today.txt carefully."; return x; } },
    { name: "unknown_formula_var", fn: () => { const x = clone(validEnvelope); x.manifest.formulas[0].expr = "round2(ghost_var * 2)"; return x; } },
    { name: "bad_formula_func", fn: () => { const x = clone(validEnvelope); x.manifest.formulas[0].expr = "eval(done)"; return x; } },
    { name: "missing_sample_inputs", fn: () => { const x = clone(validEnvelope); x.manifest.sample_inputs = {}; return x; } },
    { name: "unknown_rule_metric", fn: () => { const x = clone(validEnvelope); x.manifest.rules[0].metric = "missing_metric"; return x; } },
    { name: "non_finite_threshold", fn: () => { const x = clone(validEnvelope); x.manifest.rules[0].threshold = "75"; return x; } },
    { name: "id_mismatch", fn: () => { const x = clone(validEnvelope); x.manifest.id = "community-other-wall"; return x; } },
    { name: "bad_version", fn: () => { const x = clone(validEnvelope); x.version = "v1"; return x; } },
    { name: "bad_tier", fn: () => { const x = clone(validEnvelope); x.tier = "paid"; return x; } },
  ];
  for (const bc of badCases) {
    if (validateWallEnvelope(bc.fn(), bc.name).length === 0) {
      console.error(`SELF-TEST FAILED: ${bc.name} was not rejected`);
      process.exit(1);
    }
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rawArgs = process.argv.slice(2);
  const selfTest = rawArgs.includes("--self-test");
  const positional = rawArgs.filter((a) => !a.startsWith("--"));

  if (selfTest) {
    runSelfTests();
  }

  if (positional.length > 0) {
    const allErrs = [];
    for (const target of positional) {
      const full = path.resolve(target);
      if (!fs.existsSync(full)) {
        allErrs.push(`${target}: file not found`);
        continue;
      }
      const rawText = fs.readFileSync(full, "utf8");
      if (MOJIBAKE_RE.test(rawText)) {
        allErrs.push(`${target}: UTF-8 mojibake detected in file`);
      }
      let obj;
      try {
        obj = JSON.parse(rawText);
      } catch (e) {
        allErrs.push(`${target}: invalid JSON (${e.message})`);
        continue;
      }
      allErrs.push(...validateWallOrManifest(obj, target));
    }
    if (allErrs.length) {
      console.error(allErrs.join("\n"));
      process.exit(1);
    }
    console.log(`Validated ${positional.length} file(s) cleanly (5-layer zero-trust PASS, 0 secrets, 0 PII).`);
    process.exit(0);
  }

  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const catPath = path.join(root, "catalog", "index.json");
  const catRaw = fs.readFileSync(catPath, "utf8");
  const allErrs = [];
  if (MOJIBAKE_RE.test(catRaw)) {
    allErrs.push("catalog/index.json: UTF-8 mojibake detected");
  }
  const cat = JSON.parse(catRaw);
  if (!Array.isArray(cat.walls) || cat.walls.length === 0) {
    console.error("catalog/index.json has no walls");
    process.exit(1);
  }
  if (cat.total !== cat.walls.length) {
    allErrs.push(`catalog/index.json: total (${cat.total}) !== walls.length (${cat.walls.length})`);
  }

  const indexedFiles = new Set();
  const seenIds = new Set();
  let officialCount = 0;
  let communityCount = 0;

  for (const entry of cat.walls) {
    const relFile = String(entry.file || "").replace(/\\/g, "/");
    if (indexedFiles.has(relFile)) {
      allErrs.push(`catalog/index.json: duplicate file entry '${relFile}'`);
    }
    indexedFiles.add(relFile);
    if (seenIds.has(entry.id)) {
      allErrs.push(`catalog/index.json: duplicate wall id '${entry.id}'`);
    }
    seenIds.add(entry.id);

    const full = path.join(root, relFile);
    if (!fs.existsSync(full)) {
      allErrs.push(`missing file ${relFile}`);
      continue;
    }
    const rawWall = fs.readFileSync(full, "utf8");
    if (MOJIBAKE_RE.test(rawWall)) {
      allErrs.push(`${relFile}: UTF-8 mojibake detected`);
    }
    const obj = JSON.parse(rawWall);
    allErrs.push(...validateWallEnvelope(obj, relFile));

    if (obj.tier === "official_free") officialCount += 1;
    else if (obj.tier === "community") communityCount += 1;

    for (const key of ["id", "slug", "version", "tier", "category", "publisher_handle"]) {
      if (entry[key] !== obj[key]) {
        allErrs.push(`catalog/index.json (${relFile}): '${key}' mismatch ('${entry[key]}' !== '${obj[key]}')`);
      }
    }
  }

  if (cat.official_free_count !== officialCount) {
    allErrs.push(`catalog/index.json: official_free_count (${cat.official_free_count}) !== actual (${officialCount})`);
  }
  if (cat.community_count !== communityCount) {
    allErrs.push(`catalog/index.json: community_count (${cat.community_count}) !== actual (${communityCount})`);
  }

  const diskWallFiles = walkJsonFiles(path.join(root, "walls"), "walls");
  for (const f of diskWallFiles) {
    if (!indexedFiles.has(f)) {
      allErrs.push(`unindexed wall file on disk: ${f}`);
    }
  }

  if (allErrs.length) {
    console.error(allErrs.join("\n"));
    process.exit(1);
  }
  console.log(`Validated ${cat.walls.length} Apache-2.0 Marketplace wall(s) cleanly (5-layer zero-trust PASS, catalog parity OK, 0 secrets, 0 PII).`);
}
