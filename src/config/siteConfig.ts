/**
 * Central company identity. Every page, header, footer, RFQ email and WhatsApp
 * link reads from here, so a rename is a one-file change.
 *
 * PLACEHOLDER: the brand name, contact details and address below are
 * stand-ins until the final brand is confirmed.
 */

export type ThemeName = 'precision' | 'industrial';

export const siteConfig = {
  /** PLACEHOLDER brand name — final name TBD. */
  brandName: 'Apex Caster Industries',
  /** Short form used in the compact header wordmark. */
  brandShort: 'APEX',
  brandSuffix: 'Caster Industries',
  tagline: 'ISO 9001:2015 Certified Manufacturer of Stainless Steel & Industrial Caster Wheels',
  description:
    'Manufacturer of AISI 304 stainless steel, die-pressed, zinc plated and powder coated caster wheels. PU, UHMW, antistatic, nylon and phenolic wheels from 50 mm to 300 mm. Bulk and OEM supply across India.',

  /** Theme used on first visit. Visitors can switch; their choice is saved in localStorage. */
  defaultTheme: 'precision' as ThemeName,

  contact: {
    phone: '+91 00000 00000', // PLACEHOLDER
    /** Digits only, with country code, no "+" — used for wa.me links. */
    whatsappNumber: '910000000000', // PLACEHOLDER
    email: 'sales@example.com', // PLACEHOLDER
    /** Where RFQ submissions from /quote and /contact are delivered. */
    rfqRecipientEmail: 'rfq@example.com', // PLACEHOLDER
    address: 'Plot No. 00, Industrial Area, Phase 0, City, State 000000, India', // PLACEHOLDER
    factoryLocation: 'Industrial Area, City, State', // PLACEHOLDER
    gstinPlaceholder: '00AAAAA0000A0Z0', // PLACEHOLDER
    businessHours: 'Mon–Sat, 9:30 am – 6:30 pm IST',
  },

  certifications: ['ISO 9001:2015 Certified', 'Make in India', 'AISI 304 Food & Pharma Grade'],

  /**
   * Put the catalogue PDF at public/brochure/product-catalog.pdf.
   * Until the file exists, "Download Brochure" buttons become "Request Catalogue"
   * links to /contact, so the site never links to a missing file.
   */
  brochurePdfUrl: '/brochure/product-catalog.pdf',

  /** Bracket configurations every series is manufactured in. */
  bracketVariants: ['Swivel', 'Swivel with Total Lock', 'Fixed'] as const,
} as const;

export type BracketVariant = (typeof siteConfig.bracketVariants)[number];

export const whatsappLink = (text: string) =>
  `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const telLink = () => `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, '')}`;
