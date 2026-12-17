#!/usr/bin/env node
// Automated end-to-end MCP stdio JSON-RPC 2.0 test suite for au-compliance-mcp@1.0.0.
// Spawns `node bin/au-compliance-mcp.js`, executes initialize, notifications/initialized,
// ping, resources/list, resources/read, tools/list, and calls all 5 tools asserting exact outputs.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const binPath = path.resolve(__dirname, '../bin/au-compliance-mcp.js');

const child = spawn(process.execPath, [binPath], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

let stderrData = '';
child.stderr.setEncoding('utf8');
child.stderr.on('data', (d) => { stderrData += d; });

const pending = new Map();
let stdoutBuffer = '';
child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  stdoutBuffer += chunk;
  let nl = stdoutBuffer.indexOf('\n');
  while (nl !== -1) {
    const line = stdoutBuffer.slice(0, nl).trim();
    stdoutBuffer = stdoutBuffer.slice(nl + 1);
    if (line) {
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        const resolve = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    }
    nl = stdoutBuffer.indexOf('\n');
  }
});

let nextId = 1;
function rpc(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method} (id=${id})`)), 5000);
    pending.set(id, (resp) => {
      clearTimeout(timer);
      resolve(resp);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

function notify(method, params = {}) {
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`);
}

try {
  // 1. Initialize (MCP 2025-03-26)
  const initRes = await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'mcp-e2e-test', version: '1.0.0' },
  });
  assert.equal(initRes.jsonrpc, '2.0');
  assert.equal(initRes.result.protocolVersion, '2025-03-26');
  assert.equal(initRes.result.serverInfo.name, 'au-compliance-mcp');
  assert.equal(initRes.result.serverInfo.version, '1.4.0');
  assert.ok(initRes.result.capabilities.tools);
  assert.ok(initRes.result.capabilities.resources);

  // 2. Notification: notifications/initialized (must produce no error/response)
  notify('notifications/initialized', {});

  // 3. Ping
  const pingRes = await rpc('ping', {});
  assert.deepEqual(pingRes.result, {});

  // 4. resources/list & resources/read
  const resList = await rpc('resources/list', {});
  assert.equal(resList.result.resources.length, 5);
  const resRead = await rpc('resources/read', { uri: 'au-compliance://benchmarks/abs-states-dec-2026' });
  const absPayload = JSON.parse(resRead.result.contents[0].text);
  assert.equal(absPayload.absNationalSnapshot.totalActivelyTradingBusinessesJun2026, 2814778);
  assert.equal(absPayload.states.length, 8);
  const manifestRes = await rpc('resources/read', { uri: 'au-compliance://datasets/manifest-dec-2026' });
  const manifestPayload = JSON.parse(manifestRes.result.contents[0].text);
  assert.equal(manifestPayload.datasets.length, 8);
  assert.equal(manifestPayload.catalogUrl, 'https://theaiconsultancy.com.au/datasets/');
  const lawsRes = await rpc('resources/read', { uri: 'au-compliance://laws/australia-2026' });
  const lawsPayload = JSON.parse(lawsRes.result.contents[0].text);
  assert.equal(lawsPayload.regimes.length, 9);

  // 5. tools/list
  const toolsList = await rpc('tools/list', {});
  const names = toolsList.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    'validate_au_abn',
    'validate_au_gst_invoice',
    'audit_app_17_adm_clause',
    'estimate_au_ai_tco',
    'get_au_state_ai_benchmark',
    'get_au_sector_ai_benchmark',
    'get_au_open_dataset_manifest',
    'check_au_ai_laws',
  ]);

  // 6. Tool 1: validate_au_abn (valid ABN, invalid OCR-swapped ABN, 9-digit ACN edge case)
  const abnOk = await rpc('tools/call', { name: 'validate_au_abn', arguments: { abn: '51824753556' } });
  const abnOkData = JSON.parse(abnOk.result.content[0].text);
  assert.equal(abnOk.result.isError, false);
  assert.equal(abnOkData.valid, true);
  assert.equal(abnOkData.formatted, '51 824 753 556');
  assert.equal(abnOkData.remainder, 0);

  const abnBad = await rpc('tools/call', { name: 'validate_au_abn', arguments: { abn: '51 824 753 558' } });
  const abnBadData = JSON.parse(abnBad.result.content[0].text);
  assert.equal(abnBadData.valid, false);
  assert.notEqual(abnBadData.remainder, 0);

  const abnAcn = await rpc('tools/call', { name: 'validate_au_abn', arguments: { abn: '123456789' } });
  const abnAcnData = JSON.parse(abnAcn.result.content[0].text);
  assert.equal(abnAcnData.valid, false);
  assert.ok(abnAcnData.diagnostics.some((d) => d.includes('ACN')));

  // 7. Tool 2: validate_au_gst_invoice (mixed taxable + GST-free line-level Total/11 trap + s 29-70 check)
  const invMixed = await rpc('tools/call', {
    name: 'validate_au_gst_invoice',
    arguments: {
      supplierAbn: '51 824 753 556',
      stack: 'xero',
      buyerIdentityPresent: true,
      statedGst: 40.00,
      statedTotal: 605.00,
      lines: [
        { description: 'Hot catering platters', amountExGst: 400.00, taxType: 'taxable' },
        { description: 'Fresh fruit & bread (GST-free)', amountExGst: 165.00, taxType: 'gst_free' },
      ],
    },
  });
  const invMixedData = JSON.parse(invMixed.result.content[0].text);
  assert.equal(invMixedData.recommendedAction, 'DRAFT_WITH_SPLIT_TAX_CODES');
  assert.equal(invMixedData.amountsAud.expectedGst, 40.00);
  assert.equal(invMixedData.amountsAud.naiveDiv11Gst, 55.00);
  assert.equal(invMixedData.amountsAud.naiveGstErrorAud, 15.00);
  assert.equal(invMixedData.amountsAud.naiveDiv11OverclaimTrap, true);
  assert.equal(invMixedData.lineBreakdown.length, 2);

  const invOver1kNoBuyer = await rpc('tools/call', {
    name: 'validate_au_gst_invoice',
    arguments: {
      supplierAbn: '51 824 753 556',
      taxableExGst: 1500,
      statedGst: 150,
      statedTotal: 1650,
      buyerIdentityPresent: false,
    },
  });
  const invOver1kData = JSON.parse(invOver1kNoBuyer.result.content[0].text);
  assert.equal(invOver1kData.recommendedAction, 'QUARANTINE_MISSING_BUYER_ID');

  // 8. Tool 3: audit_app_17_adm_clause (strong clause vs thin policy)
  const admStrong = await rpc('tools/call', {
    name: 'audit_app_17_adm_clause',
    arguments: {
      organisationName: 'Sydney Health Group',
      sector: 'health',
      policyText: 'Under the Privacy Act 1988 and APP 1.7 to 1.9, we disclose our automated decision-making systems. Kinds of personal information used include referral records and eligibility evidence. We do not currently rely on computer programs to make decisions solely without human review. Decisions substantially and directly assisted by computer programs are reviewed by clinicians. Under APP 8, overseas recipients in the United States operate under zero-data-retention and do not train models on client records. Core records are hosted in Australia (Sydney). Contact our Privacy Officer at privacy@example.com.au to request human review.',
    },
  });
  const admStrongData = JSON.parse(admStrong.result.content[0].text);
  assert.equal(admStrongData.readinessScore, 100);
  assert.equal(admStrongData.readinessBand, 'STRONG_ALIGNMENT');
  assert.equal(admStrongData.empiricalBenchmarkDec2026.combinedPrivacyCohort160Policies.readablePolicies, 358);

  const admThin = await rpc('tools/call', {
    name: 'audit_app_17_adm_clause',
    arguments: {
      policyText: 'We care about your privacy and collect your name and email to provide services.',
    },
  });
  const admThinData = JSON.parse(admThin.result.content[0].text);
  assert.equal(admThinData.readinessScore, 0);
  assert.equal(admThinData.readinessBand, 'HIGH_GAP');
  assert.equal(admThinData.priorityRemediations.length, 10);

  // 9. Tool 4: estimate_au_ai_tco
  const tcoRes = await rpc('tools/call', {
    name: 'estimate_au_ai_tco',
    arguments: {
      platform: 'zapier',
      workflows: 3,
      monthlyRuns: 15000,
      opsPerRun: 8,
      agencySetupAud: 7500,
      agencyRetainerAud: 2400,
      customBuildAud: 22000,
      customCloudMonthlyAud: 240,
      customAnnualTuningAud: 3600,
      checks: { writtenIp: false, clientTenant: false, humanGate: true },
    },
  });
  const tcoData = JSON.parse(tcoRes.result.content[0].text);
  assert.ok(tcoData.verdict.includes('HIGH RENT-LOCK TRAP'));
  assert.equal(tcoData.rentedAgencyModelAud.exitLockInPenaltyAud, 14300);
  assert.equal(tcoData.ownedAuCloudModelAud.year3Aud, 37840);
  assert.ok(tcoData.comparison.threeYearSavingsAud > 100000);
  assert.ok(tcoData.comparison.breakEvenMonth >= 1 && tcoData.comparison.breakEvenMonth <= 12);

  // 10. Tool 5: get_au_state_ai_benchmark (VIC + WA + ALL + sector filter)
  const vicRes = await rpc('tools/call', {
    name: 'get_au_state_ai_benchmark',
    arguments: { state: 'VIC', sector: 'wholesale' },
  });
  const vicData = JSON.parse(vicRes.result.content[0].text);
  assert.equal(vicData.scope, 'STATE_TERRITORY');
  assert.equal(vicData.state.code, 'VIC');
  assert.equal(vicData.state.absBusinessesJun2026, 773986);
  assert.equal(vicData.state.growthPct2025_26, 2.6);
  assert.equal(vicData.state.fourYearSurvivalRatePct, 60.1);
  assert.equal(vicData.relevantEmpiricalStudies[0].id, 'au-wholesale-ecom-study-2026');
  assert.equal(vicData.relevantEmpiricalStudies[0].headlineMetrics.mentionsAiOrAutoOrderingPct, 12);

  const waRes = await rpc('tools/call', {
    name: 'get_au_state_ai_benchmark',
    arguments: { state: 'Western Australia' },
  });
  const waData = JSON.parse(waRes.result.content[0].text);
  assert.equal(waData.state.code, 'WA');
  assert.equal(waData.state.absBusinessesJun2026, 278520);
  assert.equal(waData.state.growthPct2025_26, 4.6);
  assert.equal(waData.state.fourYearSurvivalRatePct, 63.6);

  const allRes = await rpc('tools/call', {
    name: 'get_au_state_ai_benchmark',
    arguments: { state: 'ALL' },
  });
  const allData = JSON.parse(allRes.result.content[0].text);
  assert.equal(allData.absNationalSnapshot.totalActivelyTradingBusinessesJun2026, 2814778);
  assert.equal(allData.statesSummary.length, 8);
  assert.equal(allData.empiricalSynthesisDec2026.totalReadableOrganisations, 740);

  // 11. Tool 6: get_au_sector_ai_benchmark (education, property, all)
  const eduRes = await rpc('tools/call', { name: 'get_au_sector_ai_benchmark', arguments: { sector: 'education' } });
  const eduData = JSON.parse(eduRes.result.content[0].text);
  assert.equal(eduData.matchedCount, 1);
  assert.equal(eduData.studies[0].readableCount, 61);
  assert.equal(eduData.studies[0].headlineMetrics.universitiesZeroTrainGuardPct, 0);
  assert.equal(eduData.studies[0].headlineMetrics.edtechZeroTrainGuardPct, 55);

  const propRes = await rpc('tools/call', { name: 'get_au_sector_ai_benchmark', arguments: { sector: 'property' } });
  const propData = JSON.parse(propRes.result.content[0].text);
  assert.equal(propData.studies[0].readableCount, 66);
  assert.equal(propData.studies[0].headlineMetrics.humanApprovalGatePct, 12);

  const allSecRes = await rpc('tools/call', { name: 'get_au_sector_ai_benchmark', arguments: { sector: 'all' } });
  const allSecData = JSON.parse(allSecRes.result.content[0].text);
  assert.equal(allSecData.studiesCount, 13);
  assert.equal(allSecData.synthesis.totalReadableOrganisations, 740);
  assert.equal(allSecData.synthesis.totalUrlsChecked, 1034);
  assert.equal(allSecData.researchHubUrl, 'https://theaiconsultancy.com.au/research/');

  const finSecRes = await rpc('tools/call', { name: 'get_au_sector_ai_benchmark', arguments: { sector: 'cps230' } });
  const finSecData = JSON.parse(finSecRes.result.content[0].text);
  assert.equal(finSecData.studies[0].readableCount, 63);
  assert.equal(finSecData.studies[0].headlineMetrics.citesApraCps230Or234Pct, 3);

  const mfgSecRes = await rpc('tools/call', { name: 'get_au_sector_ai_benchmark', arguments: { sector: 'manufacturing' } });
  const mfgSecData = JSON.parse(mfgSecRes.result.content[0].text);
  assert.equal(mfgSecData.studies[0].readableCount, 66);
  assert.equal(mfgSecData.studies[0].headlineMetrics.humanQaOrOperatorSignoffPct, 6);

  // 12. Tool 7: get_au_open_dataset_manifest (all + csv filter + id filter + error handling)
  const dsAll = await rpc('tools/call', { name: 'get_au_open_dataset_manifest', arguments: {} });
  const dsAllData = JSON.parse(dsAll.result.content[0].text);
  assert.equal(dsAll.result.isError, false);
  assert.equal(dsAllData.datasetCount, 8);
  assert.equal(dsAllData.totalFiles, 16);
  assert.equal(dsAllData.catalogUrl, 'https://theaiconsultancy.com.au/datasets/');

  const dsWeek1 = await rpc('tools/call', { name: 'get_au_open_dataset_manifest', arguments: { datasetId: 'week1' } });
  const dsWeek1Data = JSON.parse(dsWeek1.result.content[0].text);
  assert.equal(dsWeek1.result.isError, false);
  assert.equal(dsWeek1Data.datasets[0].id, 'au-app17-week1-tracker-2026-12-17');

  const dsCsv = await rpc('tools/call', { name: 'get_au_open_dataset_manifest', arguments: { datasetId: 'invoice', format: 'csv' } });
  const dsCsvData = JSON.parse(dsCsv.result.content[0].text);
  assert.equal(dsCsvData.datasetCount, 1);
  assert.equal(dsCsvData.totalFiles, 1);
  assert.equal(dsCsvData.datasets[0].files[0].sha256, '8e77256e54cb6fce23f36e285eb06dd3ea661710d90230ccc3017824f2a34818');

  const dsBad = await rpc('tools/call', { name: 'get_au_open_dataset_manifest', arguments: { datasetId: 'nonexistent' } });
  assert.equal(dsBad.result.isError, true);

  // 13. Tool 8: check_au_ai_laws (valid APRA + strict rejection of unknown keys, null/empty, arrays, toString objects)
  const lawsOk = await rpc('tools/call', {
    name: 'check_au_ai_laws',
    arguments: {
      turnover_tier: 'over_threshold',
      sector: 'financial_apra',
      ai_decision_use: 'solely_automated',
    },
  });
  assert.equal(lawsOk.result.isError, false);
  const lawsOkData = JSON.parse(lawsOk.result.content[0].text);
  assert.ok(lawsOkData.obligations.some((o) => o.id === 'apra_cps230' && o.status === 'mandatory'));
  assert.ok(lawsOkData.obligations.some((o) => o.id === 'acl_asic' && /12DA/.test(o.regime)));

  for (const badArgs of [
    { sektor: 'financial_apra' },
    { sector: null },
    { sector: '' },
    { sector: ['financial_apra'] },
    { sector: { toString: 'financial_apra' } },
  ]) {
    const lawsErr = await rpc('tools/call', { name: 'check_au_ai_laws', arguments: badArgs });
    assert.equal(lawsErr.result.isError, true);
  }

  // 14. Graceful error handling on invalid state
  const badStateRes = await rpc('tools/call', {
    name: 'get_au_state_ai_benchmark',
    arguments: { state: 'ZZZ' },
  });
  assert.equal(badStateRes.result.isError, true);

  assert.equal(stderrData, '', `Unexpected stderr output: ${stderrData}`);
  console.log('ALL 14 MCP E2E STDIO JSON-RPC TESTS PASSED (8/8 tools + 5 resources + protocol 2025-03-26)');
} finally {
  child.stdin.end();
  child.kill('SIGTERM');
}
