// Server-only: checks at build time whether the catalogue PDF has been added to /public.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { siteConfig } from '@/config/siteConfig';

export const brochureAvailable = existsSync(join(process.cwd(), 'public', siteConfig.brochurePdfUrl));
export const brochureHref = brochureAvailable ? siteConfig.brochurePdfUrl : '/contact?subject=catalogue';
export const brochureLabel = brochureAvailable ? 'Download Brochure' : 'Request Catalogue';
