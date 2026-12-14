#!/usr/bin/env node
import { SERVER_INFO, startStdioServer } from '../src/server.js';

const arg = process.argv[2];
if (arg === '--version' || arg === '-v') {
  process.stdout.write(`${SERVER_INFO.name} ${SERVER_INFO.version}\n`);
  process.exit(0);
}
if (arg === '--help' || arg === '-h') {
  process.stdout.write(
    [
      `${SERVER_INFO.name} v${SERVER_INFO.version} (MIT)`,
      'Zero-dependency Model Context Protocol (MCP) stdio server for Australian compliance & AI benchmarks.',
      'Published by The AI Consultancy Australia (https://theaiconsultancy.com.au/).',
      '',
      'Usage:',
      '  au-compliance-mcp           Start MCP JSON-RPC 2.0 stdio server (newline-delimited JSON)',
      '  au-compliance-mcp --version Print package version',
      '  au-compliance-mcp --help    Show this help text',
      '',
      'Tools exposed:',
      '  1. validate_au_abn            ATO Modulus-89 11-digit ABN checksum validator',
      '  2. validate_au_gst_invoice    ATO s 29-70 tax invoice & mixed GST/GST-free validator',
      '  3. audit_app_17_adm_clause    Privacy Act APP 1.7-1.9 ADM & APP 8 policy auditor',
      '  4. estimate_au_ai_tco         3-Year Australian AI automation TCO & lock-in estimator',
      '  5. get_au_state_ai_benchmark  ABS 8165.0 June 2026 state counts + Dec 2026 AU sector studies',
    ].join('\n') + '\n'
  );
  process.exit(0);
}

startStdioServer(process.stdin, process.stdout);
