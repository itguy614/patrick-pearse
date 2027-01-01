import type { APIRoute } from 'astro';
import { CALENDAR_ICS_URL } from 'astro:env/server';
import { parseCalendar } from '../lib/events';

// Injected as a route only for the Netlify build, which has a server to run it.
// `prerender` has to be a literal: Astro decides prerendering by reading this
// expression statically, before Vite substitutes anything, so a computed value
// silently falls back to prerendering and the endpoint becomes a stale file.
export const prerender = false;

export const GET: APIRoute = async () => {
  const headers = { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' };

  if (!CALENDAR_ICS_URL) {
    return Response.json({ error: 'Calendar feed is not configured.' }, { status: 500 });
  }

  try {
    const response = await fetch(CALENDAR_ICS_URL.replace(/^webcal:/, 'https:'), {
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const events = parseCalendar(await response.text());
    return Response.json({ events, fetchedAt: new Date().toISOString() }, { headers });
  } catch {
    return Response.json({ error: 'Calendar feed is unavailable.' }, { status: 502 });
  }
};
