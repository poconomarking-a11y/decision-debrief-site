import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.xml': 'application/xml',
};

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = join(ROOT, path);
    if (!file.startsWith(ROOT) || !existsSync(file)) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function chromePath() {
  return process.env.CHROME_PATH || '/usr/local/bin/google-chrome';
}

async function withPage(run) {
  const site = await startSite();
  const { port } = site.address();
  const userData = `/tmp/dd-chrome-${process.pid}-${Date.now()}`;
  const chrome = spawn(chromePath(), [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    `--user-data-dir=${userData}`,
    '--remote-debugging-port=0',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error('chrome debug port timeout')), 15000);
    chrome.stderr.on('data', (chunk) => {
      buf += chunk.toString();
      const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    chrome.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`chrome exited ${code}: ${buf}`));
    });
  });

  const browserWs = wsUrl.replace(/\/devtools\/browser\/.*/, '');
  const version = await fetch(`${browserWs.replace('ws://', 'http://')}/json/version`).then((r) => r.json());
  const pageTarget = await fetch(`${browserWs.replace('ws://', 'http://')}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json());
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });

  let nextId = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  function send(method, params = {}) {
    const id = ++nextId;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  }

  try {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await run({ send, port });
  } finally {
    ws.close();
    chrome.kill('SIGKILL');
    site.close();
  }
}

async function evaluate(send, expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || 'evaluate failed');
  }
  return result.result.value;
}

test('newsletter signup posts a mocked payload and never calls the live endpoint', async () => {
  await withPage(async ({ send, port }) => {
    const posts = [];
    await send('Fetch.enable', { patterns: [{ urlPattern: '*newsletter-signup*', requestStage: 'Request' }] });
    const fetchLoop = (async () => {
      // handled below via event listener replacement
    })();
    void fetchLoop;

    // Re-bind message handling for Fetch events by wrapping the socket listener already installed.
    // Use Runtime mock instead: override fetch before navigation.
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.DD_NEWSLETTER_ENDPOINT = 'https://newsletter.test/signup';
        window.__nlPosts = [];
        const original = window.fetch.bind(window);
        window.fetch = async (url, options) => {
          if (String(url).includes('newsletter')) {
            window.__nlPosts.push({ url: String(url), body: options && options.body });
            return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'content-type': 'application/json' } });
          }
          return original(url, options);
        };
      `,
    });

    await send('Page.navigate', { url: `http://127.0.0.1:${port}/cheat-sheet/` });
    await send('Page.loadEventFired').catch(() => {});
    await new Promise((r) => setTimeout(r, 500));

    const invalid = await evaluate(send, `
      (() => {
        const form = document.querySelector('[data-newsletter] form');
        form.email.value = 'not-an-email';
        form.requestSubmit();
        return window.__nlPosts.length;
      })()
    `);
    assert.equal(invalid, 0);

    const posted = await evaluate(send, `
      (async () => {
        const form = document.querySelector('[data-newsletter] form');
        form.email.value = 'vet@example.com';
        form.first_name.value = 'Alex';
        form.state.value = 'NY';
        form.requestSubmit();
        await new Promise((r) => setTimeout(r, 200));
        return window.__nlPosts;
      })()
    `);
    assert.equal(posted.length, 1);
    assert.equal(posted[0].url, 'https://newsletter.test/signup');
    const body = JSON.parse(posted[0].body);
    assert.equal(body.email, 'vet@example.com');
    assert.equal(body.first_name, 'Alex');
    assert.equal(body.state, 'NY');
    assert.equal(body.website, '');
    assert.match(body.source, /cheat-sheet/);
    void posts;
  });
});
