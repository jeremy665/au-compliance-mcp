// Preloaded only for the serial stdio tests when CI cannot open a loopback socket.
const { parentPort } = require('node:worker_threads');
globalThis.fetch = async (url, { method, headers }) => {
  const reply = new Promise((resolve) => parentPort.once('message', resolve));
  parentPort.postMessage({ url, method, headers: Object.fromEntries(new Headers(headers)) });
  const { status, body } = await reply;
  return new Response(body, { status, headers: { 'Content-Type': 'application/json' } });
};
