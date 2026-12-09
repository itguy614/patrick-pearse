import type { APIRoute } from 'astro';
import { CALENDAR_ICS_URL } from 'astro:env/server';
import { parseCalendar } from '../../lib/events';

export const prerender = false;

export const GET: APIRoute = async () => {
  const response = await fetch(CALENDAR_ICS_URL.replace(/^webcal:/, 'https:'));
  if (!response.ok) {
    return Response.json({ error: 'Calendar feed is unavailable.' }, { status: 502 });
  }

  const events = parseCalendar(await response.text());

  return Response.json(
    { events, fetchedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' } },
  );
};
