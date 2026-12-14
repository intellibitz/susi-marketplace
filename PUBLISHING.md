# Publishing a Free Wall to Susi Marketplace

Anyone can build a declarative **Susi DSL Wall** (`susi.user-dsl/v1`, `$0`, `Apache-2.0`) and publish it to **Susi Marketplace** so users across **Windows, Linux, macOS, Android, iOS, and Web** can discover and install it in 1 click.

## Option 1 — Publish Directly Inside Susi Buddy (Recommended)
1. Open **Susi Buddy** (or launch the instant Web app at https://susi.thevar.cc/marketplace).
2. Go to **Settings → Marketplace → Your Custom Bricks & Walls** and create + test your declarative DSL Wall (`Run DSL Check ($0 Local)`).
3. Sign in to your free Sovereign Susi Account, tap **Publish Free to Marketplace**, pick your unique non-PII `@handle` (never an email address), accept **Apache-2.0**, and submit.
4. Your Wall passes the automated **5-layer security scanner** immediately and enters the review queue. Once approved to **Live**, it appears across every Susi Buddy app and syncs one-way into this public registry.

## Option 2 — Submit via GitHub Issue Form
Prefer authoring JSON locally? Validate your file with `node scripts/validate-marketplace.mjs path/to/your-wall.json` and submit it through our **[Submit a Free Wall](https://github.com/intellibitz/susi-marketplace/issues/new?template=submit_free_wall.yml)** issue form.

*(Note: This public repository is mirrored strictly one-way from Cloudflare Artifacts through IntelliBitz's public firewall. Direct Pull Requests are not merged onto `main`.)*

## Publishing Standards
- **Declarative Only (`allow_code_execution: false`):** No scripts, shell commands, or stacked `child_walls`.
- **Zero Secrets & Zero PII:** Never embed API keys, external tracking URLs, or personal email addresses.
- **Original Naming:** Do not impersonate official paid IntelliBitz walls (`Buddy+`, `Buddy-Work`, `Buddy-Finance`, `Buddy-ERP`, `Buddy-Logistics`, `Buddy-GST`, etc.).
- **Self-Service Unpublish (DPDP/GDPR):** Creators can unpublish/delete their walls anytime from **My Published Walls** inside Susi Buddy or by deleting their account.
