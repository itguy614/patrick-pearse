// @ts-check
import { defineConfig, envField } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import netlify from '@astrojs/netlify';

// Two deploy targets:
//   DEPLOY_TARGET=pages  → GitHub Pages staging from `develop`, served from a
//                          subpath of wolfienet.com. Fully static, so the events
//                          endpoint is prerendered to a JSON file at build time
//                          and refreshed by a scheduled workflow.
//   default              → Netlify production from `master` at patrickpearse.com,
//                          where /api/events.json runs on demand against iCloud.
const isPages = process.env.DEPLOY_TARGET === 'pages';
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: isPages ? 'https://wolfienet.com' : 'https://patrickpearse.com',
  base: isPages ? '/patrick-pearse' : '/',

  vite: {
    plugins: [tailwindcss()],
    // Statically replaced so `export const prerender` below is a literal.
    define: { 'import.meta.env.IS_PAGES': JSON.stringify(isPages) },
  },

  // The Netlify adapter boots a Deno-based edge-functions server in dev that
  // crashes against the locally installed Deno; it is only needed to build.
  // Pages is static, so it must not be applied there at all.
  ...(isDev || isPages ? {} : { adapter: netlify() }),

  env: {
    schema: {
      // Read by the on-demand endpoint (Netlify) and by the snapshot script (Pages).
      CALENDAR_ICS_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: isPages,
      }),
    },
  },
});
