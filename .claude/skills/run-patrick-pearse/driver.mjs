#!/usr/bin/env node
// Driver for the patrickpearse.com Astro site.
//
// Drives the real running app over the Chrome DevTools Protocol: starts (or
// reuses) the Astro dev server, measures layout, screenshots pages, checks
// internal links, and verifies the live iCloud calendar endpoint.
//
// No npm dependencies — CDP is spoken directly over the global WebSocket in
// Node 22+, so this works on a clean checkout before `npm install` has even
// finished in site/.
//
// Usage:
//   node .claude/skills/run-patrick-pearse/driver.mjs <command> [args]
// Commands:
//   smoke              start server, run every check, screenshot, stop
//   serve              start the dev server and print its URL
//   stop               stop the dev server
//   api                fetch /api/events.json and summarise the calendar
//   links              crawl every internal link, report non-200s
//   shot <path> [out]  screenshot one route
//   audit <path>       report elements overflowing the viewport

import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../../..');
const SITE = path.join(ROOT, 'site');
const SHOTS = process.env.SHOT_DIR ?? path.join(ROOT, '.screenshots');

// Routes worth checking. Keep in step with src/pages/.
const ROUTES = [
  '/',
  '/events',
  '/officers',
  '/past-presidents',
  '/division-history',
  '/national-history',
  '/patrick-pearse',
  '/commodore-barry',
  '/commodore-barry-award',
  '/hibernian-of-the-year',
  '/great-irish-hunger',
  '/what-we-stand-for',
  '/songs',
  '/traditions',
  '/committees',
  '/scholarships',
  '/join',
  '/irish-links',
  '/pay-dues',
];

const CHROME =
  process.env.CHROME ??
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find((p) => {
    try {
      return spawnSync(p, ['--version'], { timeout: 10_000 }).status === 0;
    } catch {
      return false;
    }
  });

const log = (...a) => console.log(...a);

/* ---------------------------------------------------------------- server -- */

// Starting the dev server is the fiddly part. `astro dev` DAEMONISES in a normal
// interactive shell (prints one JSON line, exits, server keeps running) but runs
// in the FOREGROUND under a stripped environment such as `env -i`. Relying on
// either behaviour is a trap, so spawn it ourselves as a detached child and read
// the URL off its output — that works in both modes. It also silently steps past
// a busy port, so the URL it prints is the only trustworthy source.
let childProc = null;

function spawnDev() {
  const child = spawn('npx', ['astro', 'dev', '--port', process.env.PORT ?? '4321'], {
    cwd: SITE,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: false,
  });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  return child;
}

async function startServer() {
  for (let attempt = 1; attempt <= 2; attempt++) {
    let output = '';
    let url = null;
    const child = spawnDev();
    childProc = child;
    const grab = (chunk) => {
      output += chunk;
      url ??= output.match(/http:\/\/localhost:\d+/)?.[0] ?? null;
    };
    child.stdout.on('data', grab);
    child.stderr.on('data', grab);

    // Wait for a URL to appear, whether it daemonised or is running in front of us.
    for (let i = 0; i < 90 && !url; i++) await sleep(500);

    if (url) {
      for (let i = 0; i < 90; i++) {
        try {
          const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
          if (r.ok) return url;
        } catch {
          /* still booting */
        }
        await sleep(1000);
      }
    }

    log(`  dev server not ready${url ? ` at ${url}` : ''}; retrying (${attempt}/2)`);
    stopServer();
    await sleep(2000);
  }
  throw new Error(
    'Dev server never became ready. Run `cd site && npx astro dev` by hand to see why; ' +
      'a broken astro.config.mjs or a missing `npm install` are the usual causes.',
  );
}

function stopServer() {
  // Covers both shapes: kill the child we spawned, and tell any daemon to stop.
  try {
    childProc?.kill('SIGTERM');
  } catch {
    /* already gone */
  }
  childProc = null;
  spawnSync('npx', ['astro', 'dev', 'stop'], { cwd: SITE, encoding: 'utf8', timeout: 60_000 });
}

/* ------------------------------------------------------------------ CDP -- */

class Chrome {
  #proc;
  #ws;
  #id = 0;
  #pending = new Map();

  static async launch() {
    if (!CHROME) throw new Error('No Chrome/Chromium found. Set CHROME=/path/to/chrome');
    const c = new Chrome();
    const port = 9222 + Math.floor(process.pid % 500);
    c.#proc = spawn(
      CHROME,
      [
        '--headless=new',
        `--remote-debugging-port=${port}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        '--hide-scrollbars',
        '--user-data-dir=' + path.join(SHOTS, '.chrome-profile'),
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );

    let wsUrl;
    for (let i = 0; i < 50 && !wsUrl; i++) {
      await sleep(200);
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

  async goto(url, { width = 1440, height = 1200 } = {}) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await this.send('Page.navigate', { url });
    // Astro ships no loading signal; settle for the network going quiet.
    await sleep(1500);
    // Images are lazy-loaded, so scroll the full page before screenshotting.
    await this.eval(`window.scrollTo(0, document.body.scrollHeight); 1`);
    await sleep(900);
    await this.eval(`window.scrollTo(0, 0); 1`);
    await sleep(300);
  }

  async eval(expression) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.text ?? 'evaluate failed');
    return result.value;
  }

  async screenshot(file) {
    const { data } = await this.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
    });
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(data, 'base64'));
    return file;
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

/* -------------------------------------------------------------- checks -- */

// Only elements that actually widen the document count. Plenty of things stick
// out past the viewport on purpose (the hero crest watermark) and are clipped by
// an overflow-hidden ancestor, so element geometry alone gives false positives.
const OVERFLOW_JS = `(() => {
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const scrollWidth = doc.scrollWidth;
  const bad = [];
  if (scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > vw + 1) {
        bad.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.getAttribute('class') || '').slice(0, 70),
          right: Math.round(r.right),
        });
      }
    }
  }
  return { vw, scrollWidth, bad: bad.slice(0, 8) };
})()`;

async function checkApi(base) {
  const r = await fetch(`${base}/api/events.json`, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok) {
    throw new Error(
      `/api/events.json returned ${r.status}. Is CALENDAR_ICS_URL set in site/.env?`,
    );
  }
  const data = await r.json();
  const n = data.events?.length ?? 0;
  if (n === 0) throw new Error('Calendar endpoint returned zero events — feed may have moved.');
  log(`  calendar: ${n} events in window, earliest "${data.events[0].title}" (${data.events[0].start})`);
  return data;
}

async function checkLinks(base) {
  const seen = new Set();
  const bad = [];
  for (const route of ROUTES) {
    const html = await (await fetch(base + route)).text();
    for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      const href = m[1].replace(/\/$/, '') || '/';
      if (seen.has(href) || href.startsWith('/_') || /\.(pdf|svg|png|jpg|ico|json)$/.test(href))
        continue;
      seen.add(href);
      const res = await fetch(base + href, { method: 'GET' });
      if (!res.ok) bad.push(`${res.status} ${href}  (linked from ${route})`);
    }
  }
  log(`  links: checked ${seen.size} internal targets`);
  return bad;
}

const TAP_JS = `(() => {
  const small = [];
  for (const el of document.querySelectorAll('a, button, summary, input[type=submit]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.height < 32) {
      small.push({
        text: (el.textContent || el.value || '').trim().slice(0, 32),
        h: Math.round(r.height),
      });
    }
  }
  return small.slice(0, 10);
})()`;

/* ------------------------------------------------------------------ main -- */

const [cmd, ...args] = process.argv.slice(2);

async function withServer(fn) {
  const base = await startServer();
  log(`dev server: ${base}`);
  try {
    return await fn(base);
  } finally {
    if (!process.env.KEEP_SERVER) stopServer();
  }
}

switch (cmd) {
  case 'serve':
    log(await startServer());
    if (childProc) childProc.unref();
    break;

  case 'stop':
    stopServer();
    log('stopped');
    break;

  case 'api':
    await withServer(async (base) => log(JSON.stringify(await checkApi(base), null, 2).slice(0, 2000)));
    break;

  case 'links':
    await withServer(async (base) => {
      const bad = await checkLinks(base);
      if (bad.length) {
        console.error('BROKEN LINKS:\n' + bad.join('\n'));
        process.exitCode = 1;
      } else log('  all internal links OK');
    });
    break;

  case 'shot': {
    const route = args[0] ?? '/';
    const out = args[1] ?? path.join(SHOTS, (route.replace(/\W+/g, '_') || 'home') + '.png');
    await withServer(async (base) => {
      const chrome = await Chrome.launch();
      try {
        await chrome.goto(base + route);
        log('wrote ' + (await chrome.screenshot(out)));
      } finally {
        chrome.close();
      }
    });
    break;
  }

  case 'audit': {
    const route = args[0] ?? '/';
    await withServer(async (base) => {
      const chrome = await Chrome.launch();
      try {
        for (const width of [1440, 900, 500, 375]) {
          await chrome.goto(base + route, { width, height: 900 });
          const r = await chrome.eval(OVERFLOW_JS);
          log(`  ${route} @${width}: scrollWidth=${r.scrollWidth} vw=${r.vw}`);
          for (const b of r.bad) log(`    overflows to ${b.right}: ${b.tag}.${b.cls}`);
        }
      } finally {
        chrome.close();
      }
    });
    break;
  }

  case 'mobile': {
    const width = Number(process.env.WIDTH ?? 390);
    const routes = args.length ? args : ROUTES;
    await withServer(async (base) => {
      const chrome = await Chrome.launch();
      try {
        for (const route of routes) {
          await chrome.goto(base + route, { width, height: 844 });
          const file = path.join(
            SHOTS,
            'mobile',
            (route.replace(/\W+/g, '_') || 'home') + `_${width}.png`,
          );
          await chrome.screenshot(file);
          const over = await chrome.eval(OVERFLOW_JS);
          const taps = await chrome.eval(TAP_JS);
          const notes = [];
          if (over.bad.length)
            notes.push(`OVERFLOW ${over.scrollWidth}>${over.vw}: ` + over.bad[0].cls.slice(0, 40));
          if (taps.length) notes.push(`${taps.length} tap targets <32px high`);
          log(`  ${route.padEnd(24)} ${notes.length ? notes.join(' | ') : 'ok'}`);
        }

        // The nav is a <details>; capture it open as well.
        await chrome.goto(base + '/', { width, height: 844 });
        await chrome.eval(`document.querySelector('header details > summary').click(); 1`);
        await sleep(600);
        const menu = path.join(SHOTS, 'mobile', `menu_open_${width}.png`);
        await chrome.screenshot(menu);
        log(`  menu open -> ${path.relative(ROOT, menu)}`);
      } finally {
        chrome.close();
      }
    });
    break;
  }

  case 'smoke':
  default: {
    await withServer(async (base) => {
      let failed = false;

      log('\n[1/4] calendar endpoint');
      try {
        await checkApi(base);
      } catch (e) {
        console.error('  FAIL ' + e.message);
        failed = true;
      }

      log('\n[2/4] routes');
      for (const route of ROUTES) {
        const res = await fetch(base + route);
        if (!res.ok) {
          console.error(`  FAIL ${res.status} ${route}`);
          failed = true;
        }
      }
      log(`  ${ROUTES.length} routes checked`);

      log('\n[3/4] internal links');
      const bad = await checkLinks(base);
      if (bad.length) {
        console.error('  FAIL\n    ' + bad.join('\n    '));
        failed = true;
      }

      log('\n[4/4] layout + screenshots');
      const chrome = await Chrome.launch();
      try {
        for (const route of ['/', '/events', '/officers', '/committees']) {
          await chrome.goto(base + route, { width: 1440, height: 1200 });
          const file = path.join(SHOTS, (route.replace(/\W+/g, '_') || 'home') + '.png');
          await chrome.screenshot(file);

          for (const width of [1440, 500]) {
            await chrome.goto(base + route, { width, height: 900 });
            const r = await chrome.eval(OVERFLOW_JS);
            if (r.bad.length) {
              console.error(
                `  FAIL horizontal scroll on ${route} @${width} ` +
                  `(scrollWidth ${r.scrollWidth} > ${r.vw}): ` +
                  r.bad.map((b) => `${b.tag}.${b.cls}`).join(', '),
              );
              failed = true;
            }
          }
          log(`  ${route} ok -> ${path.relative(ROOT, file)}`);
        }
      } finally {
        chrome.close();
      }

      log(failed ? '\nSMOKE FAILED' : '\nSMOKE PASSED');
      if (failed) process.exitCode = 1;
    });
  }
}
