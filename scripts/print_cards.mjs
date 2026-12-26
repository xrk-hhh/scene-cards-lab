// Optional print verification against an agent-browser session owned by this task.
// node scripts/print_cards.mjs <browser-cdp-url> [output-directory]
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const endpoint = new URL(process.argv[2]);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(endpoint.hostname))
  throw new Error('Use the loopback CDP URL of your own local browser session');
endpoint.protocol = 'http:';
endpoint.pathname = '/json/list';
endpoint.search = '';
const pages = await (await fetch(endpoint)).json();
const page = pages.find(
  (item) =>
    item.type === 'page' && new URL(item.url).pathname === '/cards.html',
);
if (!page)
  throw new Error(
    'Open the local cards.html page in this browser session first',
  );
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, fail) => {
  socket.addEventListener('open', ok, { once: true });
  socket.addEventListener('error', fail, { once: true });
});
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const reply = JSON.parse(event.data);
  const request = pending.get(reply.id);
  if (!request) return;
  clearTimeout(request.timer);
  pending.delete(reply.id);
  reply.error
    ? request.fail(new Error(reply.error.message))
    : request.ok(reply.result);
});
function send(method, params = {}) {
  return new Promise((ok, fail) => {
    const id = ++nextId;
    const timer = setTimeout(() => {
      pending.delete(id);
      fail(new Error(`Timed out: ${method}`));
    }, 20000);
    pending.set(id, { ok, fail, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
const output = resolve(process.argv[3] || 'output/pdf');
await mkdir(output, { recursive: true });
const measurements = [];
try {
  await send('Runtime.evaluate', {
    expression: 'Promise.all([...document.images].map(i => i.decode()))',
    awaitPromise: true,
  });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  for (const scope of ['C', 'sources', 'all']) {
    await send('Runtime.evaluate', {
      expression: `document.getElementById('print-scope').value=${JSON.stringify(scope)};document.getElementById('print-scope').dispatchEvent(new Event('change'))`,
    });
    const dimensions = await send('Runtime.evaluate', {
      expression: `JSON.stringify([...document.querySelectorAll('.print-card')].filter(e => getComputedStyle(e).display !== 'none').map(e => {const r=e.querySelector('img').getBoundingClientRect();return {card:e.dataset.card,widthMm:r.width*25.4/96,heightMm:r.height*25.4/96}}))`,
      returnByValue: true,
    });
    measurements.push({ scope, cards: JSON.parse(dimensions.result.value) });
    const { data } = await send('Page.printToPDF', {
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: false,
      scale: 1,
    });
    await writeFile(
      resolve(output, `scene-card-${scope}.pdf`),
      Buffer.from(data, 'base64'),
    );
  }
  await writeFile(
    resolve(output, 'print-measurements.json'),
    JSON.stringify(measurements, null, 2) + '\n',
  );
  console.log(JSON.stringify({ output, measurements }));
} finally {
  await send('Emulation.setEmulatedMedia', { media: '' }).catch(() => {});
  socket.close();
}
