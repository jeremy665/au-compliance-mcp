#!/usr/bin/env node
import { SERVER_INFO, TOOL_DEFINITIONS, startStdioServer } from '../src/server.js';

const arg = process.argv[2];
if (arg === '--version' || arg === '-v') {
  process.stdout.write(`${SERVER_INFO.name} ${SERVER_INFO.version}\n`);
  process.exit(0);
}
if (arg === '--help' || arg === '-h') {
  const toolLines = TOOL_DEFINITIONS.map((t, idx) => {
    const num = String(idx + 1).padStart(2, ' ');
    const summary = String(t.description || '').split(/\.\s+/)[0].slice(0, 96);
    return `  ${num}. ${t.name.padEnd(30, ' ')} ${summary}`;
  });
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
      `Tools exposed (${TOOL_DEFINITIONS.length}):`,
      ...toolLines,
    ].join('\n') + '\n'
  );
  process.exit(0);
}

startStdioServer(process.stdin, process.stdout);
