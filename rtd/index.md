# au-compliance-mcp (v1.4.0, MIT)

Zero-dependency **Model Context Protocol (MCP)** server available both as an offline stdio package (`npx -y au-compliance-mcp`) and as a zero-auth hosted Streamable HTTP endpoint (`https://theaiconsultancy.com.au/api/mcp`), backed by 740 audited Australian organisations across 14 empirical studies and 8 static CSV/JSON open datasets, published by [The AI Consultancy Australia](https://theaiconsultancy.com.au/).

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

## Eight Built-In Australian Tools

1. `validate_au_abn`: Official ATO weighted Modulus-89 11-digit ABN checksum validator with formatted output and OCR / 47% No-ABN PAYG withholding diagnostics.
2. `validate_au_gst_invoice`: ATO GST Act 1999 s 29-70 tax invoice validator and line-level mixed taxable / GST-free / input-taxed / import-GST checker catching naive `Total / 11` overclaim errors.
3. `audit_app_17_adm_clause`: Audits a privacy policy snippet against Australian Privacy Act APP 1.7-1.9 Automated Decision-Making rules (commenced 10 December 2026) and APP 8 overseas disclosures across 358 audited AU policies.
4. `check_au_ai_laws`: Maps active Australian AI laws and regulatory duties as at 17 December 2026 across 9 regimes (Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, Part IIIC NDB, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, TIA Act call recording, APRA CPS 230, TGA 10 Nov 2026 CDSS Sch 4 Pt 2 item 2.15, and National AI Centre Essential AI Practices).
5. `estimate_au_ai_tco`: 3-year Australian AI automation TCO and vendor lock-in estimator comparing rented Zapier, Make, n8n, or GoHighLevel retainers against client-owned Australian cloud code.
6. `get_au_state_ai_benchmark`: Jurisdiction-level ABS 8165.0 June 2026 active business counts (`2,814,778` firms), YoY growth %, 4-year survival %, and state public-sector AI governance links (`NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, `ALL`).
7. `get_au_sector_ai_benchmark`: Industry-vertical empirical studies across 13 Australian sectors (740 readable organisations from 1,034 checked URLs), including APRA CPS 230 financial services and manufacturing.
8. `get_au_open_dataset_manifest`: Returns canonical CSV/JSON download URLs, row counts, byte sizes, MIT/CC-BY-4.0 licences, and SHA-256 checksums for all 8 static Australian open datasets.

## Static Open Datasets, Public APIs & Interactive Buyer Calculators

- MCP Server & Public Zero-Auth JSON APIs (`/api/mcp`, 5 `/api/v1/*` routes incl. `/api/v1/ai-laws`): [theaiconsultancy.com.au/mcp-server/](https://theaiconsultancy.com.au/mcp-server/)
- Open Data Catalog (8 CSV/JSON Datasets + SHA-256 Manifest): [theaiconsultancy.com.au/datasets/](https://theaiconsultancy.com.au/datasets/)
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

## 18 December 2026 Australian AI Governance, Open Data & Pricing Release (v1.4.0)

- [Free Streamable HTTP MCP Server & Public JSON API (/mcp-server/)](https://theaiconsultancy.com.au/mcp-server/) - zero-auth read-only Australian compliance endpoint (`POST https://theaiconsultancy.com.au/api/mcp`, 6 tools + 3 resources) and 5 public `/api/v1/*` CORS JSON routes including `/api/v1/ai-laws`.
- [AI Laws & Regulation in Australia (Dec 2026 Mapper)](https://theaiconsultancy.com.au/ai-laws-australia/): Free browser-local statutory applicability mapper covering Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, APRA CPS 230, TGA 10 Nov CDSS guidance and Essential AI Practices.
- [Australian Workplace AI Policy & Decision Register Generator (/workplace-ai-policy-template-australia/)](https://theaiconsultancy.com.au/workplace-ai-policy-template-australia/) - browser-local editable policy (.md/.txt/print), formula-safe AI Decision Register (.csv), and separate APP 1.7-1.9 public disclosure draft.
- [Day-7 APP 1.7-1.9 One-Week Tracker (Dataset #8)](https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/#week-1-tracker): Reproducible 17 December 2026 check of 37 screened major Australian privacy policies (84% ADM wording, 5% [2/37] explicit APP 1.7-1.9 citation, 19% [6/31] AU customer review routes, 39% [12/31] broad review/oversight; corrected 18 Dec 2026) with open [CSV](https://theaiconsultancy.com.au/datasets/au-app17-week1-tracker-2026-12-17.csv) and [JSON](https://theaiconsultancy.com.au/datasets/au-app17-week1-tracker-2026-12-17.json).
- [Microsoft 365 Copilot Pricing Australia Calculator](https://theaiconsultancy.com.au/microsoft-copilot-pricing-australia/): Native AUD seat cost, ATO half-cent upward 10% GST rounding, SharePoint oversharing and Bing web-search DPA guide.
- [Open Australian AI Datasets Catalog (/datasets/)](https://theaiconsultancy.com.au/datasets/) - 8 static CSV/JSON benchmark datasets (16 files) with SHA-256 checksums under MIT / CC BY 4.0.
- [Machine-Readable Full Reference (llms-full.txt)](https://theaiconsultancy.com.au/llms-full.txt)
