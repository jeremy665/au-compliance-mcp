# au-compliance-mcp (v1.5.0, MIT)

Zero-dependency **Model Context Protocol (MCP)** server available both as a stdio package (`npx -y au-compliance-mcp`) and as a zero-auth hosted Streamable HTTP endpoint (`https://theaiconsultancy.com.au/api/mcp`), backed by 740 audited Australian organisations across 14 empirical studies, the 169-org Automated Decision Review Register, the 20-department QLD Government SME Payment Benchmark, the 46-agency Federal Government AI Transparency Register, and 11 static CSV/JSON open datasets, published by [The AI Consultancy Australia](https://theaiconsultancy.com.au/).

- Full MCP Server, Public JSON API (`/api/v1/*`) & Browser Playground: [theaiconsultancy.com.au/mcp-server/](https://theaiconsultancy.com.au/mcp-server/)
- Extended LLM Reference (`llms-full.txt`): [theaiconsultancy.com.au/llms-full.txt](https://theaiconsultancy.com.au/llms-full.txt)

## Configuration (`npx -y au-compliance-mcp`)

Add to Claude Desktop, Cursor, or Windsurf:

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

## Eleven Built-In Australian Tools

1. `validate_au_abn`: Official ATO weighted Modulus-89 11-digit ABN checksum validator with formatted output and OCR / 47% No-ABN PAYG withholding diagnostics.
2. `validate_au_gst_invoice`: ATO GST Act 1999 s 29-70 tax invoice validator and line-level mixed taxable / GST-free / input-taxed / import-GST checker catching naive `Total / 11` overclaim errors.
3. `audit_app_17_adm_clause`: Audits a privacy policy snippet against Australian Privacy Act APP 1.7-1.9 Automated Decision-Making rules (commenced 10 December 2026) and APP 8 overseas disclosures across 358 audited AU policies.
4. `check_au_ai_laws`: Maps active Australian AI laws and regulatory duties as at 17 December 2026 across 9 regimes (Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, Part IIIC NDB, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, TIA Act call recording, APRA CPS 230, TGA 10 Nov 2026 CDSS Sch 4 Pt 2 item 2.15, and National AI Centre Essential AI Practices).
5. `estimate_au_ai_tco`: 3-year Australian AI automation TCO and vendor lock-in estimator comparing rented Zapier, Make, n8n, or GoHighLevel retainers against client-owned Australian cloud code.
6. `get_au_state_ai_benchmark`: Jurisdiction-level ABS 8165.0 June 2026 active business counts (`2,814,778` firms), YoY growth %, 4-year survival %, and state public-sector AI governance links (`NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, `ALL`).
7. `get_au_sector_ai_benchmark`: Industry-vertical empirical studies across 13 Australian sectors (740 readable organisations from 1,034 checked URLs), including APRA CPS 230 financial services and manufacturing.
8. `get_au_open_dataset_manifest`: Returns canonical CSV/JSON download URLs, row counts, byte sizes, MIT/CC-BY-4.0 licences, and SHA-256 checksums for the offline manifest of static Australian open datasets.
9. `lookup_au_adm_register`: Read-only proxy for `GET /api/v1/adm-register` covering 169 manually verified Australian privacy policies across 7 sectors (observed 19 Dec 2026, CC-BY-4.0). Also exposed as MCP resource `tac://adm-register/australia-2026`.
10. `lookup_qld_gov_payments`: Read-only proxy for `GET /api/v1/qld-payments` covering 20 active Queensland Government departments and 815,275 small-business invoices from `data.qld.gov.au` (CC-BY-4.0). Also exposed as MCP resource `tac://qld-payments/australia-2026`.
11. `lookup_au_fed_gov_ai`: Read-only proxy for `GET /api/v1/gov-ai-transparency` covering 46 manually verified Commonwealth agency AI Transparency Statements under DTA Standard v2.2 (observed 19 Dec 2026, CC-BY-4.0). Also exposed as MCP resource `tac://fed-gov-ai/australia-2026`.

## Static Open Datasets, Public APIs & Interactive Buyer Calculators

- MCP Server & Public Zero-Auth JSON APIs (`/api/mcp`, 8 `/api/v1/*` routes incl. `/api/v1/gov-ai-transparency`): [theaiconsultancy.com.au/mcp-server/](https://theaiconsultancy.com.au/mcp-server/)
- Open Data Catalog (11 CSV/JSON Datasets, 22 Files): [theaiconsultancy.com.au/datasets/](https://theaiconsultancy.com.au/datasets/)
- AI Receptionist Australia (Missed-Call & State Call-Recording Consent Planner): [theaiconsultancy.com.au/ai-receptionist-australia/](https://theaiconsultancy.com.au/ai-receptionist-australia/)
- National Research Hub (14 Studies, 740 Audited AU Organisations): [theaiconsultancy.com.au/research/](https://theaiconsultancy.com.au/research/)
- Claude Pricing Australia (AUD, 10% GST & APP 8 Calculator): [theaiconsultancy.com.au/claude-pricing-australia/](https://theaiconsultancy.com.au/claude-pricing-australia/)
- ChatGPT Pricing Australia (AUD Business/Enterprise & APP 8 Calculator): [theaiconsultancy.com.au/chatgpt-pricing-australia/](https://theaiconsultancy.com.au/chatgpt-pricing-australia/)
- AI Agents Australia (Delegated Authority & Governance Planner): [theaiconsultancy.com.au/ai-agents-australia/](https://theaiconsultancy.com.au/ai-agents-australia/)
- AI Consulting Sydney & NSW: [theaiconsultancy.com.au/ai-consulting-sydney/](https://theaiconsultancy.com.au/ai-consulting-sydney/)
- Hub & ROI Calculator: [theaiconsultancy.com.au](https://theaiconsultancy.com.au/)

## Companion Interactive Sector Benchmarks (Assets #1 to #14)

- Asset #1: [APP 1.7-1.9 ADM Compliance Checker & 16 Dec APP 1.8 Substance Study](https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/)
- Asset #2: [Xero, MYOB & Cin7 AI Invoice GST Benchmark](https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/)
- Asset #3: [AI Automation Agency 3-Year TCO & Lock-In Benchmark](https://theaiconsultancy.com.au/ai-automation-agency-tco-lockin-benchmark-australia/)
- Asset #4: [NDIS & Healthcare AI Privacy Benchmark](https://theaiconsultancy.com.au/ndis-healthcare-ai-privacy-benchmark-australia/)
- Asset #5: [Australian Law & Accounting AI Confidentiality & APES 110 Benchmark](https://theaiconsultancy.com.au/legal-accounting-ai-confidentiality-benchmark-australia/)
- Asset #6: [Australian Construction, Civil & Trades AI Quoting Benchmark](https://theaiconsultancy.com.au/construction-trades-ai-quoting-benchmark-australia/)
- Asset #7: [Australian Supply Chain, Freight & Mining AI ERP Benchmark](https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/)
- Asset #8: [Australian B2B Wholesale, Foodservice & E-Commerce AI Order Entry Benchmark](https://theaiconsultancy.com.au/wholesale-ecommerce-ai-order-benchmark-australia/)
- Asset #9: [Australian State-by-State AI Adoption & ABS 8165.0 Benchmark](https://theaiconsultancy.com.au/australia-state-ai-adoption-benchmark-2026/)
- Asset #10: [Real Estate, Strata & PropTech AI Privacy Benchmark](https://theaiconsultancy.com.au/real-estate-strata-ai-privacy-benchmark-australia/)
- Asset #11: [Retail, Hospitality & Award Payroll AI Benchmark](https://theaiconsultancy.com.au/retail-hospitality-payroll-ai-benchmark-australia/)
- Asset #12: [Universities, TAFE & RTO AI Governance Benchmark](https://theaiconsultancy.com.au/education-tafe-rto-ai-governance-benchmark-australia/)
- Asset #13: [Financial Services & APRA CPS 230 AI Governance Benchmark](https://theaiconsultancy.com.au/financial-services-apra-cps230-ai-benchmark-australia/)
- Asset #14: [Manufacturing, Agribusiness & Food Processing AI Benchmark](https://theaiconsultancy.com.au/manufacturing-agribusiness-ai-benchmark-australia/)

## Permanent Research & Package Links

- npm Package: [npmjs.com/package/au-compliance-mcp](https://www.npmjs.com/package/au-compliance-mcp)
- GitHub Repository: [github.com/jeremy665/au-compliance-mcp](https://github.com/jeremy665/au-compliance-mcp)
- Open Australian Benchmark Archive (CERN Zenodo Concept DOI): [doi.org/10.5281/zenodo.25075440](https://doi.org/10.5281/zenodo.25075440)

## 19 December 2026 Release (v1.5.0)

- [Australian Automated Decision Review Register (/automated-decision-register-australia/)](https://theaiconsultancy.com.au/automated-decision-register-australia/): Day-9 check of 169 manually verified Australian privacy policies across 7 sectors (370 URLs checked, CC-BY-4.0), exposed via `lookup_au_adm_register`, `GET /api/v1/adm-register`, and `tac://adm-register/australia-2026`. Only 3 of 169 cite APP 1.7-1.9 by number; 0 of 16 super funds express a human-review route; 0 of 11 universities state an external human-review route. Privacy Act APP 1.7-1.9 imposes conditional transparency duties (APP 1.8) and does not create a standalone human-review right.
- [Queensland Government On-Time SME Payment Benchmark (/qld-government-sme-payment-benchmark/)](https://theaiconsultancy.com.au/qld-government-sme-payment-benchmark/): Official `data.qld.gov.au` open-data synthesis (CC-BY-4.0) across 20 active departments and 815,275 small-business invoices (FY 2024-25 to FY 2026-27 Q1), exposed via `lookup_qld_gov_payments`, `GET /api/v1/qld-payments`, and `tac://qld-payments/australia-2026`. A$648.56M paid late (11.89%), yet only A$11,129.64 penalty interest across 26 claims (14 of 20 departments paid $0).
- [Australian Federal Government AI Transparency Register (/australian-government-ai-transparency-register/)](https://theaiconsultancy.com.au/australian-government-ai-transparency-register/): Manual full-text audit of 46 live Commonwealth agency AI Transparency Statements under DTA Standard v2.2 (168 agencies checked, 40,249 words audited verbatim, observed 19 Dec 2026, CC-BY-4.0), exposed via `lookup_au_fed_gov_ai`, `GET /api/v1/gov-ai-transparency`, and `tac://fed-gov-ai/australia-2026`.
- [Free Streamable HTTP MCP Server & Public JSON API (/mcp-server/)](https://theaiconsultancy.com.au/mcp-server/) - 9 hosted MCP tools + 6 `tac://` resources (`POST https://theaiconsultancy.com.au/api/mcp`) and 8 zero-auth `/api/v1/*` CORS JSON routes.
- [Open Australian AI Datasets Catalog (/datasets/)](https://theaiconsultancy.com.au/datasets/) - 11 static CSV/JSON benchmark datasets (22 files) with SHA-256 checksums under MIT / CC BY 4.0.
- [Machine-Readable Full Reference (llms-full.txt)](https://theaiconsultancy.com.au/llms-full.txt)
