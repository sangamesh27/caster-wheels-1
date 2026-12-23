/**
 * Central company identity. Every page, header, footer, RFQ email and WhatsApp
 * link reads from here, so a rename is a one-file change.
 *
 * PLACEHOLDER: the brand name, contact details, address and social links below
 * are stand-ins until the final brand is confirmed.
 */
export const siteConfig = {
  brandName: 'Apex Caster Industries', // PLACEHOLDER
  /** Two-part wordmark used in the header and footer logo. */
  brandShort: 'APEX', // PLACEHOLDER
  brandSuffix: 'Caster Industries', // PLACEHOLDER
  isoLabel: 'An ISO 9001:2015 Certified Company',
  tagline: 'ISO 9001:2015 Certified Manufacturer of Stainless Steel & Industrial Caster Wheels',
  description:
    'Manufacturer of AISI 304 stainless steel fabricated, die pressed, zinc plated and powder coated caster wheels. PU, UHMW, antistatic, nylon and phenolic wheels from 50 mm to 300 mm.',
  /** Short company summary shown in the footer. */
  footerSummary:
    'ISO 9001:2015 certified manufacturer of Stainless Steel Fabricated, Stainless Steel Die Pressed and Mild Steel Casters.',

  contact: {
    /** Two sales numbers, shown in the header, footer and contact page. */
    phones: ['+91 00000 00000', '+91 00000 00001'], // PLACEHOLDER
    /** Digits only, with country code, no "+" — used for wa.me links. */
    whatsappNumber: '910000000000', // PLACEHOLDER
    email: 'sales@example.com', // PLACEHOLDER
    /** Where quote, inquiry and catalogue submissions are delivered. */
    rfqRecipientEmail: 'rfq@example.com', // PLACEHOLDER
    addressLines: ['Plot No. 00, Industrial Area, Phase 0,', 'City, State 000000, India'], // PLACEHOLDER
    businessHours: 'Mon–Sat, 9:30 am – 6:30 pm IST',
  },

  /** PLACEHOLDER profile links. Leave a value empty ('') to hide that icon. */
  social: {
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
    linkedin: 'https://www.linkedin.com/',
    youtube: 'https://www.youtube.com/',
  },

  /**
   * Put the catalogue PDF at public/brochure/product-catalog.pdf.
   * Until the file exists, the catalogue popup takes the request and says the PDF
   * will be sent, so the site never links to a missing file.
   */
  brochurePdfUrl: '/brochure/product-catalog.pdf',

  /** Bracket configurations every series is manufactured in. */
  bracketVariants: ['Swivel', 'Swivel with Total Lock', 'Fixed'] as const,
};

export type BracketVariant = (typeof siteConfig.bracketVariants)[number];

export const whatsappLink = (text: string) =>
  `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
export const fullAddress = siteConfig.contact.addressLines.join(' ');
