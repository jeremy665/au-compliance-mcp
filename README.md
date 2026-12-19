# au-compliance-mcp

[![au-compliance-mcp MCP server](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp/badges/score.svg)](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp)

Zero-dependency **Model Context Protocol (MCP)** server (`MIT`, Node.js >= 18) available both as a **stdio package** (`npx -y au-compliance-mcp`) and as a zero-auth hosted **Streamable HTTP endpoint** (`https://theaiconsultancy.com.au/api/mcp`) for **Australian business compliance, active AU AI laws mapping (Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, APRA CPS 230, TGA CDSS, Fair Work, ACL/ASIC), the 169-org Australian Automated Decision Review Register, the 20-department Queensland Government SME Payment Benchmark, the 46-agency Federal Government AI Transparency Register, ATO tax invoice validation, Australian call-recording consent rules, 3-year Australian AI automation TCO modelling, official ABS 8165.0 business demography, and December 2026 Australian empirical AI benchmarks (740 readable AU organisations across 14 studies + 11 static CSV/JSON open datasets)**.

Published by [The AI Consultancy Australia](https://theaiconsultancy.com.au/) | [MCP Server & Public JSON API Docs](https://theaiconsultancy.com.au/mcp-server/) | [Open Data Catalog (11 CSV/JSON Datasets)](https://theaiconsultancy.com.au/datasets/).

## Glama MCP Server Listing

[![au-compliance-mcp MCP server card](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp/badges/card.svg)](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp)

Try `au-compliance-mcp` on [Glama](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp) before installing it locally:

- Browse all 11 tools, 8 JSON resources, and the server quality score on the [Glama MCP Server listing](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp).
- Test the server online using [MCP Inspector](https://glama.ai/mcp/inspector).

## Quick Start (Hosted Streamable HTTP or Offline Local Stdio)

### Option A: Zero-Install Hosted Streamable HTTP (Claude Code, Cursor, VS Code, Raycast)

No API keys, no account required, CORS enabled, zero payload logging:

```bash
claude mcp add --transport http au-compliance https://theaiconsultancy.com.au/api/mcp
```

```json
{
  "mcpServers": {
    "au-compliance": {
      "url": "https://theaiconsultancy.com.au/api/mcp"
    }
  }
}
```

Companion zero-auth public REST JSON APIs: `/api/v1/benchmarks`, `/api/v1/abn`, `/api/v1/call-recording`, `/api/v1/app17`, `/api/v1/ai-laws`, `/api/v1/adm-register`, `/api/v1/qld-payments`, and `/api/v1/gov-ai-transparency` (documented at [theaiconsultancy.com.au/mcp-server/](https://theaiconsultancy.com.au/mcp-server/)).

### Option B: Local Stdio (`npx -y au-compliance-mcp`)

No API keys and no external dependencies. The 8 core compliance and benchmark tools run 100% offline with zero outbound network calls; the 3 live register tools (`lookup_au_adm_register`, `lookup_qld_gov_payments`, `lookup_au_fed_gov_ai`) perform read-only `GET` proxy calls to `/api/v1/adm-register`, `/api/v1/qld-payments`, and `/api/v1/gov-ai-transparency` (override base URL with `AU_COMPLIANCE_API_BASE`). Also ships an installable Agent Skill at `skills/au-privacy-adm-compliance/SKILL.md`.

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "au-compliance": {
      "command": "npx",
      "args": ["-y", "au-compliance-mcp"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`) & Windsurf (`mcp_config.json`)

```json
{
  "mcpServers": {
    "au-compliance": {
      "command": "npx",
      "args": ["-y", "au-compliance-mcp"]
    }
  }
}
```

### Claude Code CLI

```bash
claude mcp add au-compliance -- npx -y au-compliance-mcp
```

## Tools Exposed (11 Deterministic Australian Compliance & Benchmark Tools)

| Tool | Purpose | Key Checks & Verified Data |
| --- | --- | --- |
| `validate_au_abn` | Official ATO weighted Modulus-89 11-digit ABN validator | Formats `XX XXX XXX XXX`, checks Mod-89 remainder, detects 9-digit ACN confusion, OCR swaps, and 47% No-ABN PAYG withholding risk over A$75 ex-GST. |
| `validate_au_gst_invoice` | ATO GST Act 1999 s 29-70 tax invoice & mixed GST checker | Line-level taxable (10%), GST-free (0%), input-taxed, BAS-excluded, and 100%-GST import lines; detects naive `Total / 11` overclaim errors, s 29-70 buyer ID rules (`>= A$1,000`), GSTR 2000/17 A$0.05 rounding drift, fuzzy duplicate numbers, credit notes, and Xero/MYOB/Cin7 tax codes. |
| `audit_app_17_adm_clause` | Privacy Act 1988 APP 1.7-1.9 ADM & APP 8 policy auditor | Scores privacy policy text (0 to 100) against APP 1.7-1.9 (commenced 10 December 2026), APP 1.8(a)-(c), APP 8 cross-border disclosure, zero-training/ZDR terms, and AU residency; includes ready-to-adapt clause draft and Dec 2026 358-policy AU benchmark stats. |
| `check_au_ai_laws` | Active Australian AI laws & regulatory duties mapper (17 Dec 2026) | Maps applicable obligations across 9 Australian regimes: National AI Plan & Essential AI Practices, Privacy Act ss 6D-6E / APP 1.7-1.9 / APP 8 / Part IIIC NDB, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, TIA Act call recording, APRA CPS 230, and TGA 10 Nov 2026 CDSS Sch 4 Pt 2 item 2.15. |
| `estimate_au_ai_tco` | 3-Year Australian AI automation TCO & vendor lock-in modeller | Compares rented agency retainer + Zapier/Make/n8n/GoHighLevel metering against client-owned Australian cloud code over 36 months, exit rebuild penalties, and break-even month. |
| `get_au_state_ai_benchmark` | Jurisdiction-level ABS 8165.0 state counts & public-sector AI policies | Exact actively trading business counts (`2,814,778` nationally), YoY growth %, 4-year survival %, and state/territory public-sector AI governance policy links (`NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, or `ALL`). |
| `get_au_sector_ai_benchmark` | Industry-vertical empirical AI governance studies (740 AU orgs) | Returns verified AI adoption vs human-gate/zero-train/APP 1.7 gaps across 13 observational studies (740 readable AU organisations from 1,034 checked URLs: Financial Services & APRA CPS 230, Manufacturing/Agribusiness, Property/Strata, Retail/Hospitality Payroll, Universities/TAFE/RTOs, Health/NDIS, Legal/Accounting, Construction, Supply Chain/Mining, Wholesale, Agencies, Accounting/ERP, and APP 1.7-1.9 ADM). |
| `get_au_open_dataset_manifest` | Static CSV/JSON open dataset catalog & SHA-256 manifest | Returns direct download URLs, row counts, byte sizes, MIT/CC-BY-4.0 licence metadata, and SHA-256 integrity checksums for the embedded open Australian datasets manifest hosted at `theaiconsultancy.com.au/datasets/`. |
| `lookup_au_adm_register` | Live read-only proxy: Australian Automated Decision Review Register (169 orgs) | Proxies `GET /api/v1/adm-register` across 169 manually verified AU privacy policies and 7 sectors (observed 19 Dec 2026, CC-BY-4.0); filter by `q`, `sector`, `tier`, `explicit_app17`, `limit`. Note: APP 1.7-1.9 sets conditional transparency duties (APP 1.8) and does not create a standalone human-review right. |
| `lookup_qld_gov_payments` | Live read-only proxy: QLD Government SME Payment Benchmark (20 depts) | Proxies `GET /api/v1/qld-payments` derived from `data.qld.gov.au` (CC-BY-4.0): 20 active departments, 815,275 small-business invoices (FY 2024-25 to FY 2026-27 Q1), A$648.56M late (11.89%), A$11,129.64 penalty interest (26 claims; 14/20 paid $0). |
| `lookup_au_fed_gov_ai` | Live read-only proxy: Federal Government AI Transparency Register (46 agencies) | Proxies `GET /api/v1/gov-ai-transparency` (observed 19 Dec 2026, CC-BY-4.0): 46 manually verified Commonwealth agency AI Transparency Statements under DTA Standard v2.2 (168 checked, 40,249 words audited verbatim); filter by `q`, `portfolio`, `adm_stance`, `public_facing`. |

## MCP Resources Exposed (8 Machine-Readable JSON Datasets)

- `au-compliance://benchmarks/abs-states-dec-2026` (ABS 8165.0 June 2026 national + 8 states/territories + public-sector AI frameworks)
- `au-compliance://benchmarks/cross-sector-dec-2026` (13 observational Dec 2026 Australian empirical AI studies, 740 readable organisations from 1,034 URLs + 24 ATO invoice fixtures)
- `au-compliance://datasets/manifest-dec-2026` (SHA-256 verified offline manifest of static CSV/JSON open datasets updated 17 December 2026)
- `au-compliance://laws/australia-2026` (Nine-regime Australian statutory and regulatory AI reference verified 17 December 2026)
- `au-compliance://references/assets-index` (Canonical index of the National Research Hub, Open Data Catalog, Assets #1-#14, and Australian buyer calculators)
- `tac://adm-register/australia-2026` (Day-9 summary and 7-sector breakdown of 169 verified AU privacy policies, proxied from `GET /api/v1/adm-register`)
- `tac://qld-payments/australia-2026` (20 active QLD departments, 815,275 SME invoices and 7-year longitudinal cohort, proxied from `GET /api/v1/qld-payments`)
- `tac://fed-gov-ai/australia-2026` (46 manually verified Commonwealth agency AI transparency statements under DTA Standard v2.2, proxied from `GET /api/v1/gov-ai-transparency`)

## Static Open Datasets & Interactive Australian Tools (Zero Signup)

All static CSV/JSON downloads, interactive browser calculators, and full empirical Australian studies are published openly by [The AI Consultancy Australia](https://theaiconsultancy.com.au/):

- **Open Data Catalog (8 Static CSV/JSON Datasets + SHA-256 Manifest):** [theaiconsultancy.com.au/datasets/](https://theaiconsultancy.com.au/datasets/)
- **National Research Hub & Journalist Press Kit (740 Audited AU Orgs, 14 Studies):** [theaiconsultancy.com.au/research/](https://theaiconsultancy.com.au/research/)
- **Hub & Australian AI ROI Calculator:** [theaiconsultancy.com.au](https://theaiconsultancy.com.au/)
- **Claude Pricing Australia (AUD, 10% GST & APP 8 Calculator):** [theaiconsultancy.com.au/claude-pricing-australia/](https://theaiconsultancy.com.au/claude-pricing-australia/)
- **ChatGPT Pricing Australia (AUD Business/Enterprise & APP 8 Calculator):** [theaiconsultancy.com.au/chatgpt-pricing-australia/](https://theaiconsultancy.com.au/chatgpt-pricing-australia/)
- **AI Agents Australia (Delegated Authority & Governance Planner):** [theaiconsultancy.com.au/ai-agents-australia/](https://theaiconsultancy.com.au/ai-agents-australia/)
- **AI Consulting Sydney & NSW (APRA CPS 230, Xero/ERP & Governance):** [theaiconsultancy.com.au/ai-consulting-sydney/](https://theaiconsultancy.com.au/ai-consulting-sydney/)
- **Asset #1:** [APP 1.7-1.9 ADM Compliance Checker & 16 Dec APP 1.8 Substance Study](https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/)
- **Asset #2:** [Xero, MYOB & Cin7 AI Invoice GST Benchmark (Blind 24-Invoice Lab + 39 ERP Sites)](https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/)
- **Asset #3:** [AI Automation Agency 3-Year TCO & Lock-In Benchmark (52 AU Sites)](https://theaiconsultancy.com.au/ai-automation-agency-tco-lockin-benchmark-australia/)
- **Asset #4:** [NDIS & Healthcare AI Privacy Benchmark (58 AU Policies)](https://theaiconsultancy.com.au/ndis-healthcare-ai-privacy-benchmark-australia/)
- **Asset #5:** [Australian Law & Accounting AI Confidentiality, APES 110 & Privilege Benchmark (58 AU Policies)](https://theaiconsultancy.com.au/legal-accounting-ai-confidentiality-benchmark-australia/)
- **Asset #6:** [Australian Construction, Civil & Trades AI Quoting & Margin-Control Benchmark (59 AU Sites)](https://theaiconsultancy.com.au/construction-trades-ai-quoting-benchmark-australia/)
- **Asset #7:** [Australian Supply Chain, Freight & Mining AI ERP, Docket & CoR Benchmark (54 AU Sites)](https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/)
- **Asset #8:** [Australian B2B Wholesale, Foodservice & E-Commerce AI Order Entry Benchmark (51 AU Sites)](https://theaiconsultancy.com.au/wholesale-ecommerce-ai-order-benchmark-australia/)
- **Asset #9:** [Australian State-by-State AI Adoption & ABS 8165.0 Business Benchmark (8 States)](https://theaiconsultancy.com.au/australia-state-ai-adoption-benchmark-2026/)
- **Asset #10:** [Australian Real Estate, Strata & PropTech AI & Trust-Accounting Privacy Benchmark (66 AU Orgs)](https://theaiconsultancy.com.au/real-estate-strata-ai-privacy-benchmark-australia/)
- **Asset #11:** [Australian Retail, Hospitality & Franchise AI Rostering, Award Payroll & Privacy Benchmark (69 AU Orgs)](https://theaiconsultancy.com.au/retail-hospitality-payroll-ai-benchmark-australia/)
- **Asset #12:** [Australian Universities, TAFE & RTO AI Governance, TEQSA/ASQA & Privacy Benchmark (61 AU Orgs)](https://theaiconsultancy.com.au/education-tafe-rto-ai-governance-benchmark-australia/)
- **Asset #13:** [Australian Financial Services, Mortgage & Insurance AI Governance & APRA CPS 230 Benchmark (63 AU Orgs)](https://theaiconsultancy.com.au/financial-services-apra-cps230-ai-benchmark-australia/)
- **Asset #14:** [Australian Manufacturing, Agribusiness & Food Processing AI Automation Benchmark (66 AU Orgs)](https://theaiconsultancy.com.au/manufacturing-agribusiness-ai-benchmark-australia/)

## Programmatic ES Module Usage

```js
import {
  validateAuAbn,
  validateAuGstInvoice,
  auditApp17AdmClause,
  checkAuAiLaws,
  estimateAuAiTco,
  getAuStateAiBenchmark,
  getAuSectorAiBenchmark,
  getAuOpenDatasetManifest,
  lookupAuAdmRegister,
  lookupQldGovPayments,
  lookupAuFedGovAi,
} from 'au-compliance-mcp';

console.log(validateAuAbn({ abn: '51824753556' }));
console.log(checkAuAiLaws({ turnover_tier: 'over_threshold', sector: 'financial_apra', ai_decision_use: 'solely_automated' }));
console.log(getAuOpenDatasetManifest({ format: 'csv' }));
console.log(await lookupAuAdmRegister({ explicit_app17: true }));
console.log(await lookupQldGovPayments({ sort: 'late_rate_desc' }));
console.log(await lookupAuFedGovAi({ public_facing: true }));
```

## Development & Verification

```bash
npm test
```

Runs the automated end-to-end stdio JSON-RPC test suite (`test/mcp.test.mjs`), spawning `bin/au-compliance-mcp.js` and verifying `initialize`, `notifications/initialized`, `ping`, `resources/list`, `resources/read`, `tools/list`, and all 11 tools (including mocked local HTTP proxy tests for `lookup_au_adm_register`, `lookup_qld_gov_payments`, and `lookup_au_fed_gov_ai`).

## Notice & Licence

Operational engineering validation helpers and empirical benchmark data only; not legal, tax, BAS, or financial advice. Confirm statutory GST and Privacy Act obligations with qualified Australian advisers.

Licensed under the [MIT License](LICENSE). Open datasets are published at [theaiconsultancy.com.au/datasets/](https://theaiconsultancy.com.au/datasets/), archived on [CERN Zenodo](https://doi.org/10.5281/zenodo.25075440), and documented on [Read the Docs](https://au-smb-ai-automation-benchmark-2026.readthedocs.io/en/latest/).

<!-- tac-sprint8-p2-sync-2026-12-17 -->
## 19 December 2026 Release (v1.5.0)

- **[Australian Automated Decision Review Register (/automated-decision-register-australia/)](https://theaiconsultancy.com.au/automated-decision-register-australia/)**: Day-9 verification of 169 Australian privacy policies across 7 sectors (`370` URLs checked, CC-BY-4.0), exposed via `lookup_au_adm_register`, `GET /api/v1/adm-register`, and `tac://adm-register/australia-2026`. Only 3 of 169 (Finder Australia, Employment Hero, Flight Centre) cite APP 1.7-1.9 by number; 0 of 16 super funds express a human-review route; 0 of 11 universities state an external human-review route. Privacy Act APP 1.7-1.9 sets conditional transparency duties (APP 1.8) and does not create a standalone statutory human-review right.
- **[Queensland Government On-Time SME Payment Benchmark (/qld-government-sme-payment-benchmark/)](https://theaiconsultancy.com.au/qld-government-sme-payment-benchmark/)**: Official `data.qld.gov.au` open-data synthesis (CC-BY-4.0) across 20 active departments and 815,275 small-business invoices (FY 2024-25 to FY 2026-27 Q1), exposed via `lookup_qld_gov_payments`, `GET /api/v1/qld-payments`, and `tac://qld-payments/australia-2026`. Shows A$648.56M paid late (11.89%), yet only A$11,129.64 penalty interest paid across 26 claims (14 of 20 departments paid $0).
- **[Australian Federal Government AI Transparency Register (/australian-government-ai-transparency-register/)](https://theaiconsultancy.com.au/australian-government-ai-transparency-register/)**: Manual full-text audit of 46 live Commonwealth agency AI Transparency Statements under DTA Standard v2.2 (`168` agencies checked, `40,249` words audited verbatim, observed 19 Dec 2026, CC-BY-4.0), exposed via `lookup_au_fed_gov_ai`, `GET /api/v1/gov-ai-transparency`, and `tac://fed-gov-ai/australia-2026`. Finds 35/46 name an Accountable Official, 6/46 disclose public-facing AI, 24/46 explicitly exclude automated decisions, 10/46 disclose decision support with oversight, 10/46 mention the Privacy Act, and 0/46 specifically cite APP 1.7.
- **[Free Streamable HTTP MCP Server & Public JSON API (/mcp-server/)](https://theaiconsultancy.com.au/mcp-server/)**: Now 9 hosted MCP tools + 6 `tac://` resources (`POST https://theaiconsultancy.com.au/api/mcp`) and 8 zero-auth `/api/v1/*` CORS JSON routes.
- **[Open Datasets Catalog (11 Datasets, 22 CSV/JSON Files)](https://theaiconsultancy.com.au/datasets/)** & **[Machine-Readable Full Reference (llms-full.txt)](https://theaiconsultancy.com.au/llms-full.txt)**
