// Zero-dependency Model Context Protocol (MCP) JSON-RPC 2.0 stdio server
// Compatible with MCP spec 2024-11-05 and 2025-03-26 (newline-delimited JSON framing).
// Published under MIT by The AI Consultancy Australia (https://theaiconsultancy.com.au/).

import {
  ABS_NATIONAL_SNAPSHOT_JUN_2026,
  AU_ASSETS_INDEX,
  AU_OPEN_DATASETS_MANIFEST_DEC_2026,
  AU_REGISTER_SNAPSHOTS_DEC_2026,
  AU_SECTOR_STUDIES_DEC_2026,
  AU_STATES_BENCHMARK_2026,
} from './data.js';
import {
  AI_LAWS_VERIFIED_DATE,
  AU_AI_LAWS_STATIC_TABLE,
  LAW_DECISION_USES,
  LAW_OVERSEAS_MODES,
  LAW_PHONE_MODES,
  LAW_SECTORS,
  LAW_TURNOVER_TIERS,
  LAW_WORKPLACE_MODES,
} from './ai-laws-au.js';
import {
  CREDIT_LICENSEES_INPUT_SCHEMA,
  LARGE_CHARITIES_INPUT_SCHEMA,
  auditApp17AdmClause,
  checkAuAiLaws,
  estimateAuAiTco,
  getAuOpenDatasetManifest,
  getAuSectorAiBenchmark,
  getAuStateAiBenchmark,
  lookupAuAdmRegister,
  lookupAuAfsLicensees,
  lookupAuAusTenderAi,
  lookupAuCreditLicensees,
  lookupAuFedGovAi,
  lookupAuLargeCharities,
  lookupAuPublicCbcTax,
  lookupAuQldDigitalProjects,
  lookupAuRdTaxIncentive,
  lookupAuWgeaEmployers,
  lookupQldGovPayments,
  validateAuAbn,
  validateAuGstInvoice,
} from './tools.js';

export const SERVER_INFO = {
  name: 'au-compliance-mcp',
  version: '1.9.0',
};

export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-03-26', '2024-11-05'];

export const TOOL_DEFINITIONS = [
  {
    name: 'validate_au_abn',
    description: 'Validate an 11-digit Australian Business Number (ABN) using the official ATO weighted Modulus-89 checksum, returning formatted ABN output (XX XXX XXX XXX) and OCR / 47% No-ABN withholding edge-case diagnostics.',
    annotations: {
      title: 'Validate Australian ABN (ATO Mod-89)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        abn: {
          type: 'string',
          description: 'Raw ABN string with or without spaces/hyphens (e.g. "51 824 753 556").',
        },
      },
      required: ['abn'],
      additionalProperties: false,
    },
  },
  {
    name: 'validate_au_gst_invoice',
    description: 'Validate an Australian tax invoice, credit note, RCTI, or PO against ATO GST Act 1999 s 29-70 rules, ATO Mod-89 ABN checksum, GSTR 2000/17 A$0.05 rounding tolerance, and line-level mixed taxable/GST-free/input-taxed/import-GST math (detecting naive Total/11 overclaim errors).',
    annotations: {
      title: 'Validate Australian GST Tax Invoice (s 29-70)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        supplierAbn: { type: 'string', description: 'Supplier 11-digit Australian Business Number.' },
        docType: { type: 'string', enum: ['tax_invoice', 'credit_note', 'rcti', 'purchase_order'], default: 'tax_invoice' },
        stack: { type: 'string', enum: ['xero', 'myob', 'cin7', 'multi_xero'], default: 'xero' },
        lines: {
          type: 'array',
          description: 'Optional line-level breakdown for mixed GST / GST-free / input-taxed / BAS-excluded / 100%-GST import supplies.',
          items: {
            type: 'object',
            properties: {
              description: { type: 'string' },
              amountExGst: { type: 'number' },
              quantity: { type: 'number' },
              unitPriceExGst: { type: 'number' },
              taxType: { type: 'string', enum: ['taxable', 'gst_free', 'input_taxed', 'bas_excluded', 'import_gst_only'] },
            },
          },
        },
        taxableExGst: { type: 'number', description: 'Summary taxable lines amount ex-GST (used if lines[] omitted).' },
        gstFreeTotal: { type: 'number', description: 'Summary GST-free lines amount (0% GST).' },
        inputTaxedTotal: { type: 'number', description: 'Summary input-taxed supplies amount (0% GST).' },
        basExcludedTotal: { type: 'number', description: 'Summary BAS-excluded amount (e.g. stamp duty/government fees).' },
        importGstLine: { type: 'number', description: '100%-GST ATO import customs entry line amount.' },
        statedGst: { type: 'number', description: 'Total GST printed on the supplier document.' },
        statedTotal: { type: 'number', description: 'Total inc-GST printed on the supplier document.' },
        buyerIdentityPresent: { type: 'boolean', description: 'Whether buyer entity name or ABN is present (mandatory >= A$1,000 inc-GST under s 29-70).', default: true },
        invoiceNumber: { type: 'string', description: 'Supplier invoice number for duplicate normalisation check.' },
        knownDuplicateInvoiceNumber: { type: 'string', description: 'Optional existing invoice number to test fuzzy duplicate collision.' },
        poVariancePct: { type: 'number', description: 'Optional PO price variance percentage (>2% triggers quarantine).' },
        uomMismatch: { type: 'boolean', description: 'Whether a carton vs each unit-of-measure mismatch was detected.' },
      },
      additionalProperties: true,
    },
  },
  {
    name: 'audit_app_17_adm_clause',
    description: 'Audit an Australian privacy policy snippet against Privacy Act 1988 (Cth) APP 1.7-1.9 Automated Decision-Making disclosure rules (commenced 10 December 2026) and APP 8 overseas disclosure controls, benchmarked against our Dec 2026 empirical AU studies.',
    annotations: {
      title: 'Audit Privacy Act APP 1.7-1.9 ADM & APP 8 Clause',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        policyText: { type: 'string', description: 'Privacy policy text or ADM/AI disclosure snippet to audit.' },
        organisationName: { type: 'string', description: 'Optional Australian organisation name for customised draft template.' },
        sector: { type: 'string', description: 'Optional sector for benchmark comparison (general, health, ndis, legal, accounting).' },
        usesPersonalInfoForDecisions: { type: 'boolean', default: true },
      },
      required: ['policyText'],
      additionalProperties: false,
    },
  },
  {
    name: 'estimate_au_ai_tco',
    description: 'Model 3-year Australian AI automation Total Cost of Ownership (AUD) and exit lock-in penalty comparing a rented agency/Zapier/Make/n8n/GoHighLevel retainer against a client-owned Australian cloud tenant.',
    annotations: {
      title: 'Estimate 3-Year Australian AI Automation TCO',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        platform: { type: 'string', enum: ['zapier', 'make', 'n8n_cloud', 'ghl_agency'], default: 'zapier' },
        workflows: { type: 'number', default: 3 },
        monthlyRuns: { type: 'number', default: 15000 },
        opsPerRun: { type: 'number', default: 8 },
        agencySetupAud: { type: 'number', default: 7500 },
        agencyRetainerAud: { type: 'number', default: 2400 },
        customBuildAud: { type: 'number', default: 22000 },
        customCloudMonthlyAud: { type: 'number', default: 240 },
        customAnnualTuningAud: { type: 'number', default: 3600 },
        checks: {
          type: 'object',
          properties: {
            writtenIp: { type: 'boolean' },
            clientTenant: { type: 'boolean' },
            privacyZdr: { type: 'boolean' },
            humanGate: { type: 'boolean' },
            cleanExit: { type: 'boolean' },
            transparentScope: { type: 'boolean' },
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_au_state_ai_benchmark',
    description: 'Use for jurisdiction-level Australian state/territory statistics: returns exact ABS 8165.0 (June 2026) actively trading business counts, YoY growth %, 4-year survival %, and official state/territory public-sector AI governance policies for NSW, VIC, QLD, WA, SA, TAS, ACT, NT, or ALL. For industry-vertical empirical AI studies (e.g. banking, manufacturing, healthcare), use get_au_sector_ai_benchmark instead.',
    annotations: {
      title: 'Get Australian State ABS 8165.0 & Public-Sector AI Policy',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        state: {
          type: 'string',
          description: 'Australian state/territory code (NSW, VIC, QLD, WA, SA, TAS, ACT, NT), full name, or ALL for national snapshot.',
          default: 'ALL',
        },
        sector: {
          type: 'string',
          description: 'Optional sector filter to accompany state demography (adm, agencies, health, ndis, legal, accounting, construction, supply-chain, mining, wholesale, property, strata, retail, hospitality, payroll, education, finance, cps230, manufacturing, agribusiness, all).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_au_sector_ai_benchmark',
    description: 'Use for industry-vertical empirical benchmarks across 13 Australian sector studies (740 readable AU organisations from 1,034 checked URLs + 24 ATO invoice fixtures, updated 16 December 2026), covering Financial Services/APRA CPS 230, Manufacturing/Agribusiness, Property/Strata, Retail/Hospitality Payroll, Universities/TAFE/RTOs, Health/NDIS, Legal/Accounting, Construction, Supply Chain/Mining, Wholesale, Agencies, Accounting/ERP, and Privacy Act APP 1.7-1.9 ADM. For state/territory ABS 8165.0 business counts and government AI policies, use get_au_state_ai_benchmark instead.',
    annotations: {
      title: 'Get Australian Industry-Sector AI Governance Benchmark (740 Orgs)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        sector: {
          type: 'string',
          description: 'Industry sector keyword (all, adm, agencies, health, ndis, legal, accounting, xero, construction, supply-chain, mining, wholesale, property, strata, retail, hospitality, payroll, education, university, tafe, rto, finance, banking, mortgage, cps230, manufacturing, agribusiness).',
          default: 'all',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_au_open_dataset_manifest',
    description: 'Get download URLs, SHA-256 checksums, row counts, byte sizes and licences for 19 open Australian datasets. The offline manifest covers 38 CSV/JSON files at theaiconsultancy.com.au/datasets/ as of 20 December 2026.',
    annotations: {
      title: 'Get Australian Open CSV/JSON Dataset Manifest & SHA-256 Checksums',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        datasetId: {
          type: 'string',
          description: 'Optional dataset ID or keyword filter (e.g. "app18", "week1", "invoice", "demography", "agency", "national", or "all").',
          default: 'all',
        },
        format: {
          type: 'string',
          enum: ['all', 'csv', 'json'],
          description: 'Optional file encoding filter ("all", "csv", or "json").',
          default: 'all',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'check_au_ai_laws',
    description: 'Map active Australian AI laws and regulatory duties as at 17 December 2026 (National AI Plan, Essential AI Practices, Privacy Act ss 6D-6E, APP 1.7-1.9, APP 8, Part IIIC NDB, ACL s 18 / ASIC Act s 12DA, Fair Work consultation, APRA CPS 230, TGA 10 Nov 2026 CDSS Sch 4 Pt 2 item 2.15 and federal/state call-recording acts). Operational engineering readiness map only, not legal advice.',
    annotations: {
      title: 'Map Active Australian AI Laws & Regulatory Duties (Dec 2026)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        turnover_tier: { type: 'string', enum: Object.keys(LAW_TURNOVER_TIERS), description: 'Privacy Act s 6D turnover/carve-out tier.' },
        sector: { type: 'string', enum: Object.keys(LAW_SECTORS), description: 'Australian industry sector.' },
        ai_decision_use: { type: 'string', enum: Object.keys(LAW_DECISION_USES), description: 'How AI uses personal information in decisions.' },
        phone_recording: { type: 'string', enum: Object.keys(LAW_PHONE_MODES), description: 'Whether AI voice receptionists or call recording are used.' },
        overseas_data: { type: 'string', enum: Object.keys(LAW_OVERSEAS_MODES), description: 'Cross-border processing or consumer-AI control state.' },
        workplace_use: { type: 'string', enum: Object.keys(LAW_WORKPLACE_MODES), description: 'Workplace HR/rostering/monitoring or clinical scribe/CDSS scope.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_adm_register',
    description: 'Search 167 individually checked Australian privacy policies across 7 sectors (observed 19 Dec 2026, Day 9 after Privacy Act APP 1.7-1.9 commencement: 117 active operational ADM, 11 non-use, 26/117 express AU customer review [21 explicit human + 5 review-request route], 19/117 AU query [incl. P&N Bank], 23/117 internal oversight only, 0/16 super funds express review; ANU expressly covered by Commonwealth Privacy Act) for observable ADM disclosures and explicit APP 1.7-1.9 citations. Read-only proxy for GET /api/v1/adm-register (CC-BY-4.0), not legal advice.',
    annotations: {
      title: 'Query Australian Automated Decision Review Register (167 Orgs)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional organisation, decision type or keyword search (e.g. Finder, Hostplus, RMIT, Flight Centre).' },
        sector: { type: 'string', description: 'Optional sector filter (e.g. Superannuation, Banking, Insurance, Education).' },
        tier: {
          type: 'string',
          enum: ['customer_au_review', 'customer_au_query', 'internal_oversight_only', 'overseas_or_conditional', 'none_observed'],
          description: 'Optional review pathway tier filter.',
        },
        explicit_app17: { type: 'boolean', description: 'When true, return only organisations explicitly citing APP 1.7-1.9 by number.' },
        limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Maximum records to return (default 25, max 200).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_qld_gov_payments',
    description: 'Query official Queensland Government Open Data (data.qld.gov.au, CC-BY-4.0) across 20 active departments and 815,275 small-business invoices (FY 2024-25 to FY 2026-27 Q1; 96,923 late worth A$648.56M). August 2025 policy covers registered small businesses (fewer than 20 employees) for eligible invoices of any value, with written-claim penalty interest at the fixed 12.43% p.a. FY 2026-27 QRO unpaid tax interest rate (independent of financing rate) and A$20 GST-ex minimum. Read-only proxy for GET /api/v1/qld-payments.',
    annotations: {
      title: 'Query Queensland Government On-Time SME Payment Benchmark (20 Depts)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional department name search (e.g. Transport, Health, Education, Housing, Treasury, Police, Fire).' },
        sort: {
          type: 'string',
          enum: ['late_value_desc', 'late_rate_desc', 'late_rate_asc', 'mean_days_desc', 'invoices_desc', 'penalty_desc'],
          description: 'Optional sort order (default late_value_desc).',
        },
        include_quarters: { type: 'boolean', description: 'When true, include quarter-by-quarter records for matching departments.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_fed_gov_ai',
    description: 'Search 46 individually checked Australian Commonwealth agency AI Transparency Statements across 13 PGPA portfolio groups (observed 19 Dec 2026 under 12 DTA Standard v2.2 mandatory content, language, publication, and maintenance checks incl. defence_nic scope; 34 named / 12 not named on-page Accountable Official role titles; 24/46 restrict or state no autonomous decision AI; DTA scorer treats global menu link as optional and defaults absent/null/empty entityScope to unverified; 40,249 words audited verbatim, CC-BY-4.0). Read-only proxy for GET /api/v1/gov-ai-transparency.',
    annotations: {
      title: 'Query Australian Federal Government AI Transparency Register (46 Agencies)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional agency, AI tool or keyword search (e.g. ATO, Finance, Claude, DeepSeek, Census, eSafety).' },
        portfolio: { type: 'string', description: 'Optional Commonwealth portfolio filter (e.g. Treasury, Attorney-General, Health, Finance).' },
        adm_stance: {
          type: 'string',
          enum: ['used_with_oversight', 'explicitly_not_used_for_decisions', 'exploratory_only', 'not_addressed'],
          description: 'Optional automated decision-making stance filter.',
        },
        public_facing: { type: 'boolean', description: 'When true, return only agencies disclosing public-facing AI.' },
      },
      required: [],
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_austender_ai',
    description: 'Search 134 audited Commonwealth AI and automation-related contract notices (reviewed from 111,423 AusTender OCDS notices, 1 Jan 2025 to 19 Dec 2026, CC-BY; RMG 423 reported maximum contract values; GRDC prescribed under PGPA Rule s 30; 3 verbatim Anthropic PBC vs 2 ASD Anthropic Team T1; Nous Group in au_large_corp_and_resellers; 59 AU private/specialist [52 firms]; 7/6/4 Copilot split; 12 Appendix A exemptions restored [25 recorded, 35 blank]; +15.95% net / +81.52% amended subset). Read-only proxy for GET /api/v1/austender-ai-spend.',
    annotations: {
      title: 'Query Australian Federal Government AI Contracts (AusTender 2025-2026)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional agency, supplier, CN ID or description search (e.g. Defence, CSIRO, McKinsey, Copilot).' },
        method: { type: 'string', enum: ['open', 'limited'], description: 'Optional procurement method filter.' },
        supplier_rollup: {
          type: 'string',
          enum: ['au_smes_and_specialists', 'big4_global_and_multinational', 'govt_universities_and_nonprofit', 'au_large_corp_and_resellers', 'overseas_specialist_other'],
          description: 'Optional supplier group filter.',
        },
        category: {
          type: 'string',
          enum: ['ai_delivery_and_engineering', 'ai_talent_and_labour_hire', 'ai_strategy_governance_and_research', 'ai_software_and_licenses', 'ai_training_and_uplift', 'rpa_and_intelligent_automation'],
          description: 'Optional AI spend category filter.',
        },
        limit: { type: 'integer', minimum: 1, maximum: 150, description: 'Maximum contracts to return (default 25, max 150).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_qld_digital_projects',
    description: 'Search all 133 named Queensland Government Digital Projects Dashboard initiatives across 21 active departments (15 reporting + 6 nil returns; data.qld.gov.au, 19 CC-BY-4.0, QH CC-BY-3.0-AU, DPI Other Open) with Active (129, A$2.24B) vs Closed (4, A$336.2M) strictly separated, QH blank-cell variance caveat, governance anomalies, and 0/133 explicit AI disclosure audit. Read-only proxy for GET /api/v1/qld-digital-projects.',
    annotations: {
      title: 'Query Queensland Government Digital & IT Projects (133 Initiatives)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional search text matching initiative, department, category or forensic note (e.g. ieMR, Smart Ticketing, FRaMES, B2E, Firewall, ReefScan).' },
        dept: { type: 'string', description: 'Optional department code filter (e.g. QH, DTMR, DE, DJ, DHPW, DPI, QT, QCS, DCSODSFB, DETSI).' },
        stage: { type: 'string', enum: ['Delivery', 'Initiate', 'Paused', 'Closed'], description: 'Optional initiative stage filter.' },
        status: { type: 'string', enum: ['G', 'A', 'R'], description: 'Optional traffic-light status filter.' },
        active_only: { type: 'boolean', description: 'When true, exclude the 4 Closed QH initiatives and return active in-flight projects only (129).' },
        ai_tier: {
          type: 'string',
          enum: ['none', 'division_only', 'workflow_automation', 'adjacent_detection_gpu_cds', 'data_analytics_platform', 'data_or_adjacent'],
          description: 'Optional AI / automation / data audit tier filter.',
        },
        flag: {
          type: 'string',
          enum: ['delayed', 'cost_reeval', 'scope_change', 'actual_over_approved', 'actual_zero', 'overdue_snapshot', 'on_hold_narrative', 'data_or_adjacent'],
          description: 'Optional governance flag filter (delayed matches historical lifetime Delivery delay event = Y: 63 active / 66 combined, 53/63 active rated Green; distinct from overdue_snapshot = 5 active).',
        },
        sort: {
          type: 'string',
          enum: ['approved_desc', 'delta_desc', 'delta_pct_desc', 'actual_over_desc', 'spend_ratio_desc', 'commencement_desc', 'name_asc'],
          description: 'Optional sort order (default approved_desc).',
        },
        limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Maximum initiatives to return (default 133, max 200).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_public_cbc_tax',
    description: 'Search all 382 multinational reporting parents and 1,677 ISO-normalised jurisdiction rows from Australia first Public Country-by-Country (CBC) tax release (ATO CC BY 2.5 AU, strictly currency-stratified, cross-joined to Corporate Tax Transparency 2024-25, ADM Register and R&D Tax Incentive). Read-only proxy for GET /api/v1/public-cbc-tax.',
    annotations: {
      title: 'Query Australia Public CBC Multinational Tax Dataset (382 Parents)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional reporting parent, ABN or ISO code search.' },
        parent_jurisdiction: { type: 'string', description: 'Optional 2-letter ISO code of the global parent tax jurisdiction (e.g. AU, US, GB).' },
        specified_jurisdiction: { type: 'string', description: 'Optional 2-letter ISO code from Australia 40 specified jurisdictions (e.g. SG, HK, CH).' },
        currency: { type: 'string', description: 'Optional 3-letter ISO 4217 currency code of the Australia row (e.g. AUD, USD, EUR).' },
        in_corp_tax: { type: 'boolean', description: 'Filter to parents matched to ATO Corporate Tax Transparency 2024-25.' },
        in_adm_register: { type: 'boolean', description: 'Filter to parents matched to verified organisations in our 167-org ADM Register.' },
        in_rdti: { type: 'boolean', description: 'Filter to parents matched to ATO R&D Tax Incentive 2023-24 claimants.' },
        anomaly_only: { type: 'boolean', description: 'Filter to parents with raw ATO data-hygiene anomalies.' },
        include_jurisdiction_rows: { type: 'boolean', description: 'When true, embed individual normalised jurisdiction rows.' },
        sort: { type: 'string', enum: ['au_employees_desc', 'spec40_desc', 'members_desc', 'ctt_income_desc', 'name_asc'] },
        limit: { type: 'integer', minimum: 1, maximum: 400 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_rd_tax_incentive',
    description: 'Search all 13,832 checksum-verified rows (13,606 unique ABNs/ACNs) in the ATO R&D Tax Incentive Report 2023-24 (CC BY 2.5 AU, separating primary 2023-24 from prior years, original vs 408 amended claims, exact ABN cross-joins to CTT, AusTender AI, ADM Register and Public CBC). Read-only proxy for GET /api/v1/rd-tax-incentive.',
    annotations: {
      title: 'Query Australian R&D Tax Incentive Entity Index (13,832 Rows)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional company name or ABN/ACN substring search.' },
        abn: { type: 'string', description: 'Optional exact 11-digit ABN, 9-digit ACN, or 6-8 digit raw ACN lookup.' },
        income_year: { type: 'string', enum: ['all', '2023-24', '2022-23', '2021-22'] },
        min_aud: { type: 'number', minimum: 0 },
        cross_join: { type: 'string', enum: ['all', 'corp_tax', 'austender_ai', 'adm_register', 'public_cbc', 'amended'] },
        sort: { type: 'string', enum: ['effective_desc', 'effective_asc', 'original_desc', 'name_asc'] },
        limit: { type: 'integer', minimum: 1, maximum: 200 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_wgea_employers',
    description: 'Search all 8,245 Mod-89 valid employer ABNs from the WGEA 2024-25 public dataset ZIP (data.gov.au, CC BY 3.0 AU; 7 employer data CSVs plus 1 question catalogue CSV, 5.28M valid-ABN staff, 19 ANZSIC divisions, 10 selected self-reported questionnaire indicators, 958 multi-ABN corporate groups, exact ABN joins to strict 2023-24 R&DTI [303], AusTender AI [25], CTT 2024-25 [1,114], ASIC AFS Licensees [202] and ADM Register [39]; does NOT contain employer gender pay gap %). Read-only proxy for GET /api/v1/wgea-employers.',
    annotations: {
      title: 'Query WGEA 2024-25 Employer Workforce & Questionnaire Registry (8,245 ABNs)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional employer, corporate group, ANZSIC class/division, exact 4-digit ANZSIC code or 5+ digit ABN search.' },
        abn: { type: 'string', description: 'Optional exact 11-digit ABN lookup.' },
        division: { type: 'string', description: 'Optional ANZSIC division substring filter.' },
        anzsic_code: { type: 'string', description: 'Optional exact 4-digit ANZSIC industry code.' },
        size_band: { type: 'string', enum: ['all', '<250', '250-499', '500-999', '1000-4999', '5000+'] },
        policy: { type: 'string', enum: ['all', 'ge_policy', 'di_policy', 'ge_targets', 'pay_equity_policy', 'pay_gap_analysis', 'employee_consultation', 'flex_work_policy', 'paid_parental_leave', 'sexual_harassment_policy', 'domestic_violence_policy'] },
        cross_join: { type: 'string', enum: ['all', 'rdti', 'austender_ai', 'corp_tax', 'afs_licensees', 'adm_register', 'multi_abn_group', 'questionnaire_only', 'workforce_only'] },
        sort: { type: 'string', enum: ['employees_desc', 'employees_asc', 'women_pct_desc', 'women_mgr_pct_desc', 'name_asc'] },
        limit: { type: 'integer', minimum: 1, maximum: 200 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_afs_licensees',
    description: 'Search all 6,571 active Australian Financial Services (AFS) licensees from ASIC afs_lic_202612.csv (16 Dec 2026, CC BY 3.0 AU) with deterministic textual authorisation indicators (5 advice tiers, 51 super trustee services), 308 dual AFS+Credit licences, and audited cross-joins to WGEA [202], strict 2023-24 R&DTI [64], Corporate Tax Transparency [160] and ADM Register [59: 46 exact_entity, 13 au_subsidiary]. Verify formal conditions on ASIC Connect. Read-only proxy for GET /api/v1/afs-licensees.',
    annotations: {
      title: 'Query ASIC AFS Licensees & Dual-Licence Registry (6,571 Licensees)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Optional licensee name, locality, or numeric AFSL # / Credit Licence # / ABN / ACN search.' },
        afsl: { type: 'string', description: 'Optional exact 5 to 7 digit ASIC AFS Licence number.' },
        abn: { type: 'string', description: 'Optional exact 11-digit ABN or 9-digit ACN lookup.' },
        state: { type: 'string', enum: ['all', 'NSW', 'VIC', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT', 'INTL'] },
        client_scope: { type: 'string', enum: ['all', 'retail', 'wholesale', 'retail_and_wholesale', 'wholesale_only', 'retail_only'] },
        authorisation: { type: 'string', enum: ['all', 'retail_clients', 'wholesale_clients', 'financial_product_advice', 'general_advice_only', 'class_advice_only', 'dealing', 'managed_investment_schemes', 'superannuation', 'super_trustee_service', 'derivatives', 'general_insurance', 'life_products', 'deposit_payment', 'securities', 'market_maker', 'custodial', 'claims_handling', 'mda_service', 'foreign_exchange', 'carbon_units'] },
        cross_join: { type: 'string', enum: ['all', 'dual_credit', 'wgea', 'rdti', 'corp_tax', 'adm_register'] },
        sort: { type: 'string', enum: ['featured', 'start_desc', 'start_asc', 'name_asc', 'afsl_asc'] },
        limit: { type: 'integer', minimum: 1, maximum: 200 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_au_large_charities',
    description: 'Search 5,470 large charities from the 2024 ACNC Annual Information Statements by purpose, reporting flags or register matches. Check the three influential records before use. Consolidated reports can overlap. Read-only proxy for GET /api/v1/large-charities.',
    annotations: {
      title: 'Search Australian Large Charities (ACNC 2024 AIS)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: LARGE_CHARITIES_INPUT_SCHEMA,
  },
  {
    name: 'lookup_au_credit_licensees',
    description: 'Search 4,300 ASIC credit licences including six suspensions. Filter by reported AFSL, status, register matches or authorisation wording. Verify live conditions on ASIC Connect. Read-only proxy for GET /api/v1/credit-licensees.',
    annotations: {
      title: 'Search Australian Credit Licensees (ASIC December 2026)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: CREDIT_LICENSEES_INPUT_SCHEMA,
  },
];

export const RESOURCE_DEFINITIONS = [
  {
    uri: 'au-compliance://benchmarks/abs-states-dec-2026',
    name: 'ABS 8165.0 June 2026 State Business Counts & AI Policies',
    description: 'Official ABS 8165.0 business counts, YoY growth, 4-year survival rates, and Australian state/territory public-sector AI governance frameworks.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://benchmarks/cross-sector-dec-2026',
    name: 'December 2026 Cross-Sector Australian Empirical AI Benchmark (740 Readable Orgs)',
    description: 'Aggregated headline metrics across 13 observational Dec 2026 Australian empirical studies (1,034 URLs checked, 740 readable organisations + 24 ATO invoice fixtures).',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/manifest-dec-2026',
    name: 'December 2026 Australian Open CSV/JSON Dataset Manifest (19 Datasets, SHA-256 Verified)',
    description: 'Canonical manifest of 19 static CSV/JSON datasets (38 files) published under MIT, CC-BY-4.0, CC-BY-3.0-AU, CC-BY-2.5-AU and Other (Open) at theaiconsultancy.com.au/datasets/ (updated 20 December 2026).',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://laws/australia-2026',
    name: 'Active Australian AI Laws & Frameworks Reference (17 December 2026)',
    description: 'Nine-regime Australian statutory and regulatory reference covering Privacy Act APP 1.7-1.9, APP 8, ACL/ASIC Act, Fair Work, TIA Act, APRA CPS 230, TGA SaMD/CDSS and National AI Centre Essential AI Practices.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://references/assets-index',
    name: 'The AI Consultancy Australia Open Assets, Research Hub & Interactive Calculators Index',
    description: 'Canonical links to the National Research Hub (/research/), Open Data Catalog (/datasets/), Assets #1-#14 empirical benchmarks, and Australian buyer calculators.',
    mimeType: 'application/json',
  },
  {
    uri: 'tac://adm-register/australia-2026',
    name: 'Australian Automated Decision Review Register Summary (167 Orgs, 19 Dec 2026)',
    description: 'Day-9 summary and 7-sector breakdown across 167 verified Australian privacy policies (370 URLs checked, 203 excluded, CC-BY-4.0) proxied from /api/v1/adm-register.',
    mimeType: 'application/json',
  },
  {
    uri: 'tac://qld-payments/australia-2026',
    name: 'Queensland Government On-Time SME Payment Benchmark (20 Depts, CC-BY-4.0)',
    description: 'Consolidated FY 2024-25 to FY 2026-27 Q1 scorecard (96,923 of 815,275 late, A$648.56M, fixed 12.43% FY 2026-27 QRO rate independent of financing rate, A$20 GST-ex min, fewer than 20 employees, any value) proxied from /api/v1/qld-payments.',
    mimeType: 'application/json',
  },
  {
    uri: 'tac://fed-gov-ai/australia-2026',
    name: 'Australian Federal Government AI Transparency Register (46 Agencies, 13 PGPA Portfolios)',
    description: 'Full-text check of 46 live Commonwealth agency AI transparency statements across 13 PGPA portfolio groups under 12 DTA Standard v2.2 checks incl. defence_nic scope (34 named / 12 not named on-page AO role titles; 24/46 restrict/no autonomous decision AI; CC-BY-4.0), proxied from /api/v1/gov-ai-transparency.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://austender-ai-spend',
    name: 'Australian Federal Government AI Contracts Benchmark (AusTender OCDS 2025-2026)',
    description: 'Audited AusTender OCDS benchmark of 134 AI and automation-related Commonwealth contract notices across 45 agencies (111,423 notices reviewed; RMG 423 reported maximum contract values; +15.95% net / +81.52% amended subset; CC-BY), proxied from /api/v1/austender-ai-spend.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/qld-digital-projects',
    name: 'Queensland Government Digital & IT Projects Benchmark (133 Initiatives, 21 Depts)',
    description: 'Forensic audit of all 21 active Queensland Government departments on data.qld.gov.au (15 reporting 133 initiatives, 6 nil returns; 19 CC-BY-4.0, QH CC-BY-3.0-AU, DPI Other Open). Active (129, A$2.24B) vs Closed (4, A$336.2M) separated; 0/133 explicit AI disclosed; QH blank-cell caveat. Proxied from /api/v1/qld-digital-projects.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/public-cbc-tax',
    name: 'Australia Public CBC Multinational Tax Transparency Dataset (382 Parents, 1,677 Rows)',
    description: 'Losslessly ISO-normalised ATO Public CBC Reporting 2025 dataset (CC BY 2.5 AU), strictly currency-stratified across 15 ISO currencies with 157 raw jurisdiction variants fixed and cross-joins to Corporate Tax Transparency 2024-25, ADM Register and R&D Tax Incentive. Proxied from /api/v1/public-cbc-tax.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/rd-tax-incentive',
    name: 'Australian R&D Tax Incentive Entity Index (2023-24 Report, 13,832 Rows)',
    description: 'Checksum-audited ATO R&D Tax Incentive 2023-24 index (13,490 in 2023-24 + 342 prior-year rows separated, original vs 408 amended amounts, exact ABN joins to CTT, AusTender AI, ADM Register and Public CBC). Proxied from /api/v1/rd-tax-incentive.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/wgea-employers',
    name: 'Australian WGEA 2024-25 Employer Workforce & Questionnaire Registry (8,245 ABNs)',
    description: 'ABN-rolled-up WGEA 2024-25 employer workforce scale, 19 ANZSIC divisions, management/CEO gender composition, 10 selected self-reported questionnaire indicators, 958 multi-ABN corporate groups and exact ABN joins (CC BY 3.0 AU; does not contain employer gender pay gap %). Proxied from /api/v1/wgea-employers.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/afs-licensees',
    name: 'Australian Financial Services (AFS) Licensees & Dual-Licence Registry (ASIC Dec 2026, 6,571 Licensees)',
    description: 'Complete structured index of all 6,571 active ASIC AFS licensees (updated 16 Dec 2026, CC BY 3.0 AU) with deterministic textual authorisation indicators (5 advice tiers, 51 super trustee services), 308 dual AFS+Credit licences and audited cross-joins to WGEA, strict 2023-24 R&DTI, Corporate Tax Transparency and ADM Register. Proxied from /api/v1/afs-licensees.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/large-charities',
    name: 'ACNC 2024 Large Charities Overview (5,470 ABNs)',
    description: 'Offline summary of reporting flags, government revenue shares, register matches and three influential records with ACNC sources and caveats.',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://datasets/credit-licensees',
    name: 'ASIC December 2026 Credit Licensees Overview (4,300 licences)',
    description: 'Offline summary of status counts, wording indicators, unresolved AFSL references and register matches with ASIC sources and caveats.',
    mimeType: 'application/json',
  },
];

function dispatchTool(name, args) {
  switch (name) {
    case 'validate_au_abn':
      return validateAuAbn(args);
    case 'validate_au_gst_invoice':
      return validateAuGstInvoice(args);
    case 'audit_app_17_adm_clause':
      return auditApp17AdmClause(args);
    case 'estimate_au_ai_tco':
      return estimateAuAiTco(args);
    case 'get_au_state_ai_benchmark':
      return getAuStateAiBenchmark(args);
    case 'get_au_sector_ai_benchmark':
      return getAuSectorAiBenchmark(args);
    case 'get_au_open_dataset_manifest':
      return getAuOpenDatasetManifest(args);
    case 'check_au_ai_laws':
      return checkAuAiLaws(args);
    case 'lookup_au_adm_register':
      return lookupAuAdmRegister(args);
    case 'lookup_qld_gov_payments':
      return lookupQldGovPayments(args);
    case 'lookup_au_fed_gov_ai':
      return lookupAuFedGovAi(args);
    case 'lookup_au_austender_ai':
      return lookupAuAusTenderAi(args);
    case 'lookup_au_qld_digital_projects':
      return lookupAuQldDigitalProjects(args);
    case 'lookup_au_public_cbc_tax':
      return lookupAuPublicCbcTax(args);
    case 'lookup_au_rd_tax_incentive':
      return lookupAuRdTaxIncentive(args);
    case 'lookup_au_wgea_employers':
      return lookupAuWgeaEmployers(args);
    case 'lookup_au_afs_licensees':
      return lookupAuAfsLicensees(args);
    case 'lookup_au_large_charities':
      return lookupAuLargeCharities(args);
    case 'lookup_au_credit_licensees':
      return lookupAuCreditLicensees(args);
    default:
      return null;
  }
}

async function readResourceAsync(uri) {
  if (uri === 'tac://adm-register/australia-2026') {
    const data = await lookupAuAdmRegister({ limit: 50 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'tac://qld-payments/australia-2026') {
    const data = await lookupQldGovPayments({ include_quarters: false });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'tac://fed-gov-ai/australia-2026') {
    const data = await lookupAuFedGovAi({});
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'au-compliance://austender-ai-spend') {
    const data = await lookupAuAusTenderAi({ limit: 50 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'au-compliance://datasets/qld-digital-projects') {
    const data = await lookupAuQldDigitalProjects({ limit: 133 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'au-compliance://datasets/public-cbc-tax') {
    const data = await lookupAuPublicCbcTax({ limit: 50 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'au-compliance://datasets/rd-tax-incentive') {
    const data = await lookupAuRdTaxIncentive({ income_year: '2023-24', limit: 50 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'au-compliance://datasets/wgea-employers') {
    const data = await lookupAuWgeaEmployers({ limit: 50 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  if (uri === 'au-compliance://datasets/afs-licensees') {
    const data = await lookupAuAfsLicensees({ limit: 50 });
    return { uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) };
  }
  return readResource(uri);
}

function readRegisterSnapshot(uri, snapshot) {
  const { sourceUrl, registerUrl, sourceModified, caveats, ...summary } = snapshot;
  const dataset = AU_OPEN_DATASETS_MANIFEST_DEC_2026.datasets.find((d) => d.id === summary.datasetId);
  return {
    uri,
    mimeType: 'application/json',
    text: JSON.stringify({
      datasetId: dataset.id,
      observedDate: AU_REGISTER_SNAPSHOTS_DEC_2026.observedDate,
      rowCount: summary.rowCount,
      summary,
      sourceUrl,
      registerUrl,
      sourceModified,
      studyUrl: dataset.studyUrl,
      licenseLabel: dataset.licenseLabel,
      files: dataset.files,
      caveats,
    }, null, 2),
  };
}

function readResource(uri) {
  if (uri === 'au-compliance://datasets/large-charities') {
    return readRegisterSnapshot(uri, AU_REGISTER_SNAPSHOTS_DEC_2026.largeCharities);
  }
  if (uri === 'au-compliance://datasets/credit-licensees') {
    return readRegisterSnapshot(uri, AU_REGISTER_SNAPSHOTS_DEC_2026.creditLicensees);
  }
  if (uri === 'au-compliance://benchmarks/abs-states-dec-2026') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify({
        absNationalSnapshot: ABS_NATIONAL_SNAPSHOT_JUN_2026,
        states: Object.values(AU_STATES_BENCHMARK_2026),
      }, null, 2),
    };
  }
  if (uri === 'au-compliance://benchmarks/cross-sector-dec-2026') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(AU_SECTOR_STUDIES_DEC_2026, null, 2),
    };
  }
  if (uri === 'au-compliance://datasets/manifest-dec-2026') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(AU_OPEN_DATASETS_MANIFEST_DEC_2026, null, 2) + '\n',
    };
  }
  if (uri === 'au-compliance://laws/australia-2026') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify({
        verifiedDate: AI_LAWS_VERIFIED_DATE,
        sourceUrl: 'https://theaiconsultancy.com.au/ai-laws-australia/',
        note: 'Operational engineering readiness reference only; not legal advice.',
        regimes: AU_AI_LAWS_STATIC_TABLE,
      }, null, 2),
    };
  }
  if (uri === 'au-compliance://references/assets-index') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(AU_ASSETS_INDEX, null, 2),
    };
  }
  return null;
}

function extractToolArgs(params) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    return { ok: false, error: 'Invalid params: expected a JSON object.' };
  }
  if (params.arguments === undefined) {
    return { ok: true, args: {} };
  }
  if (params.arguments === null || typeof params.arguments !== 'object' || Array.isArray(params.arguments)) {
    return { ok: false, error: 'Invalid arguments: expected a JSON object.' };
  }
  return { ok: true, args: params.arguments };
}

export function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return {
      jsonrpc: '2.0',
      id: msg && msg.id !== undefined ? msg.id : null,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' },
    };
  }

  const isNotification = msg.id === undefined || msg.id === null;
  const { id, method, params = {} } = msg;

  if (method === 'notifications/initialized' || method === 'notifications/cancelled' || method === 'initialized') {
    return null;
  }

  if (method === 'initialize') {
    const requested = typeof params?.protocolVersion === 'string' ? params.protocolVersion : '2025-03-26';
    const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : '2025-03-26';
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: negotiated,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions: `Australian compliance and benchmark server v${SERVER_INFO.version} from The AI Consultancy Australia. Eight tools run offline, including the manifest for 19 open datasets (38 CSV/JSON files). Eleven register lookups send supplied filters via read-only HTTPS GET to https://theaiconsultancy.com.au/api/v1/*, including /api/v1/large-charities and /api/v1/credit-licensees. The two new register summaries are offline. Of the 16 resources, seven are local and nine use the public API.`,
      },
    };
  }

  if (method === 'ping') {
    return isNotification ? null : { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: TOOL_DEFINITIONS },
    };
  }

  if (method === 'tools/call') {
    const parsedArgs = extractToolArgs(params);
    if (!parsedArgs.ok) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: parsedArgs.error },
      };
    }
    const toolName = params.name;
    const toolArgs = parsedArgs.args;
    if (typeof toolName !== 'string' || !TOOL_DEFINITIONS.some((t) => t.name === toolName)) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown tool: ${String(toolName)}` },
      };
    }
    try {
      const output = dispatchTool(toolName, toolArgs);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
          structuredContent: output,
          isError: false,
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ error: err.message }, null, 2) }],
          isError: true,
        },
      };
    }
  }

  if (method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { resources: RESOURCE_DEFINITIONS },
    };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    const item = typeof uri === 'string' ? readResource(uri) : null;
    if (!item) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32002, message: `Resource not found: ${String(uri)}` },
      };
    }
    return {
      jsonrpc: '2.0',
      id,
      result: { contents: [item] },
    };
  }

  if (isNotification) return null;

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

export async function handleJsonRpcMessageAsync(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return handleJsonRpcMessage(msg);
  }
  const { id, method, params = {} } = msg;

  if (method === 'tools/call') {
    const parsedArgs = extractToolArgs(params);
    if (!parsedArgs.ok) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: parsedArgs.error },
      };
    }
    const toolName = params.name;
    const toolArgs = parsedArgs.args;
    if (
      toolName === 'lookup_au_adm_register'
      || toolName === 'lookup_qld_gov_payments'
      || toolName === 'lookup_au_fed_gov_ai'
      || toolName === 'lookup_au_austender_ai'
      || toolName === 'lookup_au_qld_digital_projects'
      || toolName === 'lookup_au_public_cbc_tax'
      || toolName === 'lookup_au_rd_tax_incentive'
      || toolName === 'lookup_au_wgea_employers'
      || toolName === 'lookup_au_afs_licensees'
      || toolName === 'lookup_au_large_charities'
      || toolName === 'lookup_au_credit_licensees'
    ) {
      try {
        const output = await dispatchTool(toolName, toolArgs);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
            structuredContent: output,
            isError: false,
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify({ error: err.message }, null, 2) }],
            isError: true,
          },
        };
      }
    }
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    if (
      uri === 'tac://adm-register/australia-2026'
      || uri === 'tac://qld-payments/australia-2026'
      || uri === 'tac://fed-gov-ai/australia-2026'
      || uri === 'au-compliance://austender-ai-spend'
      || uri === 'au-compliance://datasets/qld-digital-projects'
      || uri === 'au-compliance://datasets/public-cbc-tax'
      || uri === 'au-compliance://datasets/rd-tax-incentive'
      || uri === 'au-compliance://datasets/wgea-employers'
      || uri === 'au-compliance://datasets/afs-licensees'
    ) {
      try {
        const item = await readResourceAsync(uri);
        return {
          jsonrpc: '2.0',
          id,
          result: { contents: [item] },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32603, message: `Failed to fetch resource ${uri}: ${err.message}` },
        };
      }
    }
  }

  return handleJsonRpcMessage(msg);
}

export function startStdioServer(input = process.stdin, output = process.stdout) {
  let buffer = '';
  let chain = Promise.resolve();
  input.setEncoding('utf8');

  const writeResponse = (resp) => {
    if (!resp) return;
    output.write(`${JSON.stringify(resp)}\n`);
  };

  const processLine = (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch {
      writeResponse({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON' },
      });
      return;
    }
    chain = chain
      .then(() => handleJsonRpcMessageAsync(parsed))
      .then((resp) => writeResponse(resp))
      .catch((err) => {
        writeResponse({
          jsonrpc: '2.0',
          id: parsed && parsed.id !== undefined ? parsed.id : null,
          error: { code: -32603, message: err?.message || 'Internal error' },
        });
      });
  };

  input.on('data', (chunk) => {
    buffer += chunk;
    let newlineIdx = buffer.indexOf('\n');
    while (newlineIdx !== -1) {
      const line = buffer.slice(0, newlineIdx);
      buffer = buffer.slice(newlineIdx + 1);
      processLine(line);
      newlineIdx = buffer.indexOf('\n');
    }
  });

  input.on('end', () => {
    if (buffer.trim()) {
      processLine(buffer);
      buffer = '';
    }
  });

  return { serverInfo: SERVER_INFO };
}
