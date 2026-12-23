#!/usr/bin/env node
// Automated end-to-end MCP stdio JSON-RPC 2.0 test suite for au-compliance-mcp@1.9.1.
// Spawns `node bin/au-compliance-mcp.js`, executes initialize, notifications/initialized,
// ping, resources/list, resources/read, tools/list, and calls all 19 tools (8 offline +
// 11 read-only API proxy tools against a local mock HTTP server) asserting exact outputs.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { AU_OPEN_DATASETS_MANIFEST_DEC_2026, AU_REGISTER_SNAPSHOTS_DEC_2026 } from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const binPath = path.resolve(__dirname, '../bin/au-compliance-mcp.js');

const receivedRequests = [];
const mockServer = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  receivedRequests.push({ method: req.method, pathname: url.pathname, search: url.search, userAgent: req.headers['user-agent'] });
  res.setHeader('Content-Type', 'application/json');

  if (url.pathname === '/api/v1/adm-register') {
    const explicit = url.searchParams.get('explicit_app17');
    const records = explicit === 'true'
      ? [
          { organisation: 'Employment Hero', sector: 'Tech, HR & Marketplaces', explicitApp17Cited: true },
          { organisation: 'Finder Australia', sector: 'Banking, Lending & Fintech', explicitApp17Cited: true },
          { organisation: 'Flight Centre', sector: 'Retail, Travel & Logistics', explicitApp17Cited: true },
        ]
      : [
          { organisation: 'Employment Hero', sector: 'Tech, HR & Marketplaces', explicitApp17Cited: true },
          { organisation: 'Hostplus', sector: 'Superannuation', explicitApp17Cited: false },
        ];
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-automated-decision-register-2026-12-19',
      observedDate: '2026-12-19',
      summary: {
        verifiedOrgCount: 167,
        admWordingCount: 128,
        activeAdmCount: 117,
        nonUseStatedCount: 11,
        customerAuReviewCount: 26,
        customerAuReviewPctOfActiveAdm: 22,
        customerAuExplicitHumanReviewCount: 21,
        customerAuReviewWithoutExplicitHumanCount: 5,
        customerAuQueryCount: 19,
        internalOversightOnlyCount: 23,
        explicitApp17Count: 3,
        superFundsVerified: 16,
        superFundsWithExpressReview: 0,
        superFundsWithAuQuery: 2,
        superFundsWithNonUseQuery: 1,
        superFundsWithInternalOversightOnly: 6,
        universitiesVerified: 11,
        universitiesWithExpressReview: 0,
      },
      matchedCount: records.length,
      returnedCount: records.length,
      records,
    }));
    return;
  }

  if (url.pathname === '/api/v1/qld-payments') {
    const sort = url.searchParams.get('sort') || 'late_value_desc';
    const depts = sort === 'late_rate_desc'
      ? [
          { deptKey: 'qfd', shortName: 'Queensland Fire Department', lateRatePct: 23.98, lateValueAud: 9353489.2 },
          { deptKey: 'tmr', shortName: 'Transport & Main Roads', lateRatePct: 23.34, lateValueAud: 198603818 },
        ]
      : [
          { deptKey: 'tmr', shortName: 'Transport & Main Roads', lateRatePct: 23.34, lateValueAud: 198603818 },
          { deptKey: 'qh', shortName: 'Queensland Health', lateRatePct: 19.65, lateValueAud: 170470767.46 },
        ];
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-qld-gov-sme-payment-benchmark-2026-12-19',
      scorecard: {
        departmentsVerified: 20,
        totalSmallBusInvoices: 815275,
        weightedLateRatePct: 11.89,
        totalLateValueAud: 648558317.74,
        totalPenaltyInterestPaidAud: 11129.64,
        totalEligibleClaimsPenaltyInterest: 26,
        departmentsWithZeroPenaltyPaid: 14,
        policyRatePct: 12.43,
        minPenaltyAudGstEx: 20,
        employeeThreshold: 'fewer than 20 employees',
        invoiceValueCap: 'any value',
      },
      sortApplied: sort,
      matchedCount: depts.length,
      departments: depts,
    }));
    return;
  }

  if (url.pathname === '/api/v1/gov-ai-transparency') {
    const pub = url.searchParams.get('public_facing');
    const records = pub === 'true'
      ? [
          { agency: 'Australian Taxation Office', portfolio: 'Treasury', admStance: 'explicitly_not_used_for_decisions', publicFacingAiDisclosed: true },
        ]
      : [
          { agency: 'Australian Taxation Office', portfolio: 'Treasury', admStance: 'explicitly_not_used_for_decisions', publicFacingAiDisclosed: true },
          { agency: 'Department of Finance', portfolio: 'Finance', admStance: 'used_with_oversight', publicFacingAiDisclosed: false },
        ];
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-fed-gov-ai-transparency-2026-12-19',
      observedDate: '2026-12-19',
      summary: {
        agenciesChecked: 168,
        uniqueRecordsVerified: 46,
        portfolioCount: 13,
        dtaStandardV22Checks: 12,
        totalWordsAcrossVerified: 40249,
        publicFacingAiCount: 6,
        accountableOfficialNamedCount: 34,
        accountableOfficialNotNamedOnPageCount: 12,
        explicitNoDecisionAiCount: 24,
        mentionsApp17SpecificallyCount: 0,
      },
      matchedCount: records.length,
      records,
    }));
    return;
  }

  if (url.pathname === '/api/v1/austender-ai-spend') {
    const method = url.searchParams.get('method');
    const contracts = method === 'limited'
      ? [
          { cnId: 'CN4188168', agency: 'Clean Energy Regulator', supplierCanonical: 'xAmplify Services Pty Ltd', procurementMethod: 'limited', latestValueAud: 953702 },
        ]
      : [
          { cnId: 'CN4188168', agency: 'Clean Energy Regulator', supplierCanonical: 'xAmplify Services Pty Ltd', procurementMethod: 'open', latestValueAud: 953702 },
          { cnId: 'CN4166214', agency: 'Australian Competition and Consumer Commission', supplierCanonical: 'Element Data Pty Ltd', procurementMethod: 'open', latestValueAud: 632488 },
        ];
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-austender-ai-contracts-2025-2026',
      observedDate: '2026-12-19',
      headline: {
        core_verified_ai_contracts: 134,
        core_total_latest_aud: 36936807.41,
        core_unique_agencies: 45,
        core_unique_suppliers: 96,
        core_amendment_expansion_pct: 15.95,
        core_amended_only_expansion_pct: 81.52,
        au_private_specialist_contracts: 59,
        au_private_specialist_firms: 52,
        limited_tender_reasons_populated: 25,
        limited_tender_reasons_blank: 35,
        appendix_a_exemptions_restored: 12,
      },
      matchedCount: contracts.length,
      returnedCount: contracts.length,
      contracts,
    }));
    return;
  }

  if (url.pathname === '/api/v1/qld-digital-projects') {
    const activeOnly = url.searchParams.get('active_only') === 'true';
    const statusFilter = url.searchParams.get('status');
    const initiatives = activeOnly && statusFilter === 'R'
      ? [
          {
            id: 'dtmr-smart-ticketing',
            deptCode: 'DTMR',
            initiative: 'Smart Ticketing',
            stage: 'Delivery',
            isClosed: false,
            status: 'R',
            approvedAud: 371100000,
            aiTier: 'none',
            licence: 'CC-BY-4.0',
          },
        ]
      : [
          {
            id: 'qh-iemr-closed',
            deptCode: 'QH',
            initiative: 'ieMR Closed Program',
            stage: 'Closed',
            isClosed: true,
            status: 'G',
            approvedAud: 331871327,
            aiTier: 'none',
            licence: 'CC-BY-3.0-AU',
          },
          {
            id: 'dtmr-smart-ticketing',
            deptCode: 'DTMR',
            initiative: 'Smart Ticketing',
            stage: 'Delivery',
            isClosed: false,
            status: 'R',
            approvedAud: 371100000,
            aiTier: 'none',
            licence: 'CC-BY-4.0',
          },
        ];
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-qld-gov-digital-projects-2026-12-19',
      observedDate: '2026-12-19',
      summary: {
        departmentsTotal: 21,
        departmentsReporting: 15,
        departmentsNilReturn: 6,
        licenceCounts: { 'CC-BY-4.0': 19, 'CC-BY-3.0-AU': 1, 'Other (Open)': 1 },
      },
      activeVsClosed: {
        combinedAll: { count: 133, approvedAud: 2580708294 },
        activeInFlight: { count: 129, approvedAud: 2244516506 },
        closed: { count: 4, approvedAud: 336191788 },
      },
      aiDisclosureAudit: {
        explicitAiCount: 0,
      },
      matchedCount: initiatives.length,
      returnedCount: initiatives.length,
      initiatives,
    }));
    return;
  }

  if (url.pathname === '/api/v1/public-cbc-tax') {
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-public-cbc-tax-transparency-2025-2026',
      totalParents: 382,
      matchedCount: 1,
      returnedCount: 1,
      parents: [{ reportingParent: 'Atlassian Corporation', parentJurisdictionIso: 'US', auCurrencyIso: 'USD' }],
    }));
    return;
  }

  if (url.pathname === '/api/v1/rd-tax-incentive') {
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-rd-tax-incentive-entities-2023-24',
      totalRows: 13832,
      matchedCount: 1,
      returnedCount: 1,
      entities: [{ companyName: 'ATLASSIAN AUSTRALIA 1 PTY LTD', normId: '98166799542', effectiveRdAud: 236287319 }],
    }));
    return;
  }

  if (url.pathname === '/api/v1/wgea-employers') {
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-wgea-large-employers-2024-25',
      totalValidAbns: 8245,
      matchedCount: 1,
      returnedCount: 1,
      employers: [{ abn: '48123123124', employerName: 'Commonwealth Bank Of Australia', totalEmployees: 38046, womenPct: 54.1 }],
    }));
    return;
  }

  if (url.pathname === '/api/v1/afs-licensees') {
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: 'au-asic-afs-licensees-2026-12',
      totalLicensees: 6571,
      matchedCount: 1,
      returnedCount: 1,
      licensees: [{ afslNum: '234945', licenseeName: 'COMMONWEALTH BANK OF AUSTRALIA', normId: '48123123124', dualCreditLicence: true }],
    }));
    return;
  }

  if (url.pathname === '/api/v1/large-charities' || url.pathname === '/api/v1/credit-licensees') {
    const charities = url.pathname === '/api/v1/large-charities';
    res.writeHead(200);
    res.end(JSON.stringify({
      ok: true,
      datasetId: charities ? 'au-acnc-large-charities-ais-2024' : 'au-asic-credit-licensees-2026-12',
      matchedCount: 1,
      returnedCount: 1,
      rows: charities
        ? [{ abn: '11001832828', state: 'NSW', consolidated: true }]
        : [{ licence: url.searchParams.get('licence'), status: 'APPR' }],
    }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ ok: false, error: 'Not found' }));
});

// Restricted CI may deny both loopback and child process sockets. Keep the CLI's
// stdin and stdout streams and send fetch requests to the same mock via a worker.
try {
  await new Promise((resolve, reject) => {
    mockServer.once('error', reject);
    mockServer.listen(0, '127.0.0.1', resolve);
  });
} catch (err) {
  if (!['EPERM', 'EACCES'].includes(err.code)) throw err;
  console.log('Loopback disabled. Using the in-memory fetch mock with worker stdio.');
}
const useWorker = !mockServer.listening;
const mockBaseUrl = useWorker ? 'https://mock.invalid' : `http://127.0.0.1:${mockServer.address().port}`;
const env = { ...process.env, AU_COMPLIANCE_API_BASE: mockBaseUrl };
const child = useWorker
  ? new Worker(binPath, {
      stdin: true, stdout: true, stderr: true, env,
      execArgv: ['--require', path.join(__dirname, 'mock-fetch.cjs')],
    })
  : spawn(process.execPath, [binPath], { stdio: ['pipe', 'pipe', 'pipe'], env });
if (useWorker) {
  child.on('message', (req) => {
    assert.equal(new URL(req.url).origin, mockBaseUrl);
    let status = 200;
    mockServer.emit('request', req, {
      setHeader() {},
      writeHead(code) { status = code; },
      end(body) { child.postMessage({ status, body }); },
    });
  });
}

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
  assert.equal(initRes.result.serverInfo.version, '1.9.1');
  assert.ok(initRes.result.capabilities.tools);
  assert.ok(initRes.result.capabilities.resources);

  // 2. Notification: notifications/initialized (must produce no error/response)
  notify('notifications/initialized', {});

  // 3. Ping
  const pingRes = await rpc('ping', {});
  assert.deepEqual(pingRes.result, {});

  // 4. resources/list & resources/read
  const resList = await rpc('resources/list', {});
  assert.equal(resList.result.resources.length, 16);
  const resUris = resList.result.resources.map((r) => r.uri);
  assert.ok(resUris.includes('tac://adm-register/australia-2026'));
  assert.ok(resUris.includes('tac://qld-payments/australia-2026'));
  assert.ok(resUris.includes('tac://fed-gov-ai/australia-2026'));
  assert.ok(resUris.includes('au-compliance://austender-ai-spend'));
  assert.ok(resUris.includes('au-compliance://datasets/qld-digital-projects'));
  assert.ok(resUris.includes('au-compliance://datasets/public-cbc-tax'));
  assert.ok(resUris.includes('au-compliance://datasets/rd-tax-incentive'));
  assert.ok(resUris.includes('au-compliance://datasets/wgea-employers'));
  assert.ok(resUris.includes('au-compliance://datasets/afs-licensees'));
  assert.ok(resUris.includes('au-compliance://datasets/large-charities'));
  assert.ok(resUris.includes('au-compliance://datasets/credit-licensees'));
  assert.equal(new Set(resUris).size, 16);
  const resRead = await rpc('resources/read', { uri: 'au-compliance://benchmarks/abs-states-dec-2026' });
  const absPayload = JSON.parse(resRead.result.contents[0].text);
  assert.equal(absPayload.absNationalSnapshot.totalActivelyTradingBusinessesJun2026, 2814778);
  assert.equal(absPayload.states.length, 8);
  const manifestRes = await rpc('resources/read', { uri: 'au-compliance://datasets/manifest-dec-2026' });
  const manifestPayload = JSON.parse(manifestRes.result.contents[0].text);
  assert.equal(manifestPayload.datasets.length, 19);
  assert.equal(manifestPayload.datasets.flatMap((d) => d.files).length, 38);
  assert.deepEqual(manifestPayload, AU_OPEN_DATASETS_MANIFEST_DEC_2026);
  // Pin the site manifest for standalone test runs. Release checks can also supply the source file.
  const manifestText = manifestRes.result.contents[0].text;
  assert.equal(createHash('sha256').update(manifestText).digest('hex'), '65675158295cda84c661d7b179f6a5ca98a4168eed8faa973ca6e4db3912d06b');
  if (process.env.AU_COMPLIANCE_MANIFEST_PATH) {
    const canonical = readFileSync(process.env.AU_COMPLIANCE_MANIFEST_PATH, 'utf8');
    assert.deepEqual(AU_OPEN_DATASETS_MANIFEST_DEC_2026, JSON.parse(canonical));
    assert.equal(manifestText, canonical);
  }
  assert.equal(manifestPayload.releaseDate, '2026-12-20');
  assert.equal(manifestPayload.catalogUrl, 'https://theaiconsultancy.com.au/datasets/');
  for (const id of [
    'au-automated-decision-register-2026-12-19',
    'au-qld-gov-sme-payment-benchmark-2026-12-19',
    'au-fed-gov-ai-transparency-2026-12-19',
    'au-austender-ai-contracts-2025-2026',
    'au-qld-gov-digital-projects-2026-12-19',
    'au-public-cbc-tax-transparency-2025-2026',
    'au-rd-tax-incentive-entities-2023-24',
    'au-wgea-large-employers-2024-25',
    'au-asic-afs-licensees-2026-12',
    'au-acnc-large-charities-ais-2024',
    'au-asic-credit-licensees-2026-12',
  ]) {
    assert.ok(manifestPayload.datasets.some((d) => d.id === id), `manifest resource missing ${id}`);
  }
  const lawsRes = await rpc('resources/read', { uri: 'au-compliance://laws/australia-2026' });
  const lawsPayload = JSON.parse(lawsRes.result.contents[0].text);
  assert.equal(lawsPayload.regimes.length, 9);
  const assets = await rpc('resources/read', { uri: 'au-compliance://references/assets-index' });
  assert.equal(JSON.parse(assets.result.contents[0].text).openDataCatalog, manifestPayload.catalogUrl);

  // These two resource reads must stay offline even though their search tools use HTTPS.
  for (const [slug, snapshot, expected] of [
    ['large-charities', AU_REGISTER_SNAPSHOTS_DEC_2026.largeCharities, {
      datasetId: 'au-acnc-large-charities-ais-2024', rowCount: 5470,
      wgeaMatched: 1400, afsLicenseesMatched: 10, austenderAiMatched: 9,
      consolidatedCount: 651, modifiedCount: 219,
      validGovernmentShareCount: 5301, governmentShareOverHalfCount: 2639,
      influentialRecords: [
        { aisRow: 30893, abn: '61616369313', fte: 1868177 },
        { aisRow: 50171, abn: '93003884991', volunteers: 1077127 },
        { aisRow: 52764, abn: '97391310343', revenueAud: 54674828048 },
      ],
    }],
    ['credit-licensees', AU_REGISTER_SNAPSHOTS_DEC_2026.creditLicensees, {
      datasetId: 'au-asic-credit-licensees-2026-12', rowCount: 4300,
      status: { APPR: 4294, SUSP: 6 }, dualAfsCreditTotal: 308, wgeaMatched: 82,
      corpTax2425Matched: 53, rdti2324StrictMatched: 29, admRegisterMatched: 19,
      admExactEntityCount: 17, admAuSubsidiaryCount: 2, debtManagementCount: 92,
      existingBnplCount: 1, existingBnplLicence: '569014',
      unresolvedAfslReferences: [
        { licence: '503321', reportedAfsl: '566891' },
        { licence: '515926', reportedAfsl: '515926' },
      ],
      paddedAcnCandidates: 47, zeroIdCount: 68,
    }],
  ]) {
    const uri = 'au-compliance://datasets/' + slug;
    const res = await rpc('resources/read', { uri });
    const item = res.result.contents[0];
    assert.equal(item.uri, uri);
    assert.equal(item.mimeType, 'application/json');
    const data = JSON.parse(item.text);
    assert.deepEqual(data.summary, expected);
    assert.equal(data.rowCount, expected.rowCount);
    assert.equal(data.datasetId, expected.datasetId);
    assert.equal(data.observedDate, '2026-12-20');
    assert.equal(new URL(data.sourceUrl).hostname, 'data.gov.au');
    assert.ok(['data.gov.au', 'connectonline.asic.gov.au'].includes(new URL(data.registerUrl).hostname));
    assert.ok(data.caveats.length >= 2);
    assert.deepEqual(data.caveats, snapshot.caveats);
    assert.deepEqual(data.files, manifestPayload.datasets.find((d) => d.id === expected.datasetId).files);
  }
  assert.equal(receivedRequests.length, 0, 'Offline resources must not make HTTP calls');
  const admResRead = await rpc('resources/read', { uri: 'tac://adm-register/australia-2026' });
  const admResPayload = JSON.parse(admResRead.result.contents[0].text);
  assert.equal(admResPayload.summary.verifiedOrgCount, 167);
  assert.equal(admResPayload.summary.activeAdmCount, 117);
  assert.equal(admResPayload.summary.nonUseStatedCount, 11);
  assert.equal(admResPayload.summary.customerAuReviewCount, 26);
  assert.equal(admResPayload.summary.customerAuExplicitHumanReviewCount, 21);
  assert.equal(admResPayload.summary.customerAuReviewWithoutExplicitHumanCount, 5);
  assert.equal(admResPayload.summary.customerAuQueryCount, 19);
  assert.equal(admResPayload.summary.internalOversightOnlyCount, 23);
  const qldResRead = await rpc('resources/read', { uri: 'tac://qld-payments/australia-2026' });
  const qldResPayload = JSON.parse(qldResRead.result.contents[0].text);
  assert.equal(qldResPayload.scorecard.departmentsVerified, 20);
  assert.equal(qldResPayload.scorecard.policyRatePct, 12.43);
  assert.equal(qldResPayload.scorecard.minPenaltyAudGstEx, 20);
  const fedResRead = await rpc('resources/read', { uri: 'tac://fed-gov-ai/australia-2026' });
  const fedResPayload = JSON.parse(fedResRead.result.contents[0].text);
  assert.equal(fedResPayload.summary.uniqueRecordsVerified, 46);
  assert.equal(fedResPayload.summary.portfolioCount, 13);
  assert.equal(fedResPayload.summary.dtaStandardV22Checks, 12);
  assert.equal(fedResPayload.summary.accountableOfficialNamedCount, 34);
  assert.equal(fedResPayload.summary.accountableOfficialNotNamedOnPageCount, 12);
  assert.equal(fedResPayload.summary.explicitNoDecisionAiCount, 24);
  const ausResRead = await rpc('resources/read', { uri: 'au-compliance://austender-ai-spend' });
  const ausResPayload = JSON.parse(ausResRead.result.contents[0].text);
  assert.equal(ausResPayload.headline.core_verified_ai_contracts, 134);
  assert.equal(ausResPayload.headline.core_amendment_expansion_pct, 15.95);
  assert.equal(ausResPayload.headline.core_amended_only_expansion_pct, 81.52);
  assert.equal(ausResPayload.headline.au_private_specialist_contracts, 59);
  assert.equal(ausResPayload.headline.au_private_specialist_firms, 52);
  assert.equal(ausResPayload.headline.limited_tender_reasons_populated, 25);
  assert.equal(ausResPayload.headline.limited_tender_reasons_blank, 35);
  assert.equal(ausResPayload.headline.appendix_a_exemptions_restored, 12);
  const qdpResRead = await rpc('resources/read', { uri: 'au-compliance://datasets/qld-digital-projects' });
  const qdpResPayload = JSON.parse(qdpResRead.result.contents[0].text);
  assert.equal(qdpResPayload.summary.departmentsTotal, 21);
  assert.equal(qdpResPayload.activeVsClosed.combinedAll.count, 133);
  assert.equal(qdpResPayload.activeVsClosed.activeInFlight.count, 129);
  assert.equal(qdpResPayload.activeVsClosed.activeInFlight.approvedAud, 2244516506);
  assert.equal(qdpResPayload.activeVsClosed.closed.count, 4);
  assert.equal(qdpResPayload.activeVsClosed.closed.approvedAud, 336191788);
  assert.equal(qdpResPayload.aiDisclosureAudit.explicitAiCount, 0);

  // 5. tools/list
  const toolsList = await rpc('tools/list', {});
  const names = toolsList.result.tools.map((t) => t.name);
  assert.equal(names.length, 19);
  assert.equal(toolsList.result.tools.filter((t) => t.annotations.openWorldHint).length, 11);
  assert.deepEqual(names, [
    'validate_au_abn',
    'validate_au_gst_invoice',
    'audit_app_17_adm_clause',
    'estimate_au_ai_tco',
    'get_au_state_ai_benchmark',
    'get_au_sector_ai_benchmark',
    'get_au_open_dataset_manifest',
    'check_au_ai_laws',
    'lookup_au_adm_register',
    'lookup_qld_gov_payments',
    'lookup_au_fed_gov_ai',
    'lookup_au_austender_ai',
    'lookup_au_qld_digital_projects',
    'lookup_au_public_cbc_tax',
    'lookup_au_rd_tax_incentive',
    'lookup_au_wgea_employers',
    'lookup_au_afs_licensees',
    'lookup_au_large_charities',
    'lookup_au_credit_licensees',
  ]);
  const helpCli = new Worker(binPath, { argv: ['--help'], stdout: true });
  let help = '';
  for await (const chunk of helpCli.stdout) help += chunk;
  assert.ok(help.includes('Tools exposed (19)'));
  assert.deepEqual([...help.matchAll(/^ +\d+\. (\w+) +.+$/gm)].map((m) => m[1]), names);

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

  // A few cents of GST rounding goes to draft, more goes to quarantine, and neither names the withdrawn GSTR 2000/17.
  for (const [statedGst, action, code] of [[31.27, 'DRAFT_WITH_ROUNDING_ADJ', 'GST_ROUNDING'], [42, 'QUARANTINE_GST_MISMATCH', 'GST_MISMATCH']]) {
    const inv = await rpc('tools/call', {
      name: 'validate_au_gst_invoice',
      arguments: { supplierAbn: '51 824 753 556', taxableExGst: 312.35, statedGst, statedTotal: 312.35 + statedGst, buyerIdentityPresent: true },
    });
    const text = inv.result.content[0].text;
    const data = JSON.parse(text);
    assert.equal(data.recommendedAction, action);
    assert.ok(data.flags.some((f) => f.code === code));
    assert.doesNotMatch(text, /GSTR/);
  }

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
  assert.equal(dsAllData.datasetCount, 19);
  assert.equal(dsAllData.totalFiles, 38);
  assert.deepEqual(dsAllData.datasets, manifestPayload.datasets);
  assert.equal(dsAllData.releaseDate, '2026-12-20');
  assert.equal(dsAllData.catalogUrl, 'https://theaiconsultancy.com.au/datasets/');
  assert.ok(dsAllData.datasets.some((d) => d.id === 'au-qld-gov-digital-projects-2026-12-19'));
  const qdpManifestEntry = dsAllData.datasets.find((d) => d.id === 'au-qld-gov-digital-projects-2026-12-19');
  assert.equal(qdpManifestEntry.files.length, 2);
  assert.ok(qdpManifestEntry.files.every((f) => /^[0-9a-f]{64}$/.test(f.sha256) && f.bytes > 0));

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

  // 14. Tool 9: lookup_au_adm_register (proxy forwarding + validation)
  const admToolOk = await rpc('tools/call', {
    name: 'lookup_au_adm_register',
    arguments: { sector: 'Banking', explicit_app17: true, limit: 10 },
  });
  assert.equal(admToolOk.result.isError, false);
  const admToolData = JSON.parse(admToolOk.result.content[0].text);
  assert.equal(admToolData.ok, true);
  assert.equal(admToolData.returnedCount, 3);
  assert.ok(receivedRequests.some((r) => r.pathname === '/api/v1/adm-register' && r.search.includes('explicit_app17=true') && r.search.includes('sector=Banking') && r.search.includes('limit=10')));

  const admToolBadTier = await rpc('tools/call', {
    name: 'lookup_au_adm_register',
    arguments: { tier: 'invalid_tier' },
  });
  assert.equal(admToolBadTier.result.isError, true);

  const admToolBadLimit = await rpc('tools/call', {
    name: 'lookup_au_adm_register',
    arguments: { limit: 999 },
  });
  assert.equal(admToolBadLimit.result.isError, true);

  // 15. Tool 10: lookup_qld_gov_payments (proxy forwarding + validation)
  const qldToolOk = await rpc('tools/call', {
    name: 'lookup_qld_gov_payments',
    arguments: { q: 'Fire', sort: 'late_rate_desc', include_quarters: true },
  });
  assert.equal(qldToolOk.result.isError, false);
  const qldToolData = JSON.parse(qldToolOk.result.content[0].text);
  assert.equal(qldToolData.ok, true);
  assert.equal(qldToolData.sortApplied, 'late_rate_desc');
  assert.equal(qldToolData.departments[0].deptKey, 'qfd');
  assert.ok(receivedRequests.some((r) => r.pathname === '/api/v1/qld-payments' && r.search.includes('sort=late_rate_desc') && r.search.includes('include_quarters=true') && r.search.includes('q=Fire')));

  const qldToolBadSort = await rpc('tools/call', {
    name: 'lookup_qld_gov_payments',
    arguments: { sort: 'bogus_sort' },
  });
  assert.equal(qldToolBadSort.result.isError, true);

  // 16. Tool 11: lookup_au_fed_gov_ai (proxy forwarding + validation)
  const fedToolOk = await rpc('tools/call', {
    name: 'lookup_au_fed_gov_ai',
    arguments: { q: 'ATO', portfolio: 'Treasury', adm_stance: 'explicitly_not_used_for_decisions', public_facing: true },
  });
  assert.equal(fedToolOk.result.isError, false);
  const fedToolData = JSON.parse(fedToolOk.result.content[0].text);
  assert.equal(fedToolData.ok, true);
  assert.equal(fedToolData.matchedCount, 1);
  assert.equal(fedToolData.summary.uniqueRecordsVerified, 46);
  assert.ok(receivedRequests.some((r) =>
    r.pathname === '/api/v1/gov-ai-transparency'
    && r.search.includes('q=ATO')
    && r.search.includes('portfolio=Treasury')
    && r.search.includes('adm_stance=explicitly_not_used_for_decisions')
    && r.search.includes('public_facing=true')
  ));

  const fedToolBadStance = await rpc('tools/call', {
    name: 'lookup_au_fed_gov_ai',
    arguments: { adm_stance: 'invalid_stance' },
  });
  assert.equal(fedToolBadStance.result.isError, true);

  const fedToolBadPub = await rpc('tools/call', {
    name: 'lookup_au_fed_gov_ai',
    arguments: { public_facing: 'yes' },
  });
  assert.equal(fedToolBadPub.result.isError, true);

  // 17. Tool 12: lookup_au_austender_ai (proxy forwarding + validation)
  const ausToolOk = await rpc('tools/call', {
    name: 'lookup_au_austender_ai',
    arguments: { q: 'Clean', method: 'limited', supplier_rollup: 'au_smes_and_specialists', category: 'ai_delivery_and_engineering', limit: 25 },
  });
  assert.equal(ausToolOk.result.isError, false);
  const ausToolData = JSON.parse(ausToolOk.result.content[0].text);
  assert.equal(ausToolData.ok, true);
  assert.equal(ausToolData.headline.core_verified_ai_contracts, 134);
  assert.equal(ausToolData.matchedCount, 1);
  assert.ok(receivedRequests.some((r) =>
    r.pathname === '/api/v1/austender-ai-spend'
    && r.search.includes('q=Clean')
    && r.search.includes('method=limited')
    && r.search.includes('supplier_rollup=au_smes_and_specialists')
    && r.search.includes('category=ai_delivery_and_engineering')
    && r.search.includes('limit=25')
  ));

  const ausToolBadMethod = await rpc('tools/call', {
    name: 'lookup_au_austender_ai',
    arguments: { method: 'secret' },
  });
  assert.equal(ausToolBadMethod.result.isError, true);

  const ausToolBadLimit = await rpc('tools/call', {
    name: 'lookup_au_austender_ai',
    arguments: { limit: 200 },
  });
  assert.equal(ausToolBadLimit.result.isError, true);

  // 18. Tool 13: lookup_au_qld_digital_projects (proxy forwarding + validation)
  const qdpToolOk = await rpc('tools/call', {
    name: 'lookup_au_qld_digital_projects',
    arguments: { q: 'Smart', dept: 'dtmr', stage: 'Delivery', status: 'r', active_only: true, ai_tier: 'none', flag: 'delayed', sort: 'approved_desc', limit: 25 },
  });
  assert.equal(qdpToolOk.result.isError, false);
  const qdpToolData = JSON.parse(qdpToolOk.result.content[0].text);
  assert.equal(qdpToolData.ok, true);
  assert.equal(qdpToolData.summary.departmentsTotal, 21);
  assert.equal(qdpToolData.activeVsClosed.activeInFlight.count, 129);
  assert.equal(qdpToolData.activeVsClosed.closed.count, 4);
  assert.equal(qdpToolData.matchedCount, 1);
  assert.ok(receivedRequests.some((r) =>
    r.pathname === '/api/v1/qld-digital-projects'
    && r.search.includes('dept=DTMR')
    && r.search.includes('stage=Delivery')
    && r.search.includes('status=R')
    && r.search.includes('active_only=true')
    && r.search.includes('ai_tier=none')
    && r.search.includes('flag=delayed')
    && r.search.includes('sort=approved_desc')
    && r.search.includes('limit=25')
  ));

  for (const badArgs of [
    { stage: 'Planning' },
    { status: 'B' },
    { active_only: 'yes' },
    { ai_tier: 'llm' },
    { flag: 'bogus_flag' },
    { sort: 'bogus_sort' },
    { limit: 250 },
  ]) {
    const qdpBad = await rpc('tools/call', { name: 'lookup_au_qld_digital_projects', arguments: badArgs });
    assert.equal(qdpBad.result.isError, true);
  }

  // 19. Embedded AU_REGISTER_SNAPSHOTS_DEC_2026 parity check (zero em dashes, registers 1 to 3 and #13)
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.admRegister.customerAuExplicitHumanReviewCount, 21);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.admRegister.customerAuReviewWithoutExplicitHumanCount, 5);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.admRegister.pnBankReviewRouteTier, 'customer_au_query');
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldGovPayments.policyRatePct, 12.43);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldGovPayments.policyRateLockedIndependentOfFinancingRate, true);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.fedGovAi.accountableOfficialNamedCount, 34);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.fedGovAi.accountableOfficialNotNamedOnPageCount, 12);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.fedGovAi.explicitNoDecisionAiCount, 24);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.fedGovAi.dtaScorerGlobalNavLinkOptional, true);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.fedGovAi.dtaScorerDefaultEntityScope, 'unverified');
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.anthropicVerbatimCount, 3);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.anthropicTeamT1NormalisedCount, 2);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.nousGroupRollup, 'au_large_corp_and_resellers');
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.auPrivateSpecialistContracts, 59);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.auPrivateSpecialistFirms, 52);
  assert.deepEqual(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.copilotSplit, {
    total: 17,
    explicitLicenceOnly: 7,
    explicitServicesOrTraining: 6,
    mixedOrAmbiguousScope: 4,
  });
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.limitedTenderReasonsPopulated, 25);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.limitedTenderReasonsBlank, 35);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.appendixAExemptionsRestored, 12);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.coreAmendmentExpansionPct, 15.95);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.austenderAi.coreAmendedOnlyExpansionPct, 81.52);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldDigitalProjects.departmentsTotal, 21);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldDigitalProjects.initiativesTotal, 133);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldDigitalProjects.activeInFlightCount, 129);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldDigitalProjects.closedCount, 4);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.qldDigitalProjects.explicitAiCount, 0);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.wgeaEmployers.combinedValidAbns, 8245);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.wgeaEmployers.excludesEmployerGpgPct, true);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.afsLicensees.totalLicensees, 6571);
  assert.equal(AU_REGISTER_SNAPSHOTS_DEC_2026.afsLicensees.dualAfsCreditTotal, 308);

  // 19b. Tools 14-17 & Resources 11-14 (CBC, R&DTI, WGEA, ASIC AFS)
  for (const [toolName, args, expectedPath] of [
    ['lookup_au_public_cbc_tax', { q: 'Atlassian', parent_jurisdiction: 'US', in_adm_register: true, limit: 10 }, '/api/v1/public-cbc-tax'],
    ['lookup_au_rd_tax_incentive', { abn: '98 166 799 542', income_year: '2023-24', limit: 10 }, '/api/v1/rd-tax-incentive'],
    ['lookup_au_wgea_employers', { abn: '48 123 123 124', policy: 'pay_gap_analysis', cross_join: 'afs_licensees', limit: 10 }, '/api/v1/wgea-employers'],
    ['lookup_au_afs_licensees', { afsl: '234945', state: 'NSW', client_scope: 'retail', cross_join: 'dual_credit', limit: 10 }, '/api/v1/afs-licensees'],
  ]) {
    const r = await rpc('tools/call', { name: toolName, arguments: args });
    assert.equal(r.result.isError, false, `${toolName} should pass`);
    const body = JSON.parse(r.result.content[0].text);
    assert.equal(body.ok, true);
    assert.ok(receivedRequests.some((req) => req.pathname === expectedPath), `expected proxy hit on ${expectedPath}`);
  }
  for (const [uri, field, expected] of [
    ['au-compliance://datasets/public-cbc-tax', 'totalParents', 382],
    ['au-compliance://datasets/rd-tax-incentive', 'totalRows', 13832],
    ['au-compliance://datasets/wgea-employers', 'totalValidAbns', 8245],
    ['au-compliance://datasets/afs-licensees', 'totalLicensees', 6571],
  ]) {
    const r = await rpc('resources/read', { uri });
    assert.equal(JSON.parse(r.result.contents[0].text)[field], expected);
  }
  // Strict validation on new tools
  assert.equal((await rpc('tools/call', { name: 'lookup_au_wgea_employers', arguments: { anzsic_code: '70' } })).result.isError, true);
  assert.equal((await rpc('tools/call', { name: 'lookup_au_afs_licensees', arguments: { afsl: 'abc' } })).result.isError, true);

  // The new proxies forward only the supplied filters, preserving strings and leading zeros.
  const charitiesTool = 'lookup_au_large_charities';
  const creditTool = 'lookup_au_credit_licensees';
  for (const [name, slug, args, expectedId] of [
    [charitiesTool, 'large-charities', {
      q: 'PACIFIC GROUP', abn: '11001832828', state: 'NSW', purpose: 'education',
      report: 'consolidated', join: 'wgea', sort: 'revenue_desc', limit: 100, offset: 0,
    }, 'au-acnc-large-charities-ais-2024'],
    [creditTool, 'credit-licensees', {
      q: 'RELI CAPITAL', licence: '219612', abn: '80005443292', reported_afsl: '219612',
      status: 'APPR', state: 'VIC', wording: 'provider', join: 'afs', sort: 'start_desc', limit: 1, offset: 0,
    }, 'au-asic-credit-licensees-2026-12'],
    [creditTool, 'credit-licensees', {
      acn: '008819458', licence: '237972', sort: 'licence_asc', limit: 100, offset: 100000,
    }, 'au-asic-credit-licensees-2026-12'],
    [charitiesTool, 'large-charities', { q: 'Health & education + care', report: 'relatedBlank' }, 'au-acnc-large-charities-ais-2024'],
    [creditTool, 'credit-licensees', { licence: '569014', wording: 'existingBnpl' }, 'au-asic-credit-licensees-2026-12'],
  ]) {
    const before = receivedRequests.length;
    const result = (await rpc('tools/call', { name, arguments: args })).result;
    assert.equal(result.isError, false, name);
    assert.equal(result.structuredContent.datasetId, expectedId);
    assert.deepEqual(result.structuredContent, JSON.parse(result.content[0].text));
    assert.equal(receivedRequests.length, before + 1);
    const req = receivedRequests.at(-1);
    assert.equal(req.method, 'GET');
    assert.equal(req.pathname, '/api/v1/' + slug);
    assert.equal(req.userAgent, 'au-compliance-mcp/1.9.1');
    assert.deepEqual([...new URLSearchParams(req.search)].sort(), [...new URLSearchParams(args)].sort());
  }

  const commonInvalid = [
    { unknown: 'x' }, { constructor: 'x' }, { ['__proto__']: 'x' }, { q: '  ' }, { q: 123 }, { q: null },
    { abn: '51824753558' }, { abn: '51 824 753 556' }, { abn: 51824753556 }, { abn: '00000000000' },
    { state: 'qld' }, { state: 'INTL' }, { join: 'all' }, { sort: 'featured' },
    { limit: 0 }, { limit: 101 }, { limit: 1.5 }, { limit: '25' }, { limit: true },
    { offset: -1 }, { offset: 100001 }, { offset: 0.5 }, { offset: '0' }, { offset: null },
  ];
  for (const [name, invalid] of [
    [charitiesTool, [{ purpose: 'all' }, { report: 'blank' }, { acn: '008819458' }, { sort: 'licence_asc' }]],
    [creditTool, [
      { abn: '51824753556', acn: '008819458' }, { acn: '008819459' }, { acn: '000000000' },
      { acn: '08819458' }, { acn: 123123124 }, { acn: '008 819 458' },
      { licence: '12345' }, { licence: '1234567' }, { licence: 569014 }, { licence: '12A456' },
      { reported_afsl: '12345' }, { reported_afsl: '1234567' }, { reported_afsl: 515926 },
      { reported_afsl: ' 515926' }, { status: 'appr' }, { wording: 'bnpl' }, { sort: 'abn_asc' },
    ]],
  ]) {
    const definition = toolsList.result.tools.find((t) => t.name === name);
    assert.equal(definition.annotations.readOnlyHint, true);
    assert.equal(definition.annotations.destructiveHint, false);
    assert.equal(definition.inputSchema.additionalProperties, false);
    const before = receivedRequests.length;
    for (const args of [...commonInvalid, ...invalid]) {
      const response = await rpc('tools/call', { name, arguments: args });
      assert.equal(response.result?.isError, true, name + ' accepted ' + JSON.stringify(args));
    }
    assert.equal(receivedRequests.length, before, name + ' sent invalid filters to the API');
  }

  // Reject malformed arguments before dispatch for every offline and live tool.
  const reqCountBeforeBadArgs = receivedRequests.length;
  for (const name of names) {
    for (const badArgs of [false, true, null, [], 'bad', 123]) {
      const res = await rpc('tools/call', { name, arguments: badArgs });
      assert.equal(res.error?.code, -32602, `${name} accepted arguments=${JSON.stringify(badArgs)}`);
    }
  }
  assert.equal(receivedRequests.length, reqCountBeforeBadArgs, 'Malformed arguments must never dispatch outbound proxy HTTP requests');

  // 19c. Assert exact 7 offline vs 9 network-backed resource split across all 16 resources
  const offlineUris = [];
  const networkUris = [];
  for (const uri of resUris) {
    const before = receivedRequests.length;
    const resRead = await rpc('resources/read', { uri });
    assert.ok(resRead.result?.contents?.[0]?.text, `Resource ${uri} returned empty text`);
    if (receivedRequests.length === before) offlineUris.push(uri);
    else networkUris.push(uri);
  }
  assert.equal(offlineUris.length, 7, `Expected 7 offline resources, got ${offlineUris.length}: ${offlineUris.join(', ')}`);
  assert.equal(networkUris.length, 9, `Expected 9 network-backed resources, got ${networkUris.length}: ${networkUris.join(', ')}`);
  assert.ok(offlineUris.includes('au-compliance://datasets/large-charities'), 'large-charities summary resource must run offline');
  assert.ok(offlineUris.includes('au-compliance://datasets/credit-licensees'), 'credit-licensees summary resource must run offline');

  // 20. Graceful error handling on invalid state
  const badStateRes = await rpc('tools/call', {
    name: 'get_au_state_ai_benchmark',
    arguments: { state: 'ZZZ' },
  });
  assert.equal(badStateRes.result.isError, true);

  assert.equal(stderrData, '', `Unexpected stderr output: ${stderrData}`);
  console.log(`ALL MCP STDIO JSON-RPC TESTS PASSED (${names.length}/19 tools, ${resUris.length} resources, ${dsAllData.datasetCount} datasets, ${dsAllData.totalFiles} files, protocol 2025-03-26)`);
} finally {
  child.stdin.end();
  if (useWorker) await child.terminate();
  else child.kill('SIGTERM');
  if (mockServer.listening) mockServer.close();
}
