// @ts-check
import { defineConfig, envField } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import netlify from '@astrojs/netlify';

// https://astro.build/config
export default defineConfig({
  site: 'https://patrickpearse.com',

  vite: {
    plugins: [tailwindcss()],
  },

  // The Netlify adapter boots a Deno-based edge-functions server in dev that
  // crashes against the locally installed Deno; the adapter is only needed to build.
  ...(process.argv.includes('dev') ? {} : { adapter: netlify() }),

  env: {
    schema: {
      CALENDAR_ICS_URL: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
