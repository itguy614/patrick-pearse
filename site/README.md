# patrickpearse.com

Refresh of the website for the Patrick H. Pearse Division, Ancient Order of Hibernians (Central Ohio).

Astro + Tailwind. Every page is prerendered to static HTML except `/api/events.json`, which runs
on demand so the events calendar stays live.

## Commands

| Command         | Action                                 |
| --------------- | -------------------------------------- |
| `npm install`   | Install dependencies                   |
| `npm run dev`   | Dev server at `localhost:4321`         |
| `npm run build` | Production build to `./dist/`          |
| `npx astro check` | Typecheck `.astro` and `.ts` files   |

## The events calendar

The calendar is the one piece carried over from the old GoDaddy site. It reads the division's
published iCloud calendar.

- `src/pages/api/events.json.ts` — serverless endpoint. Fetches the ICS feed server-side (iCloud
  does not send CORS headers, so the browser cannot fetch it directly), parses it, and returns JSON
  cached for 5 minutes.
- `src/lib/events.ts` — parses the feed with `ical.js` and expands recurring events (the monthly
  business and general meetings) into individual occurrences.
- `src/components/EventsCalendar.astro` — month grid plus upcoming list. Takes `limit` and
  `showGrid` props; the homepage uses `limit={6} showGrid={false}`.

### Configuration

`CALENDAR_ICS_URL` must be set to the published iCloud feed. Locally it lives in `.env` (gitignored);
see `.env.example`. For deploys, set it in **Netlify → Site settings → Environment variables**.

## Deploying

Built for Netlify via `@astrojs/netlify`. Swapping to Cloudflare Pages means changing the adapter in
`astro.config.mjs` — nothing else depends on Netlify.

Note: the adapter is skipped during `astro dev` because its edge-functions dev server fails against
the locally installed Deno. This does not affect builds.

## Not yet ported

- **Photo gallery** — intentionally skipped.
- **Join flow** — the nav links to `join.aoh.com`, the national AOH application, as before.
- **Images** — the old site's photos live on GoDaddy's CDN and have not been migrated. Original
  logo artwork is in `../source/Logos`.
