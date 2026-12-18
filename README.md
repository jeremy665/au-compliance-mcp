# au-compliance-mcp

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-jeremy665-au-compliance-mcp-9dd243d1/badge.svg)](https://www.tensorblock.co/mcp/servers/github-jeremy665-au-compliance-mcp-9dd243d1)

[![au-compliance-mcp MCP server](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp/badges/score.svg)](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp)

Zero-dependency **Model Context Protocol (MCP)** server (`MIT`, Node.js >= 18) available both as an offline **stdio package** (`npx -y au-compliance-mcp`) and as a zero-auth hosted **Streamable HTTP endpoint** (`https://theaiconsultancy.com.au/api/mcp`) for **Australian business compliance, active AU AI laws mapping (Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, APRA CPS 230, TGA CDSS, Fair Work, ACL/ASIC), ATO tax invoice validation, Australian call-recording consent rules, 3-year Australian AI automation TCO modelling, official ABS 8165.0 business demography, and December 2026 Australian empirical AI benchmarks (740 readable AU organisations across 14 studies + 8 static CSV/JSON open datasets)**.

Published by [The AI Consultancy Australia](https://theaiconsultancy.com.au/) | [MCP Server & Public JSON API Docs](https://theaiconsultancy.com.au/mcp-server/) | [Open Data Catalog (8 CSV/JSON Datasets)](https://theaiconsultancy.com.au/datasets/).

## Glama MCP Server Listing

[![au-compliance-mcp MCP server card](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp/badges/card.svg)](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp)

Try `au-compliance-mcp` on [Glama](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp) before installing it locally:

- Browse all 8 tools, 5 JSON resources, and the server quality score on the [Glama MCP Server listing](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp).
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

Companion zero-auth public REST JSON APIs: `/api/v1/benchmarks`, `/api/v1/abn`, `/api/v1/call-recording`, `/api/v1/app17`, and `/api/v1/ai-laws` (documented at [theaiconsultancy.com.au/mcp-server/](https://theaiconsultancy.com.au/mcp-server/)).

### Option B: Offline Local Stdio (`npx -y au-compliance-mcp`)

No API keys, no external dependencies, and zero outbound network calls at runtime. All validations and benchmark lookups run deterministically on your machine over MCP JSON-RPC 2.0 stdio (`2024-11-05` and `2025-03-26` protocol compatible). Also ships an installable Agent Skill at `skills/au-privacy-adm-compliance/SKILL.md`.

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

## Tools Exposed (8 Deterministic Australian Compliance & Benchmark Tools)

| Tool | Purpose | Key Checks & Verified Data |
| --- | --- | --- |
| `validate_au_abn` | Official ATO weighted Modulus-89 11-digit ABN validator | Formats `XX XXX XXX XXX`, checks Mod-89 remainder, detects 9-digit ACN confusion, OCR swaps, and 47% No-ABN PAYG withholding risk over A$75 ex-GST. |
| `validate_au_gst_invoice` | ATO GST Act 1999 s 29-70 tax invoice & mixed GST checker | Line-level taxable (10%), GST-free (0%), input-taxed, BAS-excluded, and 100%-GST import lines; detects naive `Total / 11` overclaim errors, s 29-70 buyer ID rules (`>= A$1,000`), GSTR 2000/17 A$0.05 rounding drift, fuzzy duplicate numbers, credit notes, and Xero/MYOB/Cin7 tax codes. |
| `audit_app_17_adm_clause` | Privacy Act 1988 APP 1.7-1.9 ADM & APP 8 policy auditor | Scores privacy policy text (0 to 100) against APP 1.7-1.9 (commenced 10 December 2026), APP 1.8(a)-(c), APP 8 cross-border disclosure, zero-training/ZDR terms, and AU residency; includes ready-to-adapt clause draft and Dec 2026 358-policy AU benchmark stats. |
| `check_au_ai_laws` | Active Australian AI laws & regulatory duties mapper (17 Dec 2026) | Maps applicable obligations across 9 Australian regimes: National AI Plan & Essential AI Practices, Privacy Act ss 6D-6E / APP 1.7-1.9 / APP 8 / Part IIIC NDB, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, TIA Act call recording, APRA CPS 230, and TGA 10 Nov 2026 CDSS Sch 4 Pt 2 item 2.15. |
| `estimate_au_ai_tco` | 3-Year Australian AI automation TCO & vendor lock-in modeller | Compares rented agency retainer + Zapier/Make/n8n/GoHighLevel metering against client-owned Australian cloud code over 36 months, exit rebuild penalties, and break-even month. |
| `get_au_state_ai_benchmark` | Jurisdiction-level ABS 8165.0 state counts & public-sector AI policies | Exact actively trading business counts (`2,814,778` nationally), YoY growth %, 4-year survival %, and state/territory public-sector AI governance policy links (`NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, or `ALL`). |
| `get_au_sector_ai_benchmark` | Industry-vertical empirical AI governance studies (740 AU orgs) | Returns verified AI adoption vs human-gate/zero-train/APP 1.7 gaps across 13 observational studies (740 readable AU organisations from 1,034 checked URLs: Financial Services & APRA CPS 230, Manufacturing/Agribusiness, Property/Strata, Retail/Hospitality Payroll, Universities/TAFE/RTOs, Health/NDIS, Legal/Accounting, Construction, Supply Chain/Mining, Wholesale, Agencies, Accounting/ERP, and APP 1.7-1.9 ADM). |
| `get_au_open_dataset_manifest` | Static CSV/JSON open dataset catalog & SHA-256 manifest | Returns direct download URLs, row counts, byte sizes, MIT/CC-BY-4.0 licence metadata, and SHA-256 integrity checksums for all 8 open Australian datasets (16 CSV/JSON files) hosted at `theaiconsultancy.com.au/datasets/`. |

## MCP Resources Exposed (5 Machine-Readable JSON Datasets)

- `au-compliance://benchmarks/abs-states-dec-2026` (ABS 8165.0 June 2026 national + 8 states/territories + public-sector AI frameworks)
- `au-compliance://benchmarks/cross-sector-dec-2026` (13 observational Dec 2026 Australian empirical AI studies, 740 readable organisations from 1,034 URLs + 24 ATO invoice fixtures)
- `au-compliance://datasets/manifest-dec-2026` (SHA-256 verified manifest of 8 static CSV/JSON open datasets updated 17 December 2026)
- `au-compliance://laws/australia-2026` (Nine-regime Australian statutory and regulatory AI reference verified 17 December 2026)
- `au-compliance://references/assets-index` (Canonical index of the National Research Hub, Open Data Catalog, Assets #1-#14, and Australian buyer calculators)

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
} from 'au-compliance-mcp';

console.log(validateAuAbn({ abn: '51824753556' }));
console.log(checkAuAiLaws({ turnover_tier: 'over_threshold', sector: 'financial_apra', ai_decision_use: 'solely_automated' }));
console.log(getAuOpenDatasetManifest({ format: 'csv' }));
```

## Development & Verification

```bash
npm test
```

Runs the automated end-to-end stdio JSON-RPC test suite (`test/mcp.test.mjs`), spawning `bin/au-compliance-mcp.js` and verifying `initialize`, `notifications/initialized`, `ping`, `resources/list`, `resources/read`, `tools/list`, and all 8 tools.

## Notice & Licence

Operational engineering validation helpers and empirical benchmark data only; not legal, tax, BAS, or financial advice. Confirm statutory GST and Privacy Act obligations with qualified Australian advisers.

Licensed under the [MIT License](LICENSE). Open datasets are published at [theaiconsultancy.com.au/datasets/](https://theaiconsultancy.com.au/datasets/), archived on [CERN Zenodo](https://doi.org/10.5281/zenodo.25075440), and documented on [Read the Docs](https://au-smb-ai-automation-benchmark-2026.readthedocs.io/en/latest/).

<!-- tac-sprint8-p2-sync-2026-12-17 -->
## 17 December 2026 Australian AI Governance & Open Data Release (v1.4.0)

- **[Free Streamable HTTP MCP Server & Public JSON API (/mcp-server/)](https://theaiconsultancy.com.au/mcp-server/)**: Zero-auth read-only Australian compliance endpoint (`POST https://theaiconsultancy.com.au/api/mcp`, 6 tools + 3 resources) and 5 public `/api/v1/*` CORS JSON routes including `/api/v1/ai-laws`.
- **[AI Laws & Regulation in Australia (Dec 2026 Mapper)](https://theaiconsultancy.com.au/ai-laws-australia/)**: Free browser-local statutory applicability mapper covering the National AI Plan, Essential AI Practices, Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, APRA CPS 230 and TGA 10 Nov 2026 CDSS guidance.
- **[Australian Workplace AI Policy & Decision Register Generator (/workplace-ai-policy-template-australia/)](https://theaiconsultancy.com.au/workplace-ai-policy-template-australia/)**: Browser-local editable policy (`.md`/`.txt`/print), formula-safe AI Decision Register (`.csv`), and separate APP 1.7-1.9 public disclosure draft.
- **[Day-7 APP 1.7-1.9 One-Week Tracker (Dataset #8)](https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/#week-1-tracker)**: Reproducible 17 December 2026 check of 37 screened major Australian privacy policies (84% ADM wording vs 3% explicit APP 1.7 citation) with open [CSV](https://theaiconsultancy.com.au/datasets/au-app17-week1-tracker-2026-12-17.csv) & [JSON](https://theaiconsultancy.com.au/datasets/au-app17-week1-tracker-2026-12-17.json).
- **[Microsoft 365 Copilot Pricing Australia Calculator](https://theaiconsultancy.com.au/microsoft-copilot-pricing-australia/)**: Native AUD seat cost, ATO half-cent upward 10% GST rounding, SharePoint oversharing and Bing web-search DPA guide.
- **[Open Datasets Catalog (8 Datasets, 16 CSV/JSON Files)](https://theaiconsultancy.com.au/datasets/)** & **[Machine-Readable Full Reference (llms-full.txt)](https://theaiconsultancy.com.au/llms-full.txt)**
