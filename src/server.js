// Zero-dependency Model Context Protocol (MCP) JSON-RPC 2.0 stdio server
// Compatible with MCP spec 2024-11-05 and 2025-03-26 (newline-delimited JSON framing).
// Published under MIT by The AI Consultancy Australia (https://theaiconsultancy.com.au/).

import {
  ABS_NATIONAL_SNAPSHOT_JUN_2026,
  AU_ASSETS_INDEX,
  AU_SECTOR_STUDIES_DEC_2026,
  AU_STATES_BENCHMARK_2026,
} from './data.js';
import {
  auditApp17AdmClause,
  estimateAuAiTco,
  getAuSectorAiBenchmark,
  getAuStateAiBenchmark,
  validateAuAbn,
  validateAuGstInvoice,
} from './tools.js';

export const SERVER_INFO = {
  name: 'au-compliance-mcp',
  version: '1.1.0',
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
    description: 'Retrieve exact ABS 8165.0 (June 2026) actively trading business counts, YoY growth %, 4-year survival %, state public-sector AI governance framework, and Dec 2026 empirical AU sector benchmark metrics for NSW, VIC, QLD, WA, SA, TAS, ACT, NT, or ALL.',
    annotations: {
      title: 'Get Australian State & Sector AI Benchmark (ABS 8165.0 + Dec 2026)',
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
          description: 'Optional sector filter (adm, agencies, health, ndis, legal, accounting, construction, supply-chain, mining, wholesale, property, strata, retail, hospitality, payroll, education, tafe, rto, all).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_au_sector_ai_benchmark',
    description: 'Query our December 2026 Australian empirical AI governance & automation studies across 11 sectors (611 readable AU organisations from 824 checked URLs, including Real Estate/Strata, Retail/Hospitality Payroll, Universities/TAFE/RTOs, Health/NDIS, Legal/Accounting, Construction, Supply Chain/Mining, Wholesale, and APP 1.7-1.9 ADM).',
    annotations: {
      title: 'Get Australian Sector AI Governance Benchmark (611 Orgs)',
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
          description: 'Sector keyword (all, adm, agencies, health, ndis, legal, accounting, xero, construction, supply-chain, mining, wholesale, property, strata, retail, hospitality, payroll, education, university, tafe, rto).',
          default: 'all',
        },
      },
      additionalProperties: false,
    },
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
    name: 'December 2026 Cross-Sector Australian Empirical AI Benchmark (611 Readable Orgs)',
    description: 'Aggregated headline metrics across 11 reproducible Dec 2026 Australian empirical studies (824 URLs checked, 611 readable organisations + 24 ATO invoice fixtures).',
    mimeType: 'application/json',
  },
  {
    uri: 'au-compliance://references/assets-index',
    name: 'The AI Consultancy Australia Open Assets, Research Hub & MIT CLI Index',
    description: 'Canonical links to the National Research Hub (/research/), Assets #1-#12 interactive benchmarks, 14 MIT npm packages, CERN Zenodo DOI, and Read the Docs.',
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
    default:
      return null;
  }
}

function readResource(uri) {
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
  if (uri === 'au-compliance://references/assets-index') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(AU_ASSETS_INDEX, null, 2),
    };
  }
  return null;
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
        instructions: 'Australian compliance and empirical AI benchmark server by The AI Consultancy Australia (https://theaiconsultancy.com.au/). Provides deterministic ATO Mod-89 ABN validation, ATO s 29-70 mixed GST invoice checking, Privacy Act APP 1.7-1.9 ADM policy auditing, 3-year AU AI TCO modelling, and ABS 8165.0 + Dec 2026 Australian state/sector AI benchmarks.',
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
    const toolName = params?.name;
    const toolArgs = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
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

export function startStdioServer(input = process.stdin, output = process.stdout) {
  let buffer = '';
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
    const resp = handleJsonRpcMessage(parsed);
    writeResponse(resp);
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
