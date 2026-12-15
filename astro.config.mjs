// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Fully static site. The only server code is the RFQ endpoint, which lives in
// netlify/functions/rfq.mts and is deployed by Netlify as a function at /api/rfq.
export default defineConfig({
  site: 'https://www.example.com', // TODO: set the production domain
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
