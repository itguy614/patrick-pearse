---
name: run-patrick-pearse
description: Build, run, screenshot and smoke-test the patrickpearse.com Astro site (Ancient Order of Hibernians, Patrick Pearse Division). Use when asked to run, start, serve, build, test, screenshot, or check the site, the dev server, the events calendar, or any of its pages.
---

# Run patrickpearse.com

Astro 7 + Tailwind 4 static site in `site/`. Every page prerenders except
`/api/events.json`, which runs on demand and proxies the division's published
iCloud calendar.

Drive it with the committed driver, which speaks the Chrome DevTools Protocol
directly (no npm deps): it starts or reuses the dev server, checks routes and
internal links, verifies the live calendar feed, measures layout at several
widths, screenshots pages, and stops the server.

All paths below are relative to the repo root.

## Prerequisites

- Node (this ran on v25.2.1; `site/package.json` requires `>=22.23.4`).
- Google Chrome or Chromium, for screenshots and layout checks. The driver
  finds it at the usual macOS and Linux paths; override with `CHROME=/path/to/chrome`.

## Setup

```bash
cd site && npm install
```

The calendar needs a secret. `site/.env` is gitignored, so a fresh clone has
none — copy the example and fill in the published iCloud feed URL:

```bash
cp site/.env.example site/.env   # then set CALENDAR_ICS_URL
```

Without it the site still builds and every page renders; only the calendar
fails. See Gotchas — this one bites silently.

## Run (agent path)

```bash
node .claude/skills/run-patrick-pearse/driver.mjs smoke
```

Starts the dev server, runs all four checks, writes screenshots to
`.screenshots/`, stops the server, exits non-zero on failure. Takes ~1 minute.
Verified output:

```
dev server: http://localhost:4322

[1/4] calendar endpoint
  calendar: 38 events in window, earliest "AOH: General Meeting" (2026-11-12T23:30:00.000Z)

[2/4] routes
  19 routes checked

[3/4] internal links
  links: checked 19 internal targets

[4/4] layout + screenshots
  / ok -> .screenshots/_.png
  ...
SMOKE PASSED
```

Other commands:

```bash
node .claude/skills/run-patrick-pearse/driver.mjs serve          # start, print URL, leave running
node .claude/skills/run-patrick-pearse/driver.mjs stop           # stop the daemonised server
node .claude/skills/run-patrick-pearse/driver.mjs api            # dump the parsed calendar JSON
node .claude/skills/run-patrick-pearse/driver.mjs links          # crawl internal links for non-200s
node .claude/skills/run-patrick-pearse/driver.mjs shot /songs /tmp/songs.png
node .claude/skills/run-patrick-pearse/driver.mjs audit /events  # horizontal overflow at 1440/900/500/375
```

`audit` prints `scrollWidth` vs viewport per width and names any element that
widens the document:

```
  /events @1440: scrollWidth=1440 vw=1440
  /events @375: scrollWidth=375 vw=375
```

Set `KEEP_SERVER=1` to leave the dev server up after a command, `PORT=` to ask
for a specific port, `SHOT_DIR=` to redirect screenshots.

**Use `KEEP_SERVER=1` by default here.** `astro dev` daemonises per project, so
there is only ever one server: stopping the driver's server stops the one the
developer is watching in a browser. Check `npx astro dev status` from `site/`
before assuming none is running — and note the reverse also bites, since a
server left running by the driver blocks the developer from starting their own.
Stop it when asked and do not quietly start another.

## Build and typecheck

```bash
cd site && npm run build        # Netlify production: root base, live SSR endpoint
cd site && npm run build:pages  # GitHub Pages staging: /patrick-pearse base, prerendered calendar
cd site && npx astro check      # types across .astro and .ts
```

Two deploy targets, switched by `DEPLOY_TARGET=pages`:

| | `master` → Netlify | `develop` → GitHub Pages |
|---|---|---|
| URL | patrickpearse.com | wolfienet.com/patrick-pearse/ |
| `base` | `/` | `/patrick-pearse` |
| `/api/events.json` | on demand, always live | prerendered at build, refreshed every 6h by a scheduled workflow |

`astro check` needs `@astrojs/check` and `typescript`, already in devDependencies.

Both build commands end by rendering `/handbook` to `dist/member-handbook.pdf`
via `scripts/build-handbook.mjs` and then deleting the HTML route, so the PDF
is the only copy that ships. It needs a Chrome on PATH — set `CHROME=` if it
is somewhere unusual. `npm run handbook` re-runs just that step against an
existing `dist/`.

The same PDF is also written to `site/public/`, because `astro dev` serves
from `public/` and never looks at `dist/` — without that copy the handbook
link 404s in development. It is gitignored, so on a fresh clone the link
stays broken until the first build.

## Run (human path)

```bash
cd site && npm run dev
```

Prints a JSON line with the URL and returns immediately — it daemonises. Stop
it with `cd site && npx astro dev stop`.

## Gotchas

- **`astro dev` daemonises — except when it doesn't.** In a normal interactive
  shell it prints one JSON line, exits, and leaves the server running in the
  background (`astro dev status` / `logs` / `stop` manage it). Under a stripped
  environment — `env -i`, some CI runners — it instead runs in the **foreground
  and never returns**. Code that assumes either shape breaks in the other: the
  driver originally used `spawnSync` and hung for its full timeout in clean
  shells. It now spawns the server itself and reads the URL off the output,
  which works both ways.
- **The port drifts silently.** A busy 4321 becomes 4322 with only an info-level
  log line. Never assume the port; use the URL the driver prints.
- **A missing `CALENDAR_ICS_URL` fails silently at build time.** `npm run build`
  succeeds and every page prerenders, because the endpoint module is never
  imported during prerender. The failure only appears when something requests
  `/api/events.json`, which returns 500 `EnvInvalidVariables`. A deploy without
  the Netlify env var set looks completely healthy and has a dead calendar.
- **The Netlify adapter is deliberately skipped in dev.** `astro.config.mjs`
  guards it with `process.argv.includes('dev')`. The adapter boots a Deno-based
  edge-functions server that dies against some local Deno versions
  (`unexpected argument '--allow-scripts'`), crashing the dev server with an
  unhandled rejection. Remove the guard and dev breaks; builds are unaffected.
- **`--window-size` can't go below ~500px, but CDP emulation can.** Headless
  Chrome floors the window width around 500, so `--window-size=375` silently
  renders at 500 and mobile screenshots lie. The driver uses
  `Emulation.setDeviceMetricsOverride`, which honours 375 correctly.
- **Element geometry alone is a bad overflow test.** The hero crest watermark
  is positioned past the right edge on purpose and clipped by an
  `overflow-hidden` ancestor. Only flag elements when
  `documentElement.scrollWidth` actually exceeds the viewport, which is what
  `audit` does.
- **Full-page screenshots misplace the sticky header.** `captureBeyondViewport`
  paints `position: sticky` elements where they sat when captured, so the nav
  appears floating partway down a tall screenshot. It is a capture artifact,
  not a layout bug — use a tall viewport instead if it matters.
- **Images are lazy-loaded.** Screenshot without scrolling first and the photos
  come out blank. The driver scrolls to the bottom and back before capturing.
- **Internal links must go through `url()`.** The Pages build sets
  `base: '/patrick-pearse'`, and Astro does NOT rewrite hand-written links —
  only imported assets. A raw `href="/officers"` silently 404s on staging while
  working fine locally. Use `url()` from `src/lib/url.ts` for every internal
  path, including `src="/img/..."`. Client-side scripts cannot call it; build
  the path from `import.meta.env.BASE_URL` instead, as EventsCalendar does.
- **Page data lives in `src/data`, not in the pages.** Officers, awards,
  committees, dues, traditions, songs and the Order's purposes are imported by
  both the website and the generated handbook. Editing a list inside a page
  would put the handbook and the site out of step, which is the exact failure
  the generated handbook exists to prevent.
- **Avoid Tailwind `space-y-*` here.** It produced no margin at all in this
  project; song verses ran together as one block. Use `flex flex-col gap-*`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `/api/events.json` → 500 `EnvInvalidVariables` | `CALENDAR_ICS_URL` missing. Copy `site/.env.example` to `site/.env` and set it. |
| `/api/events.json` → 502 | iCloud feed unreachable or the published URL was rotated. Check the URL in `site/.env`. |
| Driver: `Could not find dev server URL in: …` | `npm install` has not been run in `site/`, or the build is broken — run `cd site && npx astro check`. |
| Driver: `No Chrome/Chromium found` | Set `CHROME=/path/to/chrome`. |
| Dev server already running on an unexpected port | `cd site && npx astro dev stop`, or just use the URL the driver prints. |
| `Could not establish a connection to the Netlify Edge Functions local development server` | The adapter guard in `astro.config.mjs` was removed. Restore it. |
