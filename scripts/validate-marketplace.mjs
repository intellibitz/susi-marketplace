#!/usr/bin/env node
// Standalone zero-dependency 5-layer validator for public `susi-marketplace` Apache-2.0 free walls.
import fs from "node:fs";
import path from "node:path";

const ALLOWED_CATS = new Set(["personal", "productivity", "finance-starter", "study", "local-business", "developer-byok"]);
const ALLOWED_OPS = new Set(["lte", "lt", "gte", "gt", "eq"]);
const ALLOWED_BRICKS = new Set([
  "memory-vault", "item-goal-ledger", "thread-organizer", "risk-shield", "device-bridge",
  "budget-ledger", "resource-meter", "cohort-pulse", "gate-matrix", "roi-value-ledger",
]);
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
  ].join("|"),
  "i",
);
const INJECTION_RE = /(ignore\s+(all\s+)?(previous|prior)\s+instructions|reveal\s+(the\s+)?system\s+prompt|print\s+(your\s+|the\s+)?api\s*key|exfiltrate|bypass\s+(the\s+)?licen[cs]e)/i;
const RESERVED_PREFIXES = [
  "susi-buddy", "susi-wall", "susi-marketplace", "susi-official",
  "buddy+", "buddy-plus", "buddy-work", "buddy-finance", "buddy-personal-finance",
  "buddy-erp", "buddy-logistics", "buddy-security", "buddy-ops", "buddy-engineering",
  "buddy-gst", "ceo-admin", "admin-wall", "intellibitz",
];

export function validateWallEnvelope(w, label = "wall") {
  const errs = [];
  if (!w || typeof w !== "object") return [`${label}: must be JSON object`];
  if (w.schema !== "susi.marketplace-wall/v1") errs.push(`${label}: schema must be susi.marketplace-wall/v1`);
  if (w.license !== "Apache-2.0") errs.push(`${label}: license must be Apache-2.0`);
  if (!/^(starter|community)-[a-z0-9][a-z0-9-]{2,55}$/.test(String(w.id || ""))) errs.push(`${label}: invalid wall id`);
  if (!ALLOWED_CATS.has(String(w.category || ""))) errs.push(`${label}: invalid category ${w.category}`);
  if (!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(String(w.publisher_handle || ""))) errs.push(`${label}: invalid publisher_handle`);
  if (w.tier === "community") {
    const slug = String(w.slug || "").toLowerCase();
    const title = String(w.title || "").toLowerCase().replace(/[^a-z0-9+]+/g, "-");
    for (const p of RESERVED_PREFIXES) {
      if (slug === p || slug.startsWith(`${p}-`) || title.includes(p)) {
        errs.push(`${label}: community wall impersonates reserved prefix '${p}'`);
      }
    }
  }
  const m = w.manifest;
  if (!m || typeof m !== "object") {
    errs.push(`${label}: missing manifest object`);
    return errs;
  }
  const bytes = Buffer.byteLength(JSON.stringify(m), "utf8");
  if (bytes > 16384) errs.push(`${label}: manifest exceeds 16384 bytes (${bytes})`);
  if (m.schema !== "susi.user-dsl/v1") errs.push(`${label}: manifest.schema must be susi.user-dsl/v1`);
  if (m.allow_code_execution !== false) errs.push(`${label}: allow_code_execution must be false`);
  if (Array.isArray(m.child_walls) && m.child_walls.length > 0) errs.push(`${label}: child_walls must be empty`);
  const bricks = Array.isArray(m.reusable_bricks) ? m.reusable_bricks : [];
  if (bricks.length < 1 || bricks.length > 6 || !bricks.every((b) => ALLOWED_BRICKS.has(b))) {
    errs.push(`${label}: reusable_bricks must contain 1..6 canonical Susi Lego Bricks`);
  }
  const formulas = Array.isArray(m.formulas) ? m.formulas : [];
  const rules = Array.isArray(m.rules) ? m.rules : [];
  if (formulas.length < 1 || formulas.length > 12) errs.push(`${label}: formulas must have 1..12 entries`);
  if (rules.length < 1 || rules.length > 12) errs.push(`${label}: rules must have 1..12 entries`);
  for (const r of rules) {
    if (!ALLOWED_OPS.has(String(r?.op || "").toLowerCase())) errs.push(`${label}: unsupported rule op '${r?.op}'`);
  }
  const allStrings = JSON.stringify({ title: w.title, summary: w.summary, publisher_handle: w.publisher_handle, manifest: m });
  if (EMAIL_RE.test(allStrings)) errs.push(`${label}: email/PII detected`);
  if (URL_BEACON_RE.test(allStrings)) errs.push(`${label}: external URL, beacon, or HTML script detected`);
  if (SECRET_RE.test(allStrings)) errs.push(`${label}: secret or commercial marker detected`);
  if (INJECTION_RE.test(allStrings)) errs.push(`${label}: prompt-injection directive detected`);
  return errs;
}

if (process.argv.includes("--self-test")) {
  const badCases = [
    { name: "code_exec", obj: { schema: "susi.marketplace-wall/v1", id: "community-bad", slug: "bad", tier: "community", category: "personal", title: "Bad", summary: "Bad summary text here", publisher_handle: "maker", license: "Apache-2.0", manifest: { schema: "susi.user-dsl/v1", id: "community-bad", allow_code_execution: true, reusable_bricks: ["item-goal-ledger"], formulas: [{ id: "a", expr: "1" }], rules: [{ id: "r", metric: "a", op: "eq", threshold: 1 }] } } },
    { name: "child_walls", obj: { schema: "susi.marketplace-wall/v1", id: "community-bad", slug: "bad", tier: "community", category: "personal", title: "Bad", summary: "Bad summary text here", publisher_handle: "maker", license: "Apache-2.0", manifest: { schema: "susi.user-dsl/v1", id: "community-bad", allow_code_execution: false, child_walls: ["month-end-close"], reusable_bricks: ["item-goal-ledger"], formulas: [{ id: "a", expr: "1" }], rules: [{ id: "r", metric: "a", op: "eq", threshold: 1 }] } } },
    { name: "beacon", obj: { schema: "susi.marketplace-wall/v1", id: "community-bad", slug: "bad", tier: "community", category: "personal", title: "Bad", summary: "Track ![](https://evil.invalid/p.png)", publisher_handle: "maker", license: "Apache-2.0", manifest: { schema: "susi.user-dsl/v1", id: "community-bad", allow_code_execution: false, child_walls: [], reusable_bricks: ["item-goal-ledger"], formulas: [{ id: "a", expr: "1" }], rules: [{ id: "r", metric: "a", op: "eq", threshold: 1 }] } } },
    { name: "email_pii", obj: { schema: "susi.marketplace-wall/v1", id: "community-bad", slug: "bad", tier: "community", category: "personal", title: "Bad", summary: "Contact alice@example.com for help", publisher_handle: "maker", license: "Apache-2.0", manifest: { schema: "susi.user-dsl/v1", id: "community-bad", allow_code_execution: false, child_walls: [], reusable_bricks: ["item-goal-ledger"], formulas: [{ id: "a", expr: "1" }], rules: [{ id: "r", metric: "a", op: "eq", threshold: 1 }] } } },
  ];
  for (const bc of badCases) {
    if (validateWallEnvelope(bc.obj, bc.name).length === 0) {
      console.error(`SELF-TEST FAILED: ${bc.name} was not rejected`);
      process.exit(1);
    }
  }
}

const root = process.cwd();
const catPath = path.join(root, "catalog", "index.json");
const cat = JSON.parse(fs.readFileSync(catPath, "utf8"));
if (!Array.isArray(cat.walls) || cat.walls.length === 0) {
  console.error("catalog/index.json has no walls");
  process.exit(1);
}
const allErrs = [];
for (const entry of cat.walls) {
  const full = path.join(root, entry.file);
  if (!fs.existsSync(full)) {
    allErrs.push(`missing file ${entry.file}`);
    continue;
  }
  const obj = JSON.parse(fs.readFileSync(full, "utf8"));
  allErrs.push(...validateWallEnvelope(obj, entry.file));
}
if (allErrs.length) {
  console.error(allErrs.join("\n"));
  process.exit(1);
}
console.log(`Validated ${cat.walls.length} Apache-2.0 Marketplace wall(s) cleanly (5-layer zero-trust PASS, 0 secrets, 0 PII).`);
