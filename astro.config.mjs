// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// Pages are prerendered (static). Only /api/rfq opts into on-demand rendering,
// which is why a server adapter is configured. Swap @astrojs/node for
// @astrojs/vercel / @astrojs/netlify / @astrojs/cloudflare to match your host.
export default defineConfig({
  site: 'https://www.example.com', // TODO: set the production domain
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
