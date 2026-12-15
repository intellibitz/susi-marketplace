# Publishing a Free World-Interoperable Plugin to Susi Marketplace

Anyone can build a declarative **Automation Recipe** (`susi.user-dsl/v1`, `$0`, `Apache-2.0`) — optionally annotated with `world_interop` metadata — and publish it to **Susi Marketplace**. Once approved **Live**, users across **Windows, Linux, macOS, Android, iOS, Web**, and external **Claude Code, Cursor, Codex, Antigravity, Gemini CLI, VS Code, Windsurf, ChatGPT/OpenAPI, and Google A2A** hosts can discover and run it cleanly.

## Option 1 — Publish Directly Inside Susi Buddy (Recommended)
1. Open **Susi Buddy** (or launch the instant Web app at https://susi.thevar.cc/marketplace).
2. Go to **Settings → Marketplace → Your Custom Skills & Recipes** and create (or import from `SKILL.md`, `.mcp.json`, `server.json`, OpenAPI JSON, or A2A `agent-card.json`) your declarative Automation Recipe, then run **Validate Recipe (`$0` Local)**.
3. Sign in to your free Sovereign Susi Account, tap **Publish Free to Marketplace**, pick your unique non-PII `@handle` (never an email address), accept **Apache-2.0**, and submit.
4. Your Plugin passes the automated **5-layer security scanner** immediately and enters the review queue. Once approved to **Live**, it appears across every Susi Buddy app and syncs one-way into this public registry together with its generated `skills/<slug>/SKILL.md`, `.claude-plugin/*`, `.cursor-plugin/*`, `gemini-extension.json`, `.mcp.json`, `server.json`, and `agent-card.json` entries.

## Option 2 — Author & Validate Locally, Then Submit via Issue Form
Prefer authoring JSON locally? Validate your plugin and run the full adversarial self-test suite before submitting:

```sh
node scripts/validate-marketplace.mjs --self-test
node scripts/validate-marketplace.mjs path/to/your-plugin.json
```

Then submit your validated plugin through our **[Submit a Free Plugin](https://github.com/intellibitz/susi-marketplace/issues/new?template=submit_free_wall.yml)** issue form.

*(Note: This public repository is mirrored strictly one-way from Cloudflare Artifacts through IntelliBitz's public firewall. Direct Pull Requests are not merged onto `main`.)*

## World-Interoperable Plugin Standards (`Apache-2.0`, Zero Secrets, `allow_code_execution: false`)
- **Declarative Only (`allow_code_execution: false`):** `child_walls` must be empty; bundled hooks, scripts, or executable `allowed-tools` (`Bash`, `Shell`, `Terminal`, `Write`, `Edit`) are prohibited.
- **Zero Secrets & Zero PII:** Never embed API keys, inline `env` maps, `KEY=value` credentials, hardcoded `Authorization` headers, local filesystem paths, personal email addresses, or tracking URLs in prose fields. Reference runtime credentials strictly by key name (`env_vault_keys` / `auth_vault_key`).
- **Optional `world_interop` Metadata Schema:** Plugins may include an optional `world_interop` object (see [schema/susi-marketplace-wall-v1.schema.json](./schema/susi-marketplace-wall-v1.schema.json)) declaring:
  - `format`: source/interoperable format (`skill_md`, `mcp_json`, `server_json`, `claude_plugin`, `cursor_plugin`, `codex_plugin`, `gemini_extension`, `openapi`, `ai_plugin`, `a2a_agent_card`).
  - `connector_kind` & `os_support`:
    - `declarative_skill` → `all_6_os_full` (runs offline across Windows, Linux, macOS, Android, iOS, and Web).
    - `mcp_http` / `openapi_http` / `a2a_http` → `all_6_os_remote_https` (strict public `https://` `endpoint_url` required).
    - `mcp_stdio` → `desktop_only_stdio` (inert on import; user-consented Desktop execution only; zero inline secrets).
  - **Strict Public HTTPS (`endpoint_url` & `source_repo`):** Rejects `http://`, IPv4/IPv6 literals (including `169.254.169.254` and `[::1]`), `localhost`, `*.local`, `*.internal`, userinfo (`@`), and query/fragment strings (`?`, `#`). Free-text prose fields still forbid all external URLs and image beacons.
  - **Hardened Stdio Command & Env Policy:** Blocks shells (`sh`, `bash`, `cmd`, `powershell`, `pwsh`), auto-downloaders (`npx`, `uvx`, `pipx`, `bunx`, `dlx`), LOLBins/downloaders (`curl`, `wget`, `osascript`, `certutil`, etc.), runtime inline-eval flags (`node -e`, `python -c`, `ruby -e`, `perl -e`, `php -r`, `deno eval`, `find -exec`), and dangerous env keys (`LD_PRELOAD`, `DYLD_INSERT_LIBRARIES`, `NODE_OPTIONS`, `PYTHONPATH`, `PATH`, `HTTPS_PROXY`, `SUSI_*`, etc.).
- **Original Naming:** Do not impersonate official paid IntelliBitz add-ons (`Buddy+`, `Buddy-Work`, `Buddy-Finance`, `Buddy-ERP`, `Buddy-Logistics`, `Buddy-GST`, etc.).
- **Self-Service Unpublish (DPDP/GDPR):** Creators can unpublish/delete their plugins anytime from **My Published Plugins** inside Susi Buddy or by deleting their account; pruned plugins and their generated `skills/<slug>/SKILL.md` entries are automatically removed on the next sync.
