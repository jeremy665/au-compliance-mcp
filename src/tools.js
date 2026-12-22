// Deterministic Australian compliance & benchmark tool implementations for au-compliance-mcp.
// Zero external dependencies. Operational engineering helpers only; not legal, tax, or financial advice.
// Published under MIT by The AI Consultancy Australia (https://theaiconsultancy.com.au/).

import {
  ABS_NATIONAL_SNAPSHOT_JUN_2026,
  AU_ASSETS_INDEX,
  AU_OPEN_DATASETS_MANIFEST_DEC_2026,
  AU_SECTOR_STUDIES_DEC_2026,
  AU_STATES_BENCHMARK_2026,
} from './data.js';
import {
  evaluateAuAiLaws,
  LAW_DECISION_USES,
  LAW_OVERSEAS_MODES,
  LAW_PHONE_MODES,
  LAW_SECTORS,
  LAW_TURNOVER_TIERS,
  LAW_WORKPLACE_MODES,
} from './ai-laws-au.js';

const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

export function normalizeAuInvoiceNumber(raw) {
  return String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/^0+/, '');
}

/**
 * Tool 1: Official ATO weighted Modulus-89 11-digit Australian Business Number (ABN) validator.
 */
export function validateAuAbn(args = {}) {
  const raw = args.abn ?? '';
  const digits = String(raw).replace(/\D/g, '');
  const diagnostics = [];

  if (!digits) {
    diagnostics.push('No digits found in ABN input.');
    diagnostics.push('For supplies over A$75 ex-GST (A$82.50 inc-GST), paying a supplier without a valid ABN or Statement by a Supplier triggers 47% No-ABN PAYG withholding.');
    return {
      valid: false,
      empty: true,
      input: String(raw),
      digits: '',
      formatted: '',
      digitCount: 0,
      weightedSum: null,
      remainder: null,
      reason: 'No ABN supplied',
      diagnostics,
      referenceUrl: 'https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/',
    };
  }

  if (digits.length === 9) {
    diagnostics.push('Found 9 digits: this matches the length of an Australian Company Number (ACN), not an 11-digit ABN.');
  } else if (digits.length !== 11) {
    diagnostics.push(`Expected exactly 11 digits for an Australian ABN, but found ${digits.length} digits.`);
  }

  if (digits.startsWith('0')) {
    diagnostics.push('Leading zero detected: valid Australian ABNs do not begin with 0 (subtracting 1 from the first digit requires >= 1).');
  }

  if (digits.length !== 11) {
    return {
      valid: false,
      empty: false,
      input: String(raw),
      digits,
      formatted: digits,
      digitCount: digits.length,
      weightedSum: null,
      remainder: null,
      reason: `Expected 11 digits (found ${digits.length})`,
      diagnostics,
      referenceUrl: 'https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/',
    };
  }

  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  const nums = digits.split('').map(Number);
  nums[0] -= 1;
  const weightedSum = nums.reduce((sum, d, i) => sum + d * weights[i], 0);
  const remainder = ((weightedSum % 89) + 89) % 89;
  const valid = !digits.startsWith('0') && remainder === 0;
  const formatted = `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 11)}`;

  if (valid) {
    diagnostics.push('Passed official ATO weighted Modulus-89 checksum (remainder 0).');
    diagnostics.push('Note: Modulus-89 validates mathematical format only; verify active GST registration on the Australian Business Register (ABR) before releasing high-value supplier payments.');
  } else {
    diagnostics.push(`Failed official ATO weighted Modulus-89 checksum (weightedSum=${weightedSum}, remainder=${remainder}).`);
    diagnostics.push('Probable OCR digit swap, typo, or hallucinated supplier ABN. Quarantine document before ERP posting to avoid 47% No-ABN PAYG withholding exposure.');
  }

  return {
    valid,
    empty: false,
    input: String(raw),
    digits,
    formatted,
    digitCount: 11,
    weightedSum,
    remainder,
    reason: valid
      ? 'Valid ATO Modulus-89 ABN checksum'
      : `Failed ATO Modulus-89 checksum (remainder ${remainder}; probable OCR digit swap)`,
    diagnostics,
    referenceUrl: 'https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/',
  };
}

const ERP_STACKS = {
  xero: {
    id: 'xero',
    label: 'Xero (OAuth 2.0 Accounting API)',
    taxCodes: {
      taxable: 'INPUT (10% GST on expenses)',
      gst_free: 'EXEMPTEXPENSES (GST-free)',
      input_taxed: 'EXEMPTEXPENSES / INPUTTAXED (verify BAS G11 treatment)',
      bas_excluded: 'BASEXCLUDED (BAS excluded)',
      import_gst_only: 'GSTONIMPORTS (100%-GST customs entry)',
    },
    safePostingRule: 'Write strictly as Status: "DRAFT" with explicit LineAmountTypes matching line-level tax codes.',
  },
  myob: {
    id: 'myob',
    label: 'MYOB Business & AccountRight API',
    taxCodes: {
      taxable: 'GST (10% GST)',
      gst_free: 'FRE (GST-free)',
      input_taxed: 'ITS / N-T (verify company file tax code UID)',
      bas_excluded: 'N-T (Not reportable)',
      import_gst_only: 'IMP (GST on imports)',
    },
    safePostingRule: 'Handle HTTP 403 RateLimitError backoff and lock tax code UIDs per company file.',
  },
  cin7: {
    id: 'cin7',
    label: 'Cin7 Core (DEAR) + Xero Sync',
    taxCodes: {
      taxable: 'GST on Expenses -> Xero INPUT',
      gst_free: 'GST Free Expenses -> Xero EXEMPTEXPENSES',
      input_taxed: 'Input Taxed -> verify Xero mapping',
      bas_excluded: 'BAS Excluded -> Xero BASEXCLUDED',
      import_gst_only: 'GST on Imports -> Xero GSTONIMPORTS',
    },
    safePostingRule: 'Enforce SKU + unit-of-measure (carton vs each) verification and <= 2% PO price variance before Xero sync.',
  },
  multi_xero: {
    id: 'multi_xero',
    label: 'Multi-Entity Xero + AP Approval Stack',
    taxCodes: {
      taxable: 'INPUT (10% GST)',
      gst_free: 'EXEMPTEXPENSES (GST-free)',
      input_taxed: 'EXEMPTEXPENSES / INPUTTAXED',
      bas_excluded: 'BASEXCLUDED',
      import_gst_only: 'GSTONIMPORTS',
    },
    safePostingRule: 'Isolate per-entity duplicate invoice indexes (supplier ABN + normalised invoice number) and post Draft only.',
  },
};

/**
 * Tool 2: ATO GST Act 1999 s 29-70 tax invoice validator + line-level mixed GST checker.
 * Detects naive Total/11 overclaim errors, Mod-89 ABN failures, s 29-70 thresholds,
 * GSTR 2000/17 penny rounding drift, duplicate invoice numbers, and credit-note sign routing.
 */
export function validateAuGstInvoice(args = {}) {
  const stackKey = ERP_STACKS[args.stack] ? args.stack : 'xero';
  const stack = ERP_STACKS[stackKey];
  const docType = ['tax_invoice', 'credit_note', 'rcti', 'purchase_order'].includes(args.docType)
    ? args.docType
    : 'tax_invoice';
  const abnCheck = validateAuAbn({ abn: args.supplierAbn ?? '' });

  let taxableExGst = 0;
  let gstFreeTotal = 0;
  let inputTaxedTotal = 0;
  let basExcludedTotal = 0;
  let importGstLine = 0;
  const lineBreakdown = [];

  if (Array.isArray(args.lines) && args.lines.length > 0) {
    for (let i = 0; i < args.lines.length; i += 1) {
      const line = args.lines[i] || {};
      const taxType = ['taxable', 'gst_free', 'input_taxed', 'bas_excluded', 'import_gst_only'].includes(line.taxType)
        ? line.taxType
        : 'taxable';
      const qty = line.quantity !== undefined ? Number(line.quantity) : 1;
      const baseAmount = line.amountExGst !== undefined
        ? Number(line.amountExGst)
        : round2(qty * Number(line.unitPriceExGst || 0));
      const amount = Math.max(0, round2(baseAmount));
      let lineGst = 0;
      if (taxType === 'taxable') {
        taxableExGst = round2(taxableExGst + amount);
        lineGst = round2(amount * 0.10);
      } else if (taxType === 'gst_free') {
        gstFreeTotal = round2(gstFreeTotal + amount);
      } else if (taxType === 'input_taxed') {
        inputTaxedTotal = round2(inputTaxedTotal + amount);
      } else if (taxType === 'bas_excluded') {
        basExcludedTotal = round2(basExcludedTotal + amount);
      } else if (taxType === 'import_gst_only') {
        importGstLine = round2(importGstLine + amount);
        lineGst = amount;
      }
      lineBreakdown.push({
        lineNumber: i + 1,
        description: String(line.description || `Line ${i + 1}`),
        taxType,
        recommendedTaxCode: stack.taxCodes[taxType],
        amountExGst: taxType === 'import_gst_only' ? 0 : amount,
        computedGst: lineGst,
        lineTotalIncGst: taxType === 'import_gst_only' ? amount : round2(amount + lineGst),
      });
    }
  } else {
    taxableExGst = Math.max(0, round2(Number(args.taxableExGst) || 0));
    gstFreeTotal = Math.max(0, round2(Number(args.gstFreeTotal) || 0));
    inputTaxedTotal = Math.max(0, round2(Number(args.inputTaxedTotal) || 0));
    basExcludedTotal = Math.max(0, round2(Number(args.basExcludedTotal) || 0));
    importGstLine = Math.max(0, round2(Number(args.importGstLine) || 0));
  }

  const nonTaxableTotal = round2(gstFreeTotal + inputTaxedTotal + basExcludedTotal);
  const expectedGst = round2(taxableExGst * 0.10 + importGstLine);
  const computedTotalIncGst = round2(taxableExGst + nonTaxableTotal + expectedGst);
  const statedGst = (args.statedGst === undefined || args.statedGst === null || args.statedGst === '')
    ? expectedGst
    : Math.max(0, round2(Number(args.statedGst) || 0));
  const statedTotalIncGst = (args.statedTotal === undefined || args.statedTotal === null || args.statedTotal === '')
    ? round2(taxableExGst + nonTaxableTotal + statedGst)
    : Math.max(0, round2(Number(args.statedTotal) || 0));

  const naiveDiv11Gst = round2(statedTotalIncGst / 11);
  const naiveGstDifferenceAud = round2(naiveDiv11Gst - expectedGst);
  const naiveGstAbsErrorAud = round2(Math.abs(naiveGstDifferenceAud));
  const gstDeltaAud = round2(Math.abs(statedGst - expectedGst));
  const totalDeltaAud = round2(Math.abs(statedTotalIncGst - computedTotalIncGst));

  const buyerIdentityPresent = args.buyerIdentityPresent !== undefined
    ? Boolean(args.buyerIdentityPresent)
    : (args.buyerIdPresent !== undefined ? (args.buyerIdPresent !== 'no' && args.buyerIdPresent !== false) : true);
  const poVariancePct = Math.max(0, Number(args.poVariancePct) || 0);
  const uomMismatch = Boolean(args.uomMismatch);
  const normalizedInvoiceNumber = normalizeAuInvoiceNumber(args.invoiceNumber);
  const normalizedKnownDuplicate = normalizeAuInvoiceNumber(args.knownDuplicateInvoiceNumber);
  const duplicateDetected = Boolean(
    normalizedInvoiceNumber &&
    normalizedKnownDuplicate &&
    normalizedInvoiceNumber === normalizedKnownDuplicate
  );

  let atoThresholdTier = 'Simplified receipt (<= A$82.50 inc-GST; no full tax invoice mandatory under s 29-70)';
  if (statedTotalIncGst >= 1000) {
    atoThresholdTier = 'Full tax invoice >= A$1,000 inc-GST (buyer identity or buyer ABN mandatory under GST Act 1999 s 29-70)';
  } else if (statedTotalIncGst > 82.5) {
    atoThresholdTier = 'Standard tax invoice A$82.50 to A$999.99 inc-GST (valid supplier ABN mandatory under s 29-70)';
  }

  const noAbnWithholdingAud = (!abnCheck.valid && (taxableExGst + nonTaxableTotal) > 75 && docType !== 'purchase_order')
    ? round2(statedTotalIncGst * 0.47)
    : 0;

  const flags = [];
  let severity = 'pass';
  const rank = { pass: 0, warn: 1, quarantine: 2, block: 3 };
  const raise = (level, code, message) => {
    flags.push({ level, code, message });
    if (rank[level] > rank[severity]) severity = level;
  };

  if (duplicateDetected) {
    raise('block', 'DUPLICATE_INVOICE', `Normalised invoice number "${normalizedInvoiceNumber}" matches existing invoice "${args.knownDuplicateInvoiceNumber}". Block duplicate posting.`);
  }
  if (docType === 'credit_note') {
    raise('quarantine', 'CREDIT_NOTE_ROUTING', 'Credit or adjustment note detected: route to Supplier Credit Note endpoint with negated GST so it never posts as a positive payable bill.');
  } else if (docType === 'rcti') {
    raise('warn', 'RCTI_CHECK', 'Recipient Created Tax Invoice (RCTI): confirm written ATO RCTI agreement and supplier GST registration before posting.');
  }
  if (docType !== 'purchase_order' && statedTotalIncGst > 82.5) {
    if (abnCheck.empty) {
      raise('block', 'MISSING_SUPPLIER_ABN', `Missing supplier ABN on supply over A$75 ex-GST: 47% No-ABN PAYG withholding exposure of A$${noAbnWithholdingAud.toFixed(2)} unless a Statement by a Supplier applies.`);
    } else if (!abnCheck.valid) {
      raise('block', 'INVALID_SUPPLIER_ABN', `Supplier ABN failed ATO Modulus-89 checksum (${abnCheck.reason}). Quarantine to avoid A$${noAbnWithholdingAud.toFixed(2)} (47%) No-ABN withholding risk.`);
    }
  }
  if (docType === 'tax_invoice' && statedTotalIncGst >= 1000 && !buyerIdentityPresent) {
    raise('quarantine', 'S29_70_MISSING_BUYER_ID', 'Tax invoice is A$1,000+ inc-GST without buyer identity or buyer ABN (breaches GST Act 1999 s 29-70; request compliant tax invoice before claiming GST input tax credit).');
  }
  if (importGstLine > 0) {
    raise('quarantine', 'IMPORT_100PCT_GST', `Contains A$${importGstLine.toFixed(2)} 100%-GST ATO import entry line: code separately to ${stack.taxCodes.import_gst_only} rather than standard 10% GST.`);
  }
  if (gstDeltaAud > 0.05) {
    raise('block', 'GST_MISMATCH', `Stated GST (A$${statedGst.toFixed(2)}) differs from computed line GST (A$${expectedGst.toFixed(2)}) by A$${gstDeltaAud.toFixed(2)} (exceeds A$0.05 GSTR 2000/17 tolerance).`);
  } else if (gstDeltaAud > 0) {
    raise('warn', 'GSTR_2000_17_ROUNDING', `Minor A$${gstDeltaAud.toFixed(2)} GST rounding variance (within A$0.05 GSTR 2000/17 tolerance): post as Draft with tax-rounding adjustment check.`);
  }
  if (totalDeltaAud > 0.05 && gstDeltaAud <= 0.05) {
    raise('quarantine', 'TOTAL_RECONCILIATION_MISMATCH', `Stated total (A$${statedTotalIncGst.toFixed(2)}) differs from sum of lines + GST (A$${computedTotalIncGst.toFixed(2)}) by A$${totalDeltaAud.toFixed(2)}.`);
  }
  if (nonTaxableTotal > 0 && taxableExGst > 0) {
    const dir = naiveGstDifferenceAud > 0 ? 'overclaim' : 'underclaim';
    raise('warn', 'MIXED_GST_NAIVE_DIV11_TRAP', `Mixed taxable + non-taxable (GST-free/input-taxed/BAS-excluded) supply detected: naive Total / 11 math would ${dir} GST by A$${naiveGstAbsErrorAud.toFixed(2)} (A$${naiveDiv11Gst.toFixed(2)} vs actual A$${expectedGst.toFixed(2)}).`);
  }
  if (uomMismatch) {
    raise('quarantine', 'PO_UOM_MISMATCH', 'Unit-of-measure mismatch (e.g. carton vs each) between supplier invoice and ERP PO: halt before stock receipt.');
  }
  if (poVariancePct > 2.0) {
    raise('quarantine', 'PO_PRICE_VARIANCE', `Supplier price variance (${poVariancePct.toFixed(1)}%) exceeds 2.0% PO tolerance: route to purchasing approver.`);
  }

  let recommendedAction = 'DRAFT_CLEAN';
  if (duplicateDetected) recommendedAction = 'BLOCK_DUPLICATE';
  else if (docType === 'credit_note') recommendedAction = 'ROUTE_CREDIT_NOTE';
  else if (flags.some((f) => f.code === 'MISSING_SUPPLIER_ABN')) recommendedAction = 'QUARANTINE_NO_ABN_WITHHOLDING';
  else if (flags.some((f) => f.code === 'INVALID_SUPPLIER_ABN')) recommendedAction = 'QUARANTINE_INVALID_ABN';
  else if (flags.some((f) => f.code === 'S29_70_MISSING_BUYER_ID')) recommendedAction = 'QUARANTINE_MISSING_BUYER_ID';
  else if (flags.some((f) => f.code === 'IMPORT_100PCT_GST')) recommendedAction = 'QUARANTINE_IMPORT_GST_CODING';
  else if (flags.some((f) => f.code === 'GST_MISMATCH')) recommendedAction = 'QUARANTINE_GST_MISMATCH';
  else if (flags.some((f) => f.code === 'PO_UOM_MISMATCH')) recommendedAction = 'QUARANTINE_PO_UOM';
  else if (flags.some((f) => f.code === 'PO_PRICE_VARIANCE')) recommendedAction = 'QUARANTINE_PO_VARIANCE';
  else if (flags.some((f) => f.code === 'GSTR_2000_17_ROUNDING')) recommendedAction = 'DRAFT_WITH_ROUNDING_ADJ';
  else if (nonTaxableTotal > 0 && taxableExGst > 0) recommendedAction = 'DRAFT_WITH_SPLIT_TAX_CODES';

  return {
    severity,
    recommendedAction,
    atoThresholdTier,
    abnCheck: {
      valid: abnCheck.valid,
      formatted: abnCheck.formatted,
      remainder: abnCheck.remainder,
      reason: abnCheck.reason,
    },
    amountsAud: {
      taxableExGst,
      gstFreeTotal,
      inputTaxedTotal,
      basExcludedTotal,
      importGstLine,
      expectedGst: docType === 'credit_note' ? -expectedGst : expectedGst,
      statedGst,
      computedTotalIncGst,
      statedTotalIncGst,
      naiveDiv11Gst,
      naiveGstErrorAud: naiveGstAbsErrorAud,
      naiveDiv11OverclaimTrap: naiveGstAbsErrorAud > 0.05,
      gstDeltaAud,
      noAbnWithholdingExposureAud: noAbnWithholdingAud,
    },
    lineBreakdown,
    erpStack: stack,
    flags,
    benchmarkContextDec2026: {
      study: '24-Fixture Australian Xero/MYOB/Cin7 Invoice GST Benchmark (13 December 2026)',
      naiveTotalDiv11PassPct: 8,
      naiveTotalDiv11SilentGstErrorAud: 3351.17,
      standardOcrPassPct: 42,
      deterministicGatePassPct: 100,
      referenceUrl: 'https://theaiconsultancy.com.au/xero-myob-cin7-ai-invoice-gst-benchmark-australia/',
    },
    disclaimer: 'Deterministic accounting validation helper only; confirm BAS coding and tax treatment with a registered Australian BAS Agent or Tax Agent.',
  };
}

/**
 * Tool 3: Audits a privacy policy snippet against Australian Privacy Act 1988 (Cth)
 * APP 1.7-1.9 Automated Decision-Making (commenced 10 December 2026) and APP 8 overseas disclosure.
 */
export function auditApp17AdmClause(args = {}) {
  const policyText = String(args.policyText || '').trim();
  const orgName = String(args.organisationName || '[Your Organisation Name]').trim().replace(/[\u2014\u2013]/g, '-').slice(0, 80);
  const sector = String(args.sector || 'general').toLowerCase().trim();
  const usesPersonalInfoForDecisions = args.usesPersonalInfoForDecisions !== false;

  const findSnippet = (regex) => {
    const m = policyText.match(regex);
    if (!m) return null;
    const idx = m.index ?? 0;
    const start = Math.max(0, idx - 45);
    const end = Math.min(policyText.length, idx + m[0].length + 65);
    return policyText.slice(start, end).replace(/\s+/g, ' ').trim();
  };

  const checks = [
    {
      id: 'privacy_act_reference',
      label: 'Cites Australian Privacy Act 1988 / Australian Privacy Principles (APPs)',
      weight: 10,
      regex: /\b(privacy act\s*1988|australian privacy principles|\bapps?\b|oaic|office of the australian information commissioner)\b/i,
      remediation: 'Reference the Privacy Act 1988 (Cth) and Australian Privacy Principles (APPs) clearly at the top of the policy.',
    },
    {
      id: 'adm_or_ai_disclosure',
      label: 'Discloses Automated Decision-Making (ADM) or AI systems operating on personal information',
      weight: 18,
      regex: /\b(automated decision[\s-]?making|automated decisions?|computer program[s]?[^.]{0,60}decision|artificial intelligence|\bai\b\s+(?:tools?|systems?|models?|automated)|algorithmic decision)\b/i,
      remediation: 'Add a dedicated Automated Decision-Making section describing where software or AI tools use personal information to make or assist decisions.',
    },
    {
      id: 'explicit_app_1_7_1_9',
      label: 'Explicitly cites APP 1.7, APP 1.8, or APP 1.9 statutory transparency duties (commenced 10 Dec 2026)',
      weight: 12,
      regex: /\b(app\s*1\.[789]|australian privacy principle\s*1\.[789]|privacy and other legislation amendment act\s*2024)\b/i,
      remediation: 'Reference APP 1.7 to 1.9 explicitly so customers, auditors, and procurement teams can map your disclosures to the 10 December 2026 requirements.',
    },
    {
      id: 'app_1_8_a_data_kinds',
      label: 'APP 1.8(a): Identifies the kinds of personal information used in automated decisions',
      weight: 12,
      regex: /\b(kinds? of personal information|types? of personal information|personal information (?:used|processed|analysed)[^.]{0,60}(?:automated|computer program|ai|scoring|decision))\b/i,
      remediation: 'Enumerate specific categories of personal information fed into scoring, triage, eligibility, or screening programs (APP 1.8(a)).',
    },
    {
      id: 'app_1_8_b_solely_automated',
      label: 'APP 1.8(b): Specifies decisions made solely by computer programs (or states none)',
      weight: 10,
      regex: /\b(solely by (?:a )?computer program|made solely by automated|fully automated decision|do not (?:currently )?(?:rely on|make)[^.]{0,50}solely)\b/i,
      remediation: 'State which significant decisions are made solely by computer programs, or confirm explicitly that no solely automated significant decisions are made (APP 1.8(b)).',
    },
    {
      id: 'app_1_8_c_substantially_assisted',
      label: 'APP 1.8(c): Specifies decisions substantially and directly assisted by computer programs',
      weight: 10,
      regex: /\b(substantially and directly|substantially assist|human[\s-]in[\s-]the[\s-]loop|assisted by (?:a )?computer program|human review|reviewed by (?:a |our )?(?:staff|human|officer|clinician))\b/i,
      remediation: 'Identify decisions where software ranking, triage, or scoring substantially and directly assists a human decision-maker (APP 1.8(c)).',
    },
    {
      id: 'app_8_overseas_disclosure',
      label: 'APP 8: Discloses cross-border / overseas data recipients and likely countries',
      weight: 12,
      regex: /\b(app\s*8|overseas recipients?|cross[\s-]?border|outside australia|united states|\busa\b|singapore|united kingdom|european union|new zealand)\b/i,
      remediation: 'Document APP 8 cross-border disclosures including countries where AI API providers or cloud subprocessors process personal information.',
    },
    {
      id: 'zero_training_zdr',
      label: 'States zero-model-training / zero-data-retention (ZDR) boundary for AI vendors',
      weight: 6,
      regex: /\b(do not train|not used to train|zero[\s-]?data[\s-]?retention|\bzdr\b|zero[\s-]?training|no model training)\b/i,
      remediation: 'Confirm whether commercial zero-data-retention / non-training AI API terms apply so client or patient records never train external foundation models.',
    },
    {
      id: 'au_data_residency',
      label: 'States Australian onshore cloud hosting / data residency controls',
      weight: 4,
      regex: /\b(hosted in australia|stored in australia|australian (?:servers?|data cent(?:re|er)s?|cloud|region)|ap-southeast-2|ap-southeast-4|australia east|onshore)\b/i,
      remediation: 'Specify Australian cloud hosting regions (e.g. Sydney/Melbourne) where applicable.',
    },
    {
      id: 'privacy_officer_review_contact',
      label: 'Provides Privacy Officer / human review enquiry contact path',
      weight: 6,
      regex: /\b(privacy officer|contact us|request human review|privacy@[a-z0-9.-]+|enquir(?:e|y|ies)|complaint)\b/i,
      remediation: 'Include a clear Privacy Officer email and process for individuals to enquire or request human review of an automated outcome.',
    },
  ];

  let score = 0;
  const results = checks.map((c) => {
    const excerpt = policyText ? findSnippet(c.regex) : null;
    const passed = Boolean(excerpt);
    if (passed) score += c.weight;
    return {
      id: c.id,
      label: c.label,
      passed,
      weight: c.weight,
      matchedExcerpt: excerpt,
      remediation: passed ? null : c.remediation,
    };
  });

  const missingItems = results.filter((r) => !r.passed);
  let readinessBand = 'HIGH_GAP';
  if (!policyText) readinessBand = 'NO_TEXT_SUPPLIED';
  else if (score >= 80) readinessBand = 'STRONG_ALIGNMENT';
  else if (score >= 50) readinessBand = 'PARTIAL_ALIGNMENT';

  const sampleClauseDraft = [
    `Automated decision-making (APP 1.7 to 1.9 Disclosure Draft for ${orgName})`,
    `${orgName} uses software systems and commercial AI tools with zero-data-retention API terms to support selected workflows. Where a computer program uses personal information to make, or substantially and directly assist in making, a decision that could reasonably be expected to significantly affect an individual's rights or interests:`,
    '1. Kinds of personal information used (APP 1.8(a)): [list application, account, eligibility, or referral data categories].',
    '2. Solely automated decisions (APP 1.8(b)): [list any solely automated approvals/declines, or state none].',
    '3. Substantially assisted decisions (APP 1.8(c)): [list ranking, triage, or scoring workflows reviewed by named staff].',
    '4. Cross-border AI processing (APP 8): Personal information is hosted in Australia where available; any overseas commercial API recipients (e.g. United States, Singapore) operate under APP 8 contractual safeguards and non-training terms.',
    '5. Enquiries & human review: Contact our Privacy Officer at [privacy@yourdomain.com.au] to enquire or request human review.',
  ].join('\n');

  const benchmarkMap = {
    health: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-health-ndis-study-2026'),
    ndis: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-health-ndis-study-2026'),
    legal: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-legal-accounting-study-2026'),
    accounting: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-legal-accounting-study-2026'),
    finance: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-financial-services-cps230-study-2026'),
    banking: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-financial-services-cps230-study-2026'),
    mortgage: AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-financial-services-cps230-study-2026'),
  };
  const sectorStudy = benchmarkMap[sector] || AU_SECTOR_STUDIES_DEC_2026.studies.find((s) => s.id === 'au-adm-50-verified');

  return {
    organisationName: orgName,
    usesPersonalInfoForDecisions,
    readinessScore: score,
    maxScore: 100,
    readinessBand,
    passedCount: results.length - missingItems.length,
    totalChecks: results.length,
    checklist: results,
    priorityRemediations: missingItems.map((m) => `${m.id}: ${m.remediation}`),
    draftClauseTemplate: sampleClauseDraft,
    empiricalBenchmarkDec2026: {
      combinedPrivacyCohort160Policies: AU_SECTOR_STUDIES_DEC_2026.synthesis.privacyPolicyCohort,
      matchedSectorStudy: sectorStudy,
      interactiveToolUrl: 'https://theaiconsultancy.com.au/app-1-7-adm-compliance-checker-australia/',
    },
    statutoryBasis: 'Privacy Act 1988 (Cth), APP 1.7 to 1.9 (inserted by the Privacy and Other Legislation Amendment Act 2024, commenced 10 December 2026) and APP 8.',
    disclaimer: 'Automated text screening and drafting helper only; not legal advice. Have Australian privacy counsel review your published APP Privacy Policy.',
  };
}

const AU_PLATFORMS = {
  zapier: {
    id: 'zapier',
    label: 'Zapier (Professional / Team)',
    billingUnit: 'Tasks (per action step)',
    basePlanAud: 46,
    baseUnits: 750,
    ratePer10kUnitsAud: 225,
    exitPortability: 'Low: proprietary Zap JSON and OAuth tokens tied to agency workspace.',
  },
  make: {
    id: 'make',
    label: 'Make.com (Pro / Teams)',
    billingUnit: 'Operations / credits (every module counts)',
    basePlanAud: 32,
    baseUnits: 10000,
    ratePer10kUnitsAud: 26,
    exitPortability: 'Medium-Low: blueprint exports exist, but credentials and error queues must be rewired.',
  },
  n8n_cloud: {
    id: 'n8n_cloud',
    label: 'n8n Cloud (Pro Managed)',
    billingUnit: 'Full workflow executions (flat per run)',
    basePlanAud: 92,
    baseUnits: 10000,
    ratePer10kUnitsAud: 55,
    exitPortability: 'Medium-High: JSON workflow graphs can migrate to self-hosted Docker if credentials are handed over.',
  },
  ghl_agency: {
    id: 'ghl_agency',
    label: 'Agency White-Label SaaS / GoHighLevel Stack',
    billingUnit: 'Sub-account rent + metered AI/SMS/voice markup',
    basePlanAud: 297,
    baseUnits: 10000,
    ratePer10kUnitsAud: 35,
    exitPortability: 'Very Low: snapshots, numbers, pipelines, and prompts remain inside agency master account.',
  },
};

const LOCKIN_CHECKS = [
  { id: 'writtenIp', label: '100% written source-code, prompt & workflow IP assignment' },
  { id: 'clientTenant', label: 'Deployed inside your own AU AWS / Azure / GCP / Cloudflare account' },
  { id: 'privacyZdr', label: 'Written Privacy Act APP 8 & zero-data-retention (ZDR) API clause' },
  { id: 'humanGate', label: 'Human approval gate & exception queue before Xero / ERP writes' },
  { id: 'cleanExit', label: 'Zero ongoing platform licence fee & written exit runbook' },
  { id: 'transparentScope', label: 'Fixed Week 6 deliverable tested on 50 historical records' },
];

/**
 * Tool 4: 3-Year Australian AI automation TCO & vendor lock-in estimator
 * (rented SaaS/Zapier/Make/n8n/GHL retainer vs client-owned AU cloud tenant).
 */
export function estimateAuAiTco(args = {}) {
  const platformId = AU_PLATFORMS[args.platform] ? args.platform : 'zapier';
  const platform = AU_PLATFORMS[platformId];
  const workflows = Math.max(1, Math.min(20, Math.round(Number(args.workflows) || 3)));
  const monthlyRuns = Math.max(100, Math.min(250000, Math.round(Number(args.monthlyRuns) || 15000)));
  const opsPerRun = Math.max(2, Math.min(40, Math.round(Number(args.opsPerRun) || 8)));
  const agencySetupAud = Math.max(0, Math.min(150000, Math.round(Number(args.agencySetupAud ?? 7500))));
  const agencyRetainerAud = Math.max(0, Math.min(50000, Math.round(Number(args.agencyRetainerAud ?? 2400))));
  const customBuildAud = Math.max(2000, Math.min(300000, Math.round(Number(args.customBuildAud) || 22000)));
  const customCloudMonthlyAud = Math.max(20, Math.min(10000, Math.round(Number(args.customCloudMonthlyAud) || 240)));
  const customAnnualTuningAud = Math.max(0, Math.min(50000, Math.round(Number(args.customAnnualTuningAud ?? 3600))));

  const checksIn = args.checks || {};
  const checks = {
    writtenIp: Boolean(checksIn.writtenIp),
    clientTenant: Boolean(checksIn.clientTenant),
    privacyZdr: Boolean(checksIn.privacyZdr),
    humanGate: Boolean(checksIn.humanGate),
    cleanExit: Boolean(checksIn.cleanExit),
    transparentScope: Boolean(checksIn.transparentScope),
  };
  const passedChecks = Object.values(checks).filter(Boolean).length;
  const maxChecks = LOCKIN_CHECKS.length;

  const billableUnits = (platform.id === 'n8n_cloud' || platform.id === 'ghl_agency') ? monthlyRuns : monthlyRuns * opsPerRun;
  const extraUnits = Math.max(0, billableUnits - platform.baseUnits);
  const platformMonthlyAud = Math.round(platform.basePlanAud + (extraUnits / 10000) * platform.ratePer10kUnitsAud);
  const agencyMonthlyTotalAud = agencyRetainerAud + platformMonthlyAud;
  const customMonthlyAvgAud = customCloudMonthlyAud + Math.round(customAnnualTuningAud / 12);

  const exitLockInPenaltyAud = (!checks.writtenIp || !checks.clientTenant)
    ? Math.round(customBuildAud * (!checks.writtenIp && !checks.clientTenant ? 0.65 : 0.35))
    : 0;

  const agencyY1Aud = agencySetupAud + agencyMonthlyTotalAud * 12;
  const agencyY2Aud = agencySetupAud + agencyMonthlyTotalAud * 24;
  const agencyY3Aud = agencySetupAud + agencyMonthlyTotalAud * 36;
  const agencyY3WithExitAud = agencyY3Aud + exitLockInPenaltyAud;

  const customY1Aud = customBuildAud + customCloudMonthlyAud * 12;
  const customY2Aud = customBuildAud + customCloudMonthlyAud * 24 + customAnnualTuningAud;
  const customY3Aud = customBuildAud + customCloudMonthlyAud * 36 + customAnnualTuningAud * 2;

  const threeYearSavingsAud = agencyY3Aud - customY3Aud;
  const threeYearSavingsWithExitAud = agencyY3WithExitAud - customY3Aud;

  let breakEvenMonth = null;
  for (let m = 1; m <= 36; m += 1) {
    const agCum = agencySetupAud + agencyMonthlyTotalAud * m;
    const cuCum = customBuildAud + customCloudMonthlyAud * m + (m > 12 ? customAnnualTuningAud : 0) + (m > 24 ? customAnnualTuningAud : 0);
    if (cuCum <= agCum) {
      breakEvenMonth = m;
      break;
    }
  }

  const isMicroVolume = workflows <= 1 && monthlyRuns <= 1500 && agencyRetainerAud <= 800;
  let verdict = 'MODERATE AGENCY DEPENDENCY (Negotiate IP & Tenant Clauses)';
  if (isMicroVolume) {
    verdict = 'BUY OFF-THE-SHELF NATIVE SAAS FIRST (Skip Both Retainers & Custom Builds)';
  } else if (passedChecks <= 2 || (!checks.writtenIp && !checks.clientTenant)) {
    verdict = 'HIGH RENT-LOCK TRAP (Do Not Sign Without IP & Tenant Handover)';
  } else if (passedChecks >= 5 && threeYearSavingsAud > 0) {
    verdict = 'STRONG OWNED-STACK ECONOMICS (Low Lock-In Risk)';
  } else if (threeYearSavingsAud <= 0) {
    verdict = 'LIGHTWEIGHT STACK WINS ON 3-YEAR COST (Keep Client-Owned Credentials)';
  }

  const missingClauses = LOCKIN_CHECKS.filter((c) => !checks[c.id]).map((c) => c.label);

  return {
    verdict,
    inputs: {
      platform: platform.id,
      platformLabel: platform.label,
      workflows,
      monthlyRuns,
      opsPerRun,
      billableUnitsPerMonth: billableUnits,
    },
    rentedAgencyModelAud: {
      setupAud: agencySetupAud,
      retainerMonthlyAud: agencyRetainerAud,
      platformMeteringMonthlyAud: platformMonthlyAud,
      combinedMonthlyAud: agencyMonthlyTotalAud,
      year1Aud: agencyY1Aud,
      year2Aud: agencyY2Aud,
      year3Aud: agencyY3Aud,
      exitLockInPenaltyAud,
      year3WithExitExposureAud: agencyY3WithExitAud,
      exitPortability: platform.exitPortability,
    },
    ownedAuCloudModelAud: {
      buildAud: customBuildAud,
      cloudMonthlyAud: customCloudMonthlyAud,
      annualTuningAud: customAnnualTuningAud,
      effectiveMonthlyAvgAud: customMonthlyAvgAud,
      year1Aud: customY1Aud,
      year2Aud: customY2Aud,
      year3Aud: customY3Aud,
    },
    comparison: {
      threeYearSavingsAud,
      threeYearSavingsWithExitAud,
      breakEvenMonth,
      lockInAuditScore: `${passedChecks}/${maxChecks}`,
      missingGovernanceClauses: missingClauses,
    },
    benchmarkContextDec2026: {
      study: '52-Site Australian AI Automation Agency Transparency Study (14 December 2026)',
      pitchesAiOrAutoPct: 87,
      mentionsNoCodePct: 31,
      explicitCodeOrIpOwnershipPct: 4,
      statesAuCloudOrTenantPct: 15,
      citesPrivacyActOrZdrPct: 12,
      referenceUrl: 'https://theaiconsultancy.com.au/ai-automation-agency-tco-lockin-benchmark-australia/',
    },
    disclaimer: 'Operational procurement modelling tool only; not legal or financial advice.',
  };
}

const STATE_NAME_ALIASES = {
  'NEW SOUTH WALES': 'NSW',
  SYDNEY: 'NSW',
  VICTORIA: 'VIC',
  MELBOURNE: 'VIC',
  QUEENSLAND: 'QLD',
  BRISBANE: 'QLD',
  'WESTERN AUSTRALIA': 'WA',
  PERTH: 'WA',
  'SOUTH AUSTRALIA': 'SA',
  ADELAIDE: 'SA',
  TASMANIA: 'TAS',
  HOBART: 'TAS',
  'AUSTRALIAN CAPITAL TERRITORY': 'ACT',
  CANBERRA: 'ACT',
  'NORTHERN TERRITORY': 'NT',
  DARWIN: 'NT',
  AUSTRALIA: 'ALL',
  NATIONAL: 'ALL',
};

/**
 * Tool 5: Returns exact ABS 8165.0 June 2026 business counts, YoY growth %, 4-year survival %,
 * public-sector AI governance framework, and Dec 2026 empirical AU sector benchmark stats.
 */
export function getAuStateAiBenchmark(args = {}) {
  const rawState = String(args.state || 'ALL').trim().toUpperCase();
  const resolvedState = AU_STATES_BENCHMARK_2026[rawState]
    ? rawState
    : (STATE_NAME_ALIASES[rawState] || rawState);
  const rawSector = args.sector ? String(args.sector).trim().toLowerCase() : '';

  const matchStudiesForSector = (sectorQuery) => {
    if (!sectorQuery || sectorQuery === 'all') return AU_SECTOR_STUDIES_DEC_2026.studies;
    const matched = AU_SECTOR_STUDIES_DEC_2026.studies.filter(
      (s) => s.id.toLowerCase().includes(sectorQuery) ||
        s.title.toLowerCase().includes(sectorQuery) ||
        s.sectorKeys.some((k) => k.includes(sectorQuery) || sectorQuery.includes(k))
    );
    return matched.length > 0 ? matched : AU_SECTOR_STUDIES_DEC_2026.studies;
  };

  if (resolvedState === 'ALL') {
    return {
      scope: 'NATIONAL_AUSTRALIA',
      absNationalSnapshot: ABS_NATIONAL_SNAPSHOT_JUN_2026,
      statesSummary: Object.values(AU_STATES_BENCHMARK_2026).map((st) => ({
        code: st.code,
        name: st.name,
        capital: st.capital,
        absBusinessesJun2026: st.absBusinessesJun2026,
        shareOfAustraliaPct: st.shareOfAustraliaPct,
        growthPct2025_26: st.growthPct2025_26,
        fourYearSurvivalRatePct: st.fourYearSurvivalRatePct,
        publicSectorAiPolicyTitle: st.publicSectorAiPolicy.title,
      })),
      empiricalSynthesisDec2026: AU_SECTOR_STUDIES_DEC_2026.synthesis,
      sectorStudies: matchStudiesForSector(rawSector),
      assetsIndex: AU_ASSETS_INDEX,
    };
  }

  const stateObj = AU_STATES_BENCHMARK_2026[resolvedState];
  if (!stateObj) {
    throw new Error(`Unknown Australian state/territory "${args.state}". Valid codes: NSW, VIC, QLD, WA, SA, TAS, ACT, NT, or ALL.`);
  }

  const relevantStudies = rawSector
    ? matchStudiesForSector(rawSector)
    : AU_SECTOR_STUDIES_DEC_2026.studies.filter((s) => stateObj.relevantStudies.includes(s.id));

  return {
    scope: 'STATE_TERRITORY',
    state: stateObj,
    absNationalComparison: {
      totalActivelyTradingBusinessesJun2026: ABS_NATIONAL_SNAPSHOT_JUN_2026.totalActivelyTradingBusinessesJun2026,
      annualGrowthPct2025_26: ABS_NATIONAL_SNAPSHOT_JUN_2026.annualGrowthPct2025_26,
      nationalFourYearSurvivalRatePct: ABS_NATIONAL_SNAPSHOT_JUN_2026.nationalFourYearSurvivalRatePct,
      release: ABS_NATIONAL_SNAPSHOT_JUN_2026.release,
      sourceUrl: ABS_NATIONAL_SNAPSHOT_JUN_2026.sourceUrl,
    },
    empiricalSynthesisDec2026: AU_SECTOR_STUDIES_DEC_2026.synthesis,
    relevantEmpiricalStudies: relevantStudies,
    referenceUrl: 'https://theaiconsultancy.com.au/research/',
  };
}

/**
 * Tool 6: Query any of the 11 Dec 2026 Australian empirical sector AI governance benchmarks
 * (611 readable AU organisations from 824 checked URLs + 24 ATO invoice fixtures).
 */
export function getAuSectorAiBenchmark(args = {}) {
  const rawSector = String(args.sector || 'all').trim().toLowerCase();
  if (!rawSector || rawSector === 'all') {
    return {
      scope: 'ALL_AUSTRALIAN_SECTORS',
      researchHubUrl: 'https://theaiconsultancy.com.au/research/',
      zenodoConceptDoi: AU_ASSETS_INDEX.zenodoConceptDoi,
      synthesis: AU_SECTOR_STUDIES_DEC_2026.synthesis,
      studiesCount: AU_SECTOR_STUDIES_DEC_2026.studies.length,
      studies: AU_SECTOR_STUDIES_DEC_2026.studies,
    };
  }
  const matched = AU_SECTOR_STUDIES_DEC_2026.studies.filter(
    (s) => s.id.toLowerCase().includes(rawSector) ||
      s.title.toLowerCase().includes(rawSector) ||
      s.sectorKeys.some((k) => k.includes(rawSector) || rawSector.includes(k))
  );
  if (matched.length === 0) {
    throw new Error(`No Australian sector study matched "${args.sector}". Try: all, adm, agencies, health, ndis, legal, accounting, xero, construction, supply-chain, mining, wholesale, property, strata, retail, hospitality, payroll, education, university, tafe, rto, finance, banking, mortgage, cps230, manufacturing, agribusiness.`);
  }
  return {
    scope: 'MATCHED_AUSTRALIAN_SECTORS',
    query: rawSector,
    researchHubUrl: 'https://theaiconsultancy.com.au/research/',
    openDataCatalogUrl: AU_OPEN_DATASETS_MANIFEST_DEC_2026.catalogUrl,
    zenodoConceptDoi: AU_ASSETS_INDEX.zenodoConceptDoi,
    synthesis: AU_SECTOR_STUDIES_DEC_2026.synthesis,
    matchedCount: matched.length,
    studies: matched,
  };
}

/**
 * Tool 7: Return the offline canonical manifest of static CSV/JSON open datasets
 * (with SHA-256 checksums, row counts, byte sizes, and MIT/CC-BY-4.0 licence URLs).
 */
export function getAuOpenDatasetManifest(args = {}) {
  const rawId = args.datasetId ? String(args.datasetId).trim().toLowerCase() : '';
  const rawFormat = args.format ? String(args.format).trim().toLowerCase() : 'all';
  if (!['all', 'csv', 'json'].includes(rawFormat)) {
    throw new Error(`Unsupported format "${args.format}". Valid values: all, csv, json.`);
  }

  let datasets = AU_OPEN_DATASETS_MANIFEST_DEC_2026.datasets;
  if (rawId && rawId !== 'all') {
    datasets = datasets.filter(
      (d) => d.id.toLowerCase().includes(rawId) ||
        d.name.toLowerCase().includes(rawId) ||
        d.stem.toLowerCase().includes(rawId)
    );
    if (datasets.length === 0) {
      throw new Error(`No open dataset matched "${args.datasetId}". Valid IDs: ${AU_OPEN_DATASETS_MANIFEST_DEC_2026.datasets.map((d) => d.id).join(', ')}.`);
    }
  }

  const mapped = datasets.map((d) => ({
    ...d,
    files: rawFormat === 'all'
      ? d.files
      : d.files.filter((f) => (rawFormat === 'csv' ? f.encodingFormat === 'text/csv' : f.encodingFormat === 'application/json')),
  }));

  return {
    schemaVersion: AU_OPEN_DATASETS_MANIFEST_DEC_2026.schemaVersion,
    publisher: AU_OPEN_DATASETS_MANIFEST_DEC_2026.publisher,
    releaseDate: AU_OPEN_DATASETS_MANIFEST_DEC_2026.releaseDate,
    catalogUrl: AU_OPEN_DATASETS_MANIFEST_DEC_2026.catalogUrl,
    manifestUrl: AU_OPEN_DATASETS_MANIFEST_DEC_2026.manifestUrl || `${AU_OPEN_DATASETS_MANIFEST_DEC_2026.catalogUrl}manifest.json`,
    researchHubUrl: AU_OPEN_DATASETS_MANIFEST_DEC_2026.researchHubUrl,
    licenceUrl: AU_OPEN_DATASETS_MANIFEST_DEC_2026.licenceUrl,
    formatFilter: rawFormat,
    datasetCount: mapped.length,
    totalFiles: mapped.reduce((n, d) => n + d.files.length, 0),
    datasets: mapped,
  };
}

/**
 * Tool 8: Map active Australian AI laws, Privacy Act ss 6D-6E / APP 1.7-1.9 / APP 8 / Part IIIC,
 * ACL s 18 / ASIC Act s 12DA, Fair Work consultation, TIA Act call recording, APRA CPS 230,
 * TGA 10 Nov 2026 CDSS Sch 4 Pt 2 item 2.15 and National AI Centre Essential AI Practices.
 */
export function checkAuAiLaws(args = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const checks = [
    ['turnover_tier', 'turnoverTier', LAW_TURNOVER_TIERS],
    ['sector', 'sector', LAW_SECTORS],
    ['ai_decision_use', 'aiDecisionUse', LAW_DECISION_USES],
    ['phone_recording', 'phoneRecording', LAW_PHONE_MODES],
    ['overseas_data', 'overseasData', LAW_OVERSEAS_MODES],
    ['workplace_use', 'workplaceUse', LAW_WORKPLACE_MODES],
  ];
  const allowedParams = new Set(checks.map(([param]) => param));
  for (const key of Object.keys(args)) {
    if (!allowedParams.has(key)) {
      throw new Error(`Unknown parameter "${key}". Allowed parameters: ${Array.from(allowedParams).join(', ')}.`);
    }
  }
  const mapped = {};
  for (const [param, key, dict] of checks) {
    if (!Object.prototype.hasOwnProperty.call(args, param) || args[param] === undefined) {
      continue;
    }
    const val = args[param];
    if (typeof val !== 'string') {
      throw new Error(`Invalid ${param}: expected a string matching one of: ${Object.keys(dict).join(', ')}.`);
    }
    if (!Object.prototype.hasOwnProperty.call(dict, val)) {
      throw new Error(`Invalid ${param} "${val}". Expected one of: ${Object.keys(dict).join(', ')}.`);
    }
    mapped[key] = val;
  }
  return {
    sourceUrl: 'https://theaiconsultancy.com.au/ai-laws-australia/',
    note: 'Operational engineering readiness map verified 17 December 2026; not legal advice. Confirm statutory duties with Australian legal counsel.',
    ...evaluateAuAiLaws(mapped),
  };
}

const DEFAULT_API_BASE = 'https://theaiconsultancy.com.au';

const ADM_REGISTER_TIERS = new Set([
  'customer_au_review',
  'customer_au_query',
  'internal_oversight_only',
  'overseas_or_conditional',
  'none_observed',
]);

const QLD_PAYMENT_SORTS = new Set([
  'late_value_desc',
  'late_rate_desc',
  'late_rate_asc',
  'mean_days_desc',
  'invoices_desc',
  'penalty_desc',
]);

const FED_GOV_AI_STANCES = new Set([
  'used_with_oversight',
  'explicitly_not_used_for_decisions',
  'exploratory_only',
  'not_addressed',
]);

function resolveApiBase(overrideBase) {
  const raw = overrideBase || process.env.AU_COMPLIANCE_API_BASE || DEFAULT_API_BASE;
  return String(raw).trim().replace(/\/+$/, '');
}

async function fetchPublicApiJson(pathname, queryParams = {}, options = {}) {
  const base = resolveApiBase(options.apiBase);
  const url = new URL(`${base}${pathname}`);
  for (const [k, v] of Object.entries(queryParams)) {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v));
    }
  }
  const fetchFn = options.fetchImpl || globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    throw new Error('Global fetch API is unavailable; Node.js 18+ is required to proxy live API tools.');
  }
  const res = await fetchFn(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'User-Agent': 'au-compliance-mcp/1.9.0',
    },
    signal: AbortSignal.timeout(options.timeoutMs || 10000),
  });
  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error(`Invalid JSON response from ${url.pathname} (HTTP ${res.status}).`);
  }
  if (!res.ok || (body && body.ok === false)) {
    const detail = body && body.error ? body.error : `HTTP ${res.status}`;
    throw new Error(`API proxy error for ${url.pathname}: ${detail}`);
  }
  return body;
}

/**
 * Tool 9: Read-only proxy for GET /api/v1/adm-register (167 verified AU orgs, 7 sectors, CC-BY-4.0).
 * 128 ADM wording (117 active operational ADM + 11 non-use); 26/117 (22%) express AU customer review
 * (21 explicit human + 5 review-request route without explicit human word); 19/117 (16%) AU query
 * (incl. P&N Bank recoded to customer_au_query); 23/117 (20%) internal oversight only.
 * ANU is expressly covered by the Commonwealth Privacy Act 1988 per OAIC guidance.
 */
export async function lookupAuAdmRegister(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowedParams = new Set(['q', 'sector', 'tier', 'explicit_app17', 'limit']);
  for (const key of Object.keys(args)) {
    if (!allowedParams.has(key)) {
      throw new Error(`Unknown parameter "${key}". Allowed parameters: ${Array.from(allowedParams).join(', ')}.`);
    }
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.sector !== undefined) {
    if (typeof args.sector !== 'string') throw new Error('sector must be a string.');
    if (args.sector.trim()) params.sector = args.sector.trim();
  }
  if (args.tier !== undefined && args.tier !== '') {
    if (typeof args.tier !== 'string' || !ADM_REGISTER_TIERS.has(args.tier.trim())) {
      throw new Error(`Invalid tier "${String(args.tier)}". Expected one of: ${Array.from(ADM_REGISTER_TIERS).join(', ')}.`);
    }
    params.tier = args.tier.trim();
  }
  if (args.explicit_app17 !== undefined) {
    if (typeof args.explicit_app17 !== 'boolean') {
      throw new Error('explicit_app17 must be a boolean (true or false).');
    }
    params.explicit_app17 = args.explicit_app17 ? 'true' : 'false';
  }
  if (args.limit !== undefined && args.limit !== null && args.limit !== '') {
    const parsed = Number(args.limit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 200) {
      throw new Error('limit must be an integer between 1 and 200.');
    }
    params.limit = parsed;
  }
  return fetchPublicApiJson('/api/v1/adm-register', params, options);
}

/**
 * Tool 10: Read-only proxy for GET /api/v1/qld-payments (20 active QLD departments, 815,275 SME invoices, CC-BY-4.0).
 * August 2025 policy: fewer than 20 employees, eligible invoices of any value, written claim, A$20 GST-ex min, fixed 12.43% p.a. FY 2026-27 QRO unpaid tax interest rate (independent of financing rate).
 */
export async function lookupQldGovPayments(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowedParams = new Set(['q', 'sort', 'include_quarters']);
  for (const key of Object.keys(args)) {
    if (!allowedParams.has(key)) {
      throw new Error(`Unknown parameter "${key}". Allowed parameters: ${Array.from(allowedParams).join(', ')}.`);
    }
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.sort !== undefined && args.sort !== '') {
    if (typeof args.sort !== 'string' || !QLD_PAYMENT_SORTS.has(args.sort.trim())) {
      throw new Error(`Invalid sort "${String(args.sort)}". Expected one of: ${Array.from(QLD_PAYMENT_SORTS).join(', ')}.`);
    }
    params.sort = args.sort.trim();
  }
  if (args.include_quarters !== undefined) {
    if (typeof args.include_quarters !== 'boolean') {
      throw new Error('include_quarters must be a boolean (true or false).');
    }
    params.include_quarters = args.include_quarters ? 'true' : 'false';
  }
  return fetchPublicApiJson('/api/v1/qld-payments', params, options);
}

/**
 * Tool 11: Read-only proxy for GET /api/v1/gov-ai-transparency (46 Commonwealth agency AI transparency
 * statements across 13 PGPA portfolio groups under 12 DTA Standard v2.2 checks incl. defence_nic scope;
 * 34 named / 12 not named on-page Accountable Official role titles; 24/46 restrict/state no autonomous
 * decision AI; DTA scorer keeps website publication mandatory, global menu link optional, and defaults
 * absent/null/empty entityScope to "unverified"; CC-BY-4.0).
 */
export async function lookupAuFedGovAi(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowedParams = new Set(['q', 'portfolio', 'adm_stance', 'public_facing']);
  for (const key of Object.keys(args)) {
    if (!allowedParams.has(key)) {
      throw new Error(`Unknown parameter "${key}". Allowed parameters: ${Array.from(allowedParams).join(', ')}.`);
    }
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.portfolio !== undefined) {
    if (typeof args.portfolio !== 'string') throw new Error('portfolio must be a string.');
    if (args.portfolio.trim()) params.portfolio = args.portfolio.trim();
  }
  if (args.adm_stance !== undefined && args.adm_stance !== '') {
    if (typeof args.adm_stance !== 'string' || !FED_GOV_AI_STANCES.has(args.adm_stance.trim())) {
      throw new Error(`Invalid adm_stance "${String(args.adm_stance)}". Expected one of: ${Array.from(FED_GOV_AI_STANCES).join(', ')}.`);
    }
    params.adm_stance = args.adm_stance.trim();
  }
  if (args.public_facing !== undefined) {
    if (typeof args.public_facing !== 'boolean') {
      throw new Error('public_facing must be a boolean (true or false).');
    }
    params.public_facing = args.public_facing ? 'true' : 'false';
  }
  return fetchPublicApiJson('/api/v1/gov-ai-transparency', params, options);
}

const AUSTENDER_METHODS = new Set(['open', 'limited']);
const AUSTENDER_ROLLUPS = new Set([
  'au_smes_and_specialists',
  'big4_global_and_multinational',
  'govt_universities_and_nonprofit',
  'au_large_corp_and_resellers',
  'overseas_specialist_other',
]);
const AUSTENDER_CATEGORIES = new Set([
  'ai_delivery_and_engineering',
  'ai_talent_and_labour_hire',
  'ai_strategy_governance_and_research',
  'ai_software_and_licenses',
  'ai_training_and_uplift',
  'rpa_and_intelligent_automation',
]);

/**
 * Tool 12: Read-only proxy for GET /api/v1/austender-ai-spend (134 audited AI and automation-related
 * Commonwealth contract notices reviewed from 111,423 AusTender OCDS notices, 1 Jan 2025 to 19 Dec 2026,
 * RMG 423 reported maximum contract values, CC-BY).
 * GRDC is prescribed under PGPA Rule 2014 s 30; 3 verbatim Anthropic PBC vs 2 ASD Anthropic Team T1
 * (analyst-normalised); Nous Group in au_large_corp_and_resellers; 59 AU private/specialist contracts
 * (52 firms); 7/6/4 Copilot split across 17 notices; 12 Appendix A exemptions restored (25 populated,
 * 35 blank); +15.95% net / +81.52% amended subset.
 */
export async function lookupAuAusTenderAi(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowedParams = new Set(['q', 'method', 'supplier_rollup', 'category', 'limit']);
  for (const key of Object.keys(args)) {
    if (!allowedParams.has(key)) {
      throw new Error(`Unknown parameter "${key}". Allowed parameters: ${Array.from(allowedParams).join(', ')}.`);
    }
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.method !== undefined && args.method !== '') {
    if (typeof args.method !== 'string' || !AUSTENDER_METHODS.has(args.method.trim())) {
      throw new Error(`Invalid method "${String(args.method)}". Expected one of: open, limited.`);
    }
    params.method = args.method.trim();
  }
  if (args.supplier_rollup !== undefined && args.supplier_rollup !== '') {
    if (typeof args.supplier_rollup !== 'string' || !AUSTENDER_ROLLUPS.has(args.supplier_rollup.trim())) {
      throw new Error(`Invalid supplier_rollup "${String(args.supplier_rollup)}". Expected one of: ${Array.from(AUSTENDER_ROLLUPS).join(', ')}.`);
    }
    params.supplier_rollup = args.supplier_rollup.trim();
  }
  if (args.category !== undefined && args.category !== '') {
    if (typeof args.category !== 'string' || !AUSTENDER_CATEGORIES.has(args.category.trim())) {
      throw new Error(`Invalid category "${String(args.category)}". Expected one of: ${Array.from(AUSTENDER_CATEGORIES).join(', ')}.`);
    }
    params.category = args.category.trim();
  }
  if (args.limit !== undefined && args.limit !== null && args.limit !== '') {
    const parsed = Number(args.limit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 150) {
      throw new Error('limit must be an integer between 1 and 150.');
    }
    params.limit = parsed;
  }
  return fetchPublicApiJson('/api/v1/austender-ai-spend', params, options);
}

const QLD_DIGITAL_STAGES = new Set(['Delivery', 'Initiate', 'Paused', 'Closed']);
const QLD_DIGITAL_STATUSES = new Set(['G', 'A', 'R']);
const QLD_DIGITAL_AI_TIERS = new Set([
  'none',
  'division_only',
  'workflow_automation',
  'adjacent_detection_gpu_cds',
  'data_analytics_platform',
  'data_or_adjacent',
]);
const QLD_DIGITAL_FLAGS = new Set([
  'delayed',
  'cost_reeval',
  'scope_change',
  'actual_over_approved',
  'actual_zero',
  'overdue_snapshot',
  'on_hold_narrative',
  'data_or_adjacent',
]);
const QLD_DIGITAL_SORTS = new Set([
  'approved_desc',
  'delta_desc',
  'delta_pct_desc',
  'actual_over_desc',
  'spend_ratio_desc',
  'commencement_desc',
  'name_asc',
]);

/**
 * Tool 13: Read-only proxy for GET /api/v1/qld-digital-projects (Dataset #13: 21 active QLD
 * departments, 15 reporting + 6 nil returns, 133 named initiatives, Active 129 A$2.24B vs Closed 4
 * A$336.2M, 0/133 explicit AI disclosed, QH blank-cell variance caveat; 19 CC-BY-4.0, QH CC-BY-3.0-AU,
 * DPI Other (Open)).
 */
export async function lookupAuQldDigitalProjects(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowedParams = new Set([
    'q',
    'dept',
    'stage',
    'status',
    'active_only',
    'ai_tier',
    'flag',
    'sort',
    'limit',
  ]);
  for (const key of Object.keys(args)) {
    if (!allowedParams.has(key)) {
      throw new Error(`Unknown parameter "${key}". Allowed parameters: ${Array.from(allowedParams).join(', ')}.`);
    }
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.dept !== undefined) {
    if (typeof args.dept !== 'string') throw new Error('dept must be a string.');
    if (args.dept.trim()) params.dept = args.dept.trim().toUpperCase();
  }
  if (args.stage !== undefined && args.stage !== '') {
    if (typeof args.stage !== 'string' || !QLD_DIGITAL_STAGES.has(args.stage.trim())) {
      throw new Error(`Invalid stage "${String(args.stage)}". Expected one of: Delivery, Initiate, Paused, Closed.`);
    }
    params.stage = args.stage.trim();
  }
  if (args.status !== undefined && args.status !== '') {
    const normalized = typeof args.status === 'string' ? args.status.trim().toUpperCase() : '';
    if (!QLD_DIGITAL_STATUSES.has(normalized)) {
      throw new Error(`Invalid status "${String(args.status)}". Expected one of: G, A, R.`);
    }
    params.status = normalized;
  }
  if (args.active_only !== undefined) {
    if (typeof args.active_only !== 'boolean') {
      throw new Error('active_only must be a boolean (true or false).');
    }
    params.active_only = args.active_only ? 'true' : 'false';
  }
  if (args.ai_tier !== undefined && args.ai_tier !== '') {
    if (typeof args.ai_tier !== 'string' || !QLD_DIGITAL_AI_TIERS.has(args.ai_tier.trim())) {
      throw new Error(`Invalid ai_tier "${String(args.ai_tier)}". Expected one of: ${Array.from(QLD_DIGITAL_AI_TIERS).join(', ')}.`);
    }
    params.ai_tier = args.ai_tier.trim();
  }
  if (args.flag !== undefined && args.flag !== '') {
    if (typeof args.flag !== 'string' || !QLD_DIGITAL_FLAGS.has(args.flag.trim())) {
      throw new Error(`Invalid flag "${String(args.flag)}". Expected one of: ${Array.from(QLD_DIGITAL_FLAGS).join(', ')}.`);
    }
    params.flag = args.flag.trim();
  }
  if (args.sort !== undefined && args.sort !== '') {
    if (typeof args.sort !== 'string' || !QLD_DIGITAL_SORTS.has(args.sort.trim())) {
      throw new Error(`Invalid sort "${String(args.sort)}". Expected one of: ${Array.from(QLD_DIGITAL_SORTS).join(', ')}.`);
    }
    params.sort = args.sort.trim();
  }
  if (args.limit !== undefined && args.limit !== null && args.limit !== '') {
    const parsed = Number(args.limit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 200) {
      throw new Error('limit must be an integer between 1 and 200.');
    }
    params.limit = parsed;
  }
  return fetchPublicApiJson('/api/v1/qld-digital-projects', params, options);
}

const CBC_SORTS = new Set(['au_employees_desc', 'spec40_desc', 'members_desc', 'ctt_income_desc', 'name_asc']);
const RDTI_YEARS = new Set(['all', '2023-24', '2022-23', '2021-22']);
const RDTI_CROSS = new Set(['all', 'corp_tax', 'austender_ai', 'adm_register', 'public_cbc', 'amended']);
const RDTI_SORTS = new Set(['effective_desc', 'effective_asc', 'original_desc', 'name_asc']);
const WGEA_SIZES = new Set(['all', '<250', '250-499', '500-999', '1000-4999', '5000+']);
const WGEA_POLICIES = new Set(['all', 'ge_policy', 'di_policy', 'ge_targets', 'pay_equity_policy', 'pay_gap_analysis', 'employee_consultation', 'flex_work_policy', 'paid_parental_leave', 'sexual_harassment_policy', 'domestic_violence_policy']);
const WGEA_CROSS = new Set(['all', 'rdti', 'austender_ai', 'corp_tax', 'afs_licensees', 'adm_register', 'multi_abn_group', 'questionnaire_only', 'workforce_only']);
const WGEA_SORTS = new Set(['employees_desc', 'employees_asc', 'women_pct_desc', 'women_mgr_pct_desc', 'name_asc']);
const AFS_STATES = new Set(['ALL', 'NSW', 'VIC', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT', 'INTL']);
const AFS_SCOPES = new Set(['all', 'retail', 'wholesale', 'retail_and_wholesale', 'wholesale_only', 'retail_only']);
const AFS_AUTHS = new Set(['all', 'retail_clients', 'wholesale_clients', 'financial_product_advice', 'general_advice_only', 'class_advice_only', 'dealing', 'managed_investment_schemes', 'superannuation', 'super_trustee_service', 'derivatives', 'general_insurance', 'life_products', 'deposit_payment', 'securities', 'market_maker', 'custodial', 'claims_handling', 'mda_service', 'foreign_exchange', 'carbon_units']);
const AFS_CROSS = new Set(['all', 'dual_credit', 'wgea', 'rdti', 'corp_tax', 'adm_register']);
const AFS_SORTS = new Set(['featured', 'start_desc', 'start_asc', 'name_asc', 'afsl_asc']);

export async function lookupAuPublicCbcTax(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowed = new Set(['q', 'parent_jurisdiction', 'specified_jurisdiction', 'currency', 'in_corp_tax', 'in_adm_register', 'in_rdti', 'anomaly_only', 'include_jurisdiction_rows', 'sort', 'limit']);
  for (const key of Object.keys(args)) {
    if (!allowed.has(key)) throw new Error(`Unknown parameter "${key}".`);
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  for (const isoKey of ['parent_jurisdiction', 'specified_jurisdiction']) {
    if (args[isoKey] !== undefined && args[isoKey] !== '') {
      const v = typeof args[isoKey] === 'string' ? args[isoKey].trim().toUpperCase() : '';
      if (!/^[A-Z]{2}$/.test(v)) throw new Error(`${isoKey} must be a 2-letter ISO code.`);
      params[isoKey] = v;
    }
  }
  if (args.currency !== undefined && args.currency !== '') {
    const v = typeof args.currency === 'string' ? args.currency.trim().toUpperCase() : '';
    if (!/^[A-Z]{3}$/.test(v)) throw new Error('currency must be a 3-letter ISO 4217 code.');
    params.currency = v;
  }
  for (const bk of ['in_corp_tax', 'in_adm_register', 'in_rdti', 'anomaly_only', 'include_jurisdiction_rows']) {
    if (args[bk] !== undefined) {
      if (typeof args[bk] !== 'boolean') throw new Error(`${bk} must be a boolean.`);
      params[bk] = args[bk] ? 'true' : 'false';
    }
  }
  if (args.sort !== undefined && args.sort !== '') {
    if (typeof args.sort !== 'string' || !CBC_SORTS.has(args.sort.trim())) throw new Error(`Invalid sort "${String(args.sort)}".`);
    params.sort = args.sort.trim();
  }
  if (args.limit !== undefined && args.limit !== null && args.limit !== '') {
    if (typeof args.limit !== 'number' || !Number.isInteger(args.limit) || args.limit < 1 || args.limit > 400) {
      throw new Error('limit must be an integer between 1 and 400.');
    }
    params.limit = args.limit;
  }
  return fetchPublicApiJson('/api/v1/public-cbc-tax', params, options);
}

export async function lookupAuRdTaxIncentive(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowed = new Set(['q', 'abn', 'income_year', 'min_aud', 'cross_join', 'sort', 'limit']);
  for (const key of Object.keys(args)) {
    if (!allowed.has(key)) throw new Error(`Unknown parameter "${key}".`);
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.abn !== undefined) {
    if (typeof args.abn !== 'string' || !/^[0-9\s-]+$/.test(args.abn.trim())) {
      throw new Error('abn must contain digits, spaces or hyphens only.');
    }
    const clean = args.abn.replace(/[\s-]+/g, '');
    if (!(clean.length === 11 || clean.length === 9 || (clean.length >= 6 && clean.length <= 8))) {
      throw new Error('abn must be an 11-digit ABN, 9-digit ACN, or 6-8 digit leading-zero-stripped ACN.');
    }
    params.abn = clean;
  }
  if (args.income_year !== undefined && args.income_year !== '') {
    if (typeof args.income_year !== 'string' || !RDTI_YEARS.has(args.income_year.trim())) {
      throw new Error(`Invalid income_year "${String(args.income_year)}".`);
    }
    params.income_year = args.income_year.trim();
  }
  if (args.min_aud !== undefined) {
    if (typeof args.min_aud !== 'number' || !Number.isFinite(args.min_aud) || args.min_aud < 0) {
      throw new Error('min_aud must be a non-negative finite number.');
    }
    params.min_aud = args.min_aud;
  }
  if (args.cross_join !== undefined && args.cross_join !== '') {
    if (typeof args.cross_join !== 'string' || !RDTI_CROSS.has(args.cross_join.trim())) {
      throw new Error(`Invalid cross_join "${String(args.cross_join)}".`);
    }
    params.cross_join = args.cross_join.trim();
  }
  if (args.sort !== undefined && args.sort !== '') {
    if (typeof args.sort !== 'string' || !RDTI_SORTS.has(args.sort.trim())) {
      throw new Error(`Invalid sort "${String(args.sort)}".`);
    }
    params.sort = args.sort.trim();
  }
  if (args.limit !== undefined && args.limit !== null && args.limit !== '') {
    if (typeof args.limit !== 'number' || !Number.isInteger(args.limit) || args.limit < 1 || args.limit > 200) {
      throw new Error('limit must be an integer between 1 and 200.');
    }
    params.limit = args.limit;
  }
  return fetchPublicApiJson('/api/v1/rd-tax-incentive', params, options);
}

export async function lookupAuWgeaEmployers(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowed = new Set(['q', 'abn', 'division', 'anzsic_code', 'size_band', 'policy', 'cross_join', 'sort', 'limit']);
  for (const key of Object.keys(args)) {
    if (!allowed.has(key)) throw new Error(`Unknown parameter "${key}".`);
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.abn !== undefined) {
    if (typeof args.abn !== 'string' || !/^[0-9\s-]+$/.test(args.abn.trim())) {
      throw new Error('abn must be an 11-digit ABN.');
    }
    const clean = args.abn.replace(/[\s-]+/g, '');
    if (clean.length !== 11) throw new Error('abn must be 11 digits.');
    params.abn = clean;
  }
  if (args.division !== undefined) {
    if (typeof args.division !== 'string' || !args.division.trim()) throw new Error('division must be a non-empty string.');
    params.division = args.division.trim();
  }
  if (args.anzsic_code !== undefined) {
    if (typeof args.anzsic_code !== 'string' || !/^\d{4}$/.test(args.anzsic_code.trim())) {
      throw new Error('anzsic_code must be a 4-digit ANZSIC code.');
    }
    params.anzsic_code = args.anzsic_code.trim();
  }
  if (args.size_band !== undefined) {
    if (typeof args.size_band !== 'string' || !WGEA_SIZES.has(args.size_band.trim())) {
      throw new Error(`Invalid size_band "${String(args.size_band)}".`);
    }
    params.size_band = args.size_band.trim();
  }
  if (args.policy !== undefined) {
    if (typeof args.policy !== 'string' || !WGEA_POLICIES.has(args.policy.trim())) {
      throw new Error(`Invalid policy "${String(args.policy)}".`);
    }
    params.policy = args.policy.trim();
  }
  if (args.cross_join !== undefined) {
    if (typeof args.cross_join !== 'string' || !WGEA_CROSS.has(args.cross_join.trim())) {
      throw new Error(`Invalid cross_join "${String(args.cross_join)}".`);
    }
    params.cross_join = args.cross_join.trim();
  }
  if (args.sort !== undefined) {
    if (typeof args.sort !== 'string' || !WGEA_SORTS.has(args.sort.trim())) {
      throw new Error(`Invalid sort "${String(args.sort)}".`);
    }
    params.sort = args.sort.trim();
  }
  if (args.limit !== undefined) {
    if (typeof args.limit !== 'number' || !Number.isInteger(args.limit) || args.limit < 1 || args.limit > 200) {
      throw new Error('limit must be an integer between 1 and 200.');
    }
    params.limit = args.limit;
  }
  return fetchPublicApiJson('/api/v1/wgea-employers', params, options);
}

export async function lookupAuAfsLicensees(args = {}, options = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Arguments must be a JSON object.');
  }
  const allowed = new Set(['q', 'afsl', 'abn', 'state', 'client_scope', 'authorisation', 'cross_join', 'sort', 'limit']);
  for (const key of Object.keys(args)) {
    if (!allowed.has(key)) throw new Error(`Unknown parameter "${key}".`);
  }
  const params = {};
  if (args.q !== undefined) {
    if (typeof args.q !== 'string') throw new Error('q must be a string.');
    if (args.q.trim()) params.q = args.q.trim();
  }
  if (args.afsl !== undefined) {
    if (typeof args.afsl !== 'string' || !/^\d{5,7}$/.test(args.afsl.trim())) {
      throw new Error('afsl must be a 5 to 7 digit ASIC AFS Licence number.');
    }
    params.afsl = args.afsl.trim();
  }
  if (args.abn !== undefined) {
    if (typeof args.abn !== 'string' || !/^[0-9\s-]+$/.test(args.abn.trim())) {
      throw new Error('abn must be an 11-digit ABN or 9-digit ACN.');
    }
    const clean = args.abn.replace(/[\s-]+/g, '');
    if (clean.length !== 11 && clean.length !== 9) throw new Error('abn must be 11 or 9 digits.');
    params.abn = clean;
  }
  if (args.state !== undefined) {
    const v = typeof args.state === 'string' ? args.state.trim().toUpperCase() : '';
    if (!AFS_STATES.has(v)) throw new Error(`Invalid state "${String(args.state)}".`);
    params.state = v === 'ALL' ? 'all' : v;
  }
  if (args.client_scope !== undefined) {
    if (typeof args.client_scope !== 'string' || !AFS_SCOPES.has(args.client_scope.trim())) {
      throw new Error(`Invalid client_scope "${String(args.client_scope)}".`);
    }
    params.client_scope = args.client_scope.trim();
  }
  if (args.authorisation !== undefined) {
    if (typeof args.authorisation !== 'string' || !AFS_AUTHS.has(args.authorisation.trim())) {
      throw new Error(`Invalid authorisation "${String(args.authorisation)}".`);
    }
    params.authorisation = args.authorisation.trim();
  }
  if (args.cross_join !== undefined) {
    if (typeof args.cross_join !== 'string' || !AFS_CROSS.has(args.cross_join.trim())) {
      throw new Error(`Invalid cross_join "${String(args.cross_join)}".`);
    }
    params.cross_join = args.cross_join.trim();
  }
  if (args.sort !== undefined) {
    if (typeof args.sort !== 'string' || !AFS_SORTS.has(args.sort.trim())) {
      throw new Error(`Invalid sort "${String(args.sort)}".`);
    }
    params.sort = args.sort.trim();
  }
  if (args.limit !== undefined) {
    if (typeof args.limit !== 'number' || !Number.isInteger(args.limit) || args.limit < 1 || args.limit > 200) {
      throw new Error('limit must be an integer between 1 and 200.');
    }
    params.limit = args.limit;
  }
  return fetchPublicApiJson('/api/v1/afs-licensees', params, options);
}

// Share the two registers' filter definitions with tools/list and the preflight checks.
const registerState = { type: 'string', enum: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'] };
const registerJoin = { type: 'string', enum: ['wgea', 'afs', 'rdti', 'austender', 'ctt', 'cbcTop', 'admExact', 'admSubsidiary'] };
const registerPage = {
  limit: { type: 'integer', minimum: 1, maximum: 100, default: 25 },
  offset: { type: 'integer', minimum: 0, maximum: 100000, default: 0 },
};

export const LARGE_CHARITIES_INPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    q: { type: 'string', pattern: '\\S', description: 'Charity name or part of an ABN.' },
    abn: { type: 'string', pattern: '^[0-9]{11}$', description: 'Exact checksum-valid ABN.' },
    state: registerState,
    purpose: { type: 'string', enum: ['education', 'health', 'religion', 'welfare', 'disability', 'pbi', 'hpc'], description: 'The disability flag identifies beneficiaries.' },
    report: { type: 'string', enum: ['consolidated', 'modified', 'related', 'consolidationBlank', 'relatedBlank', 'basicReligious'], description: 'Blank responses indicate unknown values.' },
    join: registerJoin,
    sort: { type: 'string', enum: ['abn_asc', 'revenue_desc', 'revenue_asc', 'government_desc', 'fte_desc', 'name_asc'], default: 'abn_asc' },
    ...registerPage,
  },
};

export const CREDIT_LICENSEES_INPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  not: { required: ['abn', 'acn'] },
  properties: {
    q: { type: 'string', pattern: '\\S', description: 'Licensee name, locality or part of a licence or entity number.' },
    licence: { type: 'string', pattern: '^[0-9]{6}$', description: 'Australian credit licence number.' },
    abn: { type: 'string', pattern: '^[0-9]{11}$', description: 'Exact checksum-valid ABN. Omit acn.' },
    acn: { type: 'string', pattern: '^[0-9]{9}$', description: 'Checksum-valid ACN including leading zeros. Omit abn.' },
    reported_afsl: { type: 'string', pattern: '^[0-9]{6}$', description: 'Reported AFSL, including unresolved references.' },
    status: { type: 'string', enum: ['APPR', 'SUSP'] },
    state: registerState,
    wording: { type: 'string', enum: ['provider', 'other', 'debt', 'intermediary', 'existingBnpl'], description: 'Text in the reported authorisations.' },
    join: registerJoin,
    sort: { type: 'string', enum: ['licence_asc', 'name_asc', 'start_desc', 'start_asc'], default: 'licence_asc' },
    ...registerPage,
  },
};

function validateRegisterFilters(args, schema) {
  if (!args || typeof args !== 'object' || ![null, Object.prototype].includes(Object.getPrototypeOf(args))) {
    throw new Error('Arguments must be a JSON object.');
  }
  if (Object.hasOwn(args, 'abn') && Object.hasOwn(args, 'acn')) {
    throw new Error('Supply only one of abn and acn.');
  }
  for (const [key, value] of Object.entries(args)) {
    if (!Object.hasOwn(schema.properties, key)) throw new Error(`Unknown parameter "${key}".`);
    const rule = schema.properties[key];
    if (rule.type === 'integer') {
      if (!Number.isInteger(value) || value < rule.minimum || value > rule.maximum) {
        throw new Error(`${key} must be an integer between ${rule.minimum} and ${rule.maximum}.`);
      }
      continue;
    }
    if (typeof value !== 'string' || (rule.pattern && !new RegExp(rule.pattern).test(value))
        || (rule.enum && !rule.enum.includes(value))) {
      throw new Error(`Invalid ${key}.`);
    }
    if (key === 'abn' && !validateAuAbn({ abn: value }).valid) {
      throw new Error('Invalid ABN checksum.');
    }
    if (key === 'acn') {
      // Weights 8 to 1 on the first eight digits, then add the check digit.
      const sum = [...value].reduce((n, digit, i) => n + Number(digit) * Math.max(1, 8 - i), 0);
      if (value === '000000000' || sum % 10 !== 0) throw new Error('Invalid ACN checksum.');
    }
  }
}

export async function lookupAuLargeCharities(args = {}, options = {}) {
  validateRegisterFilters(args, LARGE_CHARITIES_INPUT_SCHEMA);
  return fetchPublicApiJson('/api/v1/large-charities', args, options);
}

export async function lookupAuCreditLicensees(args = {}, options = {}) {
  validateRegisterFilters(args, CREDIT_LICENSEES_INPUT_SCHEMA);
  return fetchPublicApiJson('/api/v1/credit-licensees', args, options);
}
