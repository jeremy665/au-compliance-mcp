# au-compliance-mcp (v1.0.0, MIT)

Zero-dependency **Model Context Protocol (MCP)** JSON-RPC 2.0 stdio server for Australian business compliance and empirical AI benchmarks, published by [The AI Consultancy Australia](https://theaiconsultancy.com.au/).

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

## Five Built-In Australian Tools

1. `validate_au_abn`: Official ATO weighted Modulus-89 11-digit ABN checksum validator with formatted output and OCR / 47% No-ABN PAYG withholding diagnostics.
2. `validate_au_gst_invoice`: ATO GST Act 1999 s 29-70 tax invoice validator and line-level mixed taxable / GST-free / input-taxed / import-GST checker catching naive `Total / 11` overclaim errors.
3. `audit_app_17_adm_clause`: Audits a privacy policy snippet against Australian Privacy Act APP 1.7-1.9 Automated Decision-Making rules (commenced 10 December 2026) and APP 8 overseas disclosures.
4. `estimate_au_ai_tco`: 3-year Australian AI automation TCO and vendor lock-in estimator comparing rented Zapier, Make, n8n, or GoHighLevel retainers against client-owned Australian cloud code.
5. `get_au_state_ai_benchmark`: Exact ABS 8165.0 June 2026 active business counts, YoY growth %, 4-year survival %, state public-sector AI governance links (`NSW`, `VIC`, `QLD`, `WA`, `SA`, `TAS`, `ACT`, `NT`, `ALL`), and December 2026 empirical AU sector benchmarks.

## Companion Interactive Australian Benchmarks (Assets #1 to #8)

- Hub & ROI Calculator: [theaiconsultancy.com.au](https://theaiconsultancy.com.au/)
- Asset #1: [APP 1.7-1.9 ADM Compliance Checker](https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/)
- Asset #2: [Xero, MYOB & Cin7 AI Invoice GST Benchmark](https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/)
- Asset #3: [AI Automation Agency 3-Year TCO & Lock-In Benchmark](https://theaiconsultancy.com.au/ai-automation-agency-tco-lockin-benchmark-australia/)
- Asset #4: [NDIS & Healthcare AI Privacy Benchmark](https://theaiconsultancy.com.au/ndis-healthcare-ai-privacy-benchmark-australia/)
- Asset #5: [Australian Law & Accounting AI Confidentiality & APES 110 Benchmark](https://theaiconsultancy.com.au/legal-accounting-ai-confidentiality-benchmark-australia/)
- Asset #6: [Australian Construction, Civil & Trades AI Quoting Benchmark](https://theaiconsultancy.com.au/construction-trades-ai-quoting-benchmark-australia/)
- Asset #7: [Australian Supply Chain, Freight & Mining AI ERP Benchmark](https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/)
- Asset #8: [Australian B2B Wholesale, Foodservice & E-Commerce AI Order Entry Benchmark](https://theaiconsultancy.com.au/wholesale-ecommerce-ai-order-benchmark-australia/)

## Permanent Research & Package Links

- npm Package: [npmjs.com/package/au-compliance-mcp](https://www.npmjs.com/package/au-compliance-mcp)
- GitHub Repository: [github.com/jeremy665/au-compliance-mcp](https://github.com/jeremy665/au-compliance-mcp)
- Open Australian Benchmark Archive (CERN Zenodo Concept DOI): [doi.org/10.5281/zenodo.25075440](https://doi.org/10.5281/zenodo.25075440)
