#!/usr/bin/env node
// Renders the built /handbook route to a static PDF, once, after the build.
//
// The PDF is the artefact members download; nothing renders on demand. The
// handbook HTML is deleted afterwards so the site ships one copy of the
// handbook rather than two.
//
// Chrome is driven over the DevTools protocol directly — no Playwright or
// Puppeteer, so CI needs nothing beyond the browser the runner already has.

import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';

const SITE = path.resolve(import.meta.dirname, '..');
const DIST = path.join(SITE, 'dist');
const OUT = path.join(DIST, 'member-handbook.pdf');
// Also dropped into public/ so `astro dev` can serve it: the dev server never
// looks at dist/, so without this the handbook link 404s in development.
const DEV_COPY = path.join(SITE, 'public', 'member-handbook.pdf');
const BASE = (process.env.DEPLOY_TARGET === 'pages' ? '/patrick-pearse' : '').replace(/\/$/, '');

const CHROME =
  process.env.CHROME ??
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find((p) => {
    try {
      return spawnSync(p, ['--version'], { timeout: 10_000 }).status === 0;
    } catch {
      return false;
    }
  });

const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json',
};

/** Serve dist/ so the page loads its real fonts and images, base path included. */
function serve() {
  const server = createServer((req, res) => {
    let rel = decodeURIComponent(req.url.split('?')[0]);
    if (BASE && rel.startsWith(BASE)) rel = rel.slice(BASE.length) || '/';
    let file = path.join(DIST, rel);
    if (!file.startsWith(DIST)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) {
      console.warn(`[handbook] 404 ${req.url}`);
      return res.writeHead(404).end();
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

class Chrome {
  #proc;
  #ws;
  #id = 0;
  #pending = new Map();

  static async launch() {
    if (!CHROME) throw new Error('No Chrome found. Set CHROME=/path/to/chrome');
    const c = new Chrome();
    const port = 9300 + (process.pid % 400);
    c.#proc = spawn(
      CHROME,
      [
        '--headless=new',
        `--remote-debugging-port=${port}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        '--no-sandbox',
        `--user-data-dir=${path.join(tmpdir(), `handbook-chrome-${process.pid}`)}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );

    let wsUrl;
    for (let i = 0; i < 80 && !wsUrl; i++) {
      await sleep(250);
      try {
        const r = await fetch(`http://127.0.0.1:${port}/json/version`, {
          signal: AbortSignal.timeout(2000),
        });
        wsUrl = (await r.json()).webSocketDebuggerUrl;
      } catch {
        /* still starting */
      }
    }
    if (!wsUrl) throw new Error('Chrome never exposed a DevTools endpoint');

    c.#ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      c.#ws.onopen = res;
      c.#ws.onerror = () => rej(new Error('CDP socket failed'));
    });
    c.#ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      const p = c.#pending.get(msg.id);
      if (p) {
        c.#pending.delete(msg.id);
        msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
      }
    };

    const { targetId } = await c.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await c.send('Target.attachToTarget', { targetId, flatten: true });
    c.sessionId = sessionId;
    await c.send('Page.enable');
    return c;
  }

  send(method, params = {}) {
    const id = ++this.#id;
    const payload = { id, method, params };
    if (this.sessionId && !method.startsWith('Target.')) payload.sessionId = this.sessionId;
    this.#ws.send(JSON.stringify(payload));
    return new Promise((resolve, reject) => this.#pending.set(id, { resolve, reject }));
  }

  close() {
    try {
      this.#ws?.close();
    } catch {
      /* ignore */
    }
    this.#proc?.kill();
  }
}

if (!existsSync(path.join(DIST, 'handbook', 'index.html'))) {
  console.error('[handbook] dist/handbook/index.html is missing — run the build first.');
  process.exit(1);
}

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const chrome = await Chrome.launch();

try {
  // Print at the book's own width and 1x. Without this Chrome lays the page
  // out at desktop width and picks the largest srcset candidate, embedding
  // images at several times the resolution a 5.5in page can show.
  await chrome.send('Emulation.setDeviceMetricsOverride', {
    width: 528,
    height: 816,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await chrome.send('Page.navigate', { url: `${origin}${BASE}/handbook` });
  // Webfonts must be in before paging, or the page breaks land in the wrong places.
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    const { result } = await chrome.send('Runtime.evaluate', {
      expression: 'document.fonts ? document.fonts.status : "loaded"',
      returnByValue: true,
    });
    if (result.value === 'loaded') break;
  }
  await sleep(600);

  // Chrome draws header and footer inside the page margin, so adding a folio
  // costs no text space and nothing reflows. The templates get no webfonts, so
  // they ask for a serif the system will have.
  const folio =
    '<div style="width:100%;font-family:Georgia,\'Times New Roman\',serif;' +
    'font-size:7.5pt;letter-spacing:0.08em;color:#5f6b62;text-align:center;">' +
    '<span class="pageNumber"></span></div>';

  const { data } = await chrome.send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: folio,
  });

  const pdf = Buffer.from(data, 'base64');
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, pdf);
  mkdirSync(path.dirname(DEV_COPY), { recursive: true });
  writeFileSync(DEV_COPY, pdf);
  const kb = Math.round(statSync(OUT).size / 1024);
  console.log(`[handbook] wrote dist/ and public/member-handbook.pdf (${kb} KB)`);
} finally {
  chrome.close();
  server.close();
  // The PDF is the artefact; the HTML was only ever the source for it.
  rmSync(path.join(DIST, 'handbook'), { recursive: true, force: true });
}
