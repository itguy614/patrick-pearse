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
  },

  // The events endpoint runs per request and so needs a server. It is injected
  // only for Netlify; the Pages build writes the same JSON as a static file
  // afterwards via scripts/snapshot-events.mjs.
  integrations: isPages
    ? []
    : [
        {
          name: 'events-endpoint',
          hooks: {
            'astro:config:setup': ({ injectRoute }) =>
              injectRoute({
                pattern: '/api/events.json',
                entrypoint: './src/endpoints/events.ts',
              }),
          },
        },
      ],

  // The Netlify adapter boots a Deno-based edge-functions server in dev that
  // crashes against the locally installed Deno; it is only needed to build.
  // Pages is static, so it must not be applied there at all.
  // imageCDN off: the adapter otherwise rewrites images to /.netlify/images,
  // which resolves only on Netlify. The handbook is rendered from a static
  // server at build time and would get broken images.
  ...(isDev || isPages ? {} : { adapter: netlify({ imageCDN: false }) }),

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
