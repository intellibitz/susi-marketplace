# Security Policy & Zero-Trust Community Sandbox

Every public free Plugin listed in **Susi Marketplace** is a pure declarative `susi.user-dsl/v1` manifest (`allow_code_execution: false`, `child_walls: []`, `<= 16 KB` JSON). Community plugins **cannot** execute code, access files, invoke shell commands, or call external webhooks.

## 5-Layer Security Gate
1. **Strict Schema & Bounds:** `<= 16,384` bytes, 10 Built-in Capabilities only, `1..12` deterministic math formulas, `1..12` numeric threshold rules (`lte`, `lt`, `gte`, `gt`, `eq`).
2. **Runtime No-Code-Gen Law:** `allow_code_execution: false` and empty `child_walls` enforced on upload, in CI/registry validation, and again inside every Susi client before execution.
3. **Anti-Exfiltration & Zero-PII Hygiene:** Rejects external URLs, markdown image beacons, HTML/script tags, API keys/secrets, local filesystem paths, personal email addresses, and prompt-injection directives.
4. **Reserved Brand Protection & Unique `@handle`:** Creators publish under a globally unique non-PII `@handle`; official IntelliBitz product namespaces are blocked.
5. **IntelliBitz Marketplace Review & Auto-Quarantine:** User uploads require moderation approval before going publicly `Live`; `>= 3` distinct user abuse reports automatically quarantine a plugin pending re-review, and safety takedowns display a warning banner inside client apps.

## Reporting a Vulnerability or Unsafe Plugin
- **Abusive / Unsafe Plugin:** Tap **Report** inside `Settings -> Marketplace` or open a [Report a Plugin](https://github.com/intellibitz/susi-marketplace/issues/new?template=report_wall.yml) issue.
- **Security Vulnerabilities:** Email **security@thevar.cc** with reproduction steps. Do not post private credentials or live exploits in public issues.
