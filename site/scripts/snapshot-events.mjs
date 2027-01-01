#!/usr/bin/env node
// Writes dist/api/events.json for the GitHub Pages build.
//
// Pages is static, so the events endpoint cannot run there. The Netlify build
// injects it as a real route instead — see astro.config.mjs — and this script
// produces the same payload as a file, refreshed by the scheduled workflow.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseCalendar } from '../src/lib/events.ts';

const OUT = path.join(import.meta.dirname, '..', 'dist', 'api', 'events.json');
const feed = process.env.CALENDAR_ICS_URL;

function write(payload) {
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(payload));
}

if (!feed) {
  // An empty calendar beats failing the deploy of twenty other pages. The
  // workflow checks the event count separately and fails loudly there.
  console.warn('[events] CALENDAR_ICS_URL is not set — writing an empty calendar.');
  write({ events: [], fetchedAt: new Date().toISOString(), stale: true });
  process.exit(0);
}

try {
  const res = await fetch(feed.replace(/^webcal:/, 'https:'), {
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`feed returned ${res.status}`);
  const events = parseCalendar(await res.text());
  write({ events, fetchedAt: new Date().toISOString() });
  console.log(`[events] wrote dist/api/events.json (${events.length} events)`);
} catch (error) {
  console.warn(`[events] could not read the feed (${error.message}) — empty calendar.`);
  write({ events: [], fetchedAt: new Date().toISOString(), stale: true });
}
