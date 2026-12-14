# au-compliance-mcp

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-jeremy665-au-compliance-mcp-9dd243d1/badge.svg)](https://www.tensorblock.co/mcp/servers/github-jeremy665-au-compliance-mcp-9dd243d1)

[![au-compliance-mcp MCP server](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp/badges/score.svg)](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp)

Zero-dependency **Model Context Protocol (MCP)** stdio server (`MIT`, Node.js >= 18) for **Australian business compliance, ATO tax invoice validation, Privacy Act APP 1.7-1.9 ADM policy auditing, 3-year Australian AI automation TCO modelling, and official ABS 8165.0 + December 2026 Australian empirical AI benchmarks**.

Published by [The AI Consultancy Australia](https://theaiconsultancy.com.au/).

## Glama MCP Server Listing

[![au-compliance-mcp MCP server card](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp/badges/card.svg)](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp)

Try `au-compliance-mcp` on [Glama](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp) before installing it locally:

- Browse all 6 tools, 3 JSON resources, and the server quality score on the [Glama MCP Server listing](https://glama.ai/mcp/servers/jeremy665/au-compliance-mcp).
- Test the server online using [MCP Inspector](https://glama.ai/mcp/inspector).

## Quick Start (Claude Desktop, Cursor, Windsurf & Claude Code)

No API keys, no external dependencies, and zero outbound network calls at runtime. All validations and benchmark lookups run deterministically on your machine over MCP JSON-RPC 2.0 stdio (`2024-11-05` and `2025-03-26` protocol compatible).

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

## Tools Exposed (6 Deterministic Australian Compliance & Benchmark Tools)

| Tool | Purpose | Key Checks & Verified Data |
| --- | --- | --- |
| `validate_au_abn` | Official ATO weighted Modulus-89 11-digit ABN validator | Formats `XX XXX XXX XXX`, checks Mod-89 remainder, detects 9-digit ACN confusion, OCR swaps, and 47% No-ABN PAYG withholding risk over A$75 ex-GST. |
| `validate_au_gst_invoice` | ATO GST Act 1999 s 29-70 tax invoice & mixed GST checker | Line-level taxable (10%), GST-free (0%), input-taxed, BAS-excluded, and 100%-GST import lines; detects naive `Total / 11` overclaim errors, s 29-70 buyer ID rules (`>= A$1,000`), GSTR 2000/17 A$0.05 rounding drift, fuzzy duplicate numbers, credit notes, and Xero/MYOB/Cin7 tax codes. |
| `audit_app_17_adm_clause` | Privacy Act 1988 APP 1.7-1.9 ADM & APP 8 policy auditor | Scores privacy policy text (0 to 100) against APP 1.7-1.9 (commenced 10 December 2026), APP 1.8(a)-(c), APP 8 cross-border disclosure, zero-training/ZDR terms, and AU residency; includes ready-to-adapt clause draft and Dec 2026 295-policy AU benchmark stats. |
| `estimate_au_ai_tco` | 3-Year Australian AI automation TCO & vendor lock-in modeller | Compares rented agency retainer + Zapier/Make/n8n/GoHighLevel metering against client-owned Australian cloud code over 36 months, exit rebuild penalties, and break-even month. |
| `get_au_state_ai_benchmark` | ABS 8165.0 June 2026 state demography + Dec 2026 AU sector studies | Exact actively trading business counts (`2,814,778` nationally), YoY growth %, 4-year survival %, state public-sector AI governance policy links (`NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, or `ALL`), and Dec 2026 cross-sector empirical studies (824 URLs checked, 611 readable AU organisations). |
| `get_au_sector_ai_benchmark` | Query all 11 Dec 2026 Australian sector AI governance studies | Returns verified AI adoption vs human-gate/zero-train/APP 1.7 gaps across 611 audited AU orgs (Property/Strata, Retail/Hospitality Payroll, Universities/TAFE/RTOs, Health/NDIS, Legal/Accounting, Construction, Supply Chain/Mining, Wholesale, Agencies, Accounting/ERP, APP 1.7-1.9 ADM). |

## MCP Resources Exposed (3 Machine-Readable JSON Datasets)

- `au-compliance://benchmarks/abs-states-dec-2026` (ABS 8165.0 June 2026 national + 8 states/territories + public-sector AI frameworks)
- `au-compliance://benchmarks/cross-sector-dec-2026` (11 reproducible December 2026 Australian empirical AI studies, 611 readable organisations + 24 ATO invoice fixtures)
- `au-compliance://references/assets-index` (Canonical index of the National Research Hub, Assets #1-#12, and 14 MIT CLI tools)

## Companion Interactive Australian Benchmarks (National Research Hub & Assets #1 to #12, Zero Signup)

All interactive browser calculators and full empirical Australian studies are published openly by [The AI Consultancy Australia](https://theaiconsultancy.com.au/):

- **National Research Hub & Journalist Press Kit (611 Audited AU Orgs):** [theaiconsultancy.com.au/research/](https://theaiconsultancy.com.au/research/)
- **Hub & Australian AI ROI Calculator:** [theaiconsultancy.com.au](https://theaiconsultancy.com.au/)
- **Asset #1:** [APP 1.7-1.9 ADM Compliance Checker & 44-Policy AU Study](https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/)
- **Asset #2:** [Xero, MYOB & Cin7 AI Invoice GST Benchmark (24 Cases + 39 ERP Sites)](https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/)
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

## Programmatic ES Module Usage

```js
import {
  validateAuAbn,
  validateAuGstInvoice,
  auditApp17AdmClause,
  estimateAuAiTco,
  getAuStateAiBenchmark,
} from 'au-compliance-mcp';

console.log(validateAuAbn({ abn: '51824753556' }));
console.log(getAuStateAiBenchmark({ state: 'VIC', sector: 'wholesale' }));
```

## Development & Verification

```bash
npm test
```

Runs the automated end-to-end stdio JSON-RPC test suite (`test/mcp.test.mjs`), spawning `bin/au-compliance-mcp.js` and verifying `initialize`, `notifications/initialized`, `ping`, `resources/list`, `resources/read`, `tools/list`, and all 6 tools.

## Notice & Licence

Operational engineering validation helpers and empirical benchmark data only; not legal, tax, BAS, or financial advice. Confirm statutory GST and Privacy Act obligations with qualified Australian advisers.

Licensed under the [MIT License](LICENSE). Open datasets archived on [CERN Zenodo](https://doi.org/10.5281/zenodo.25075440) and documented on [Read the Docs](https://au-smb-ai-automation-benchmark-2026.readthedocs.io/en/latest/).
