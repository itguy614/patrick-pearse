import type { APIRoute } from 'astro';
import { CALENDAR_ICS_URL } from 'astro:env/server';
import { parseCalendar } from '../../lib/events';

// Netlify renders this per request. GitHub Pages has no server, so there it is
// prerendered to a static file at build time and refreshed by a scheduled run.
export const prerender = import.meta.env.IS_PAGES;

export const GET: APIRoute = async () => {
  const headers = { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' };

  // A missing or unreachable feed degrades to an empty calendar rather than
  // taking down the other nineteen pages, which matters most at build time.
  if (!CALENDAR_ICS_URL) {
    return Response.json({ events: [], fetchedAt: new Date().toISOString(), stale: true });
  }

  try {
    const response = await fetch(CALENDAR_ICS_URL.replace(/^webcal:/, 'https:'), {
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const events = parseCalendar(await response.text());
    return Response.json({ events, fetchedAt: new Date().toISOString() }, { headers });
  } catch {
    if (import.meta.env.IS_PAGES) {
      return Response.json({ events: [], fetchedAt: new Date().toISOString(), stale: true });
    }
    return Response.json({ error: 'Calendar feed is unavailable.' }, { status: 502 });
  }
};
