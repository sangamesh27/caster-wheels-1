// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import netlify from '@astrojs/netlify';
import tailwindcss from '@tailwindcss/vite';

// Pages are prerendered (static). Only /api/rfq opts into on-demand rendering,
// which the Netlify adapter turns into a Netlify Function.
export default defineConfig({
  site: 'https://www.example.com', // TODO: set the production domain
  output: 'static',
  adapter: netlify(),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
