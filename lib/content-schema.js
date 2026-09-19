// Schema + defaults for every editable website section.
// The admin UI renders forms from this, the public site reads the merged result.

export const CONTENT_SECTIONS = [
  {
    key: 'home',
    label: 'Homepage / Hero',
    icon: 'Home',
    fields: [
      { name: 'heroKicker', label: 'Hero kicker', type: 'text', default: 'A multinational conglomerate · Est. 1978' },
      { name: 'heroHeadline', label: 'Hero headline', type: 'text', default: 'Building a world that' },
      { name: 'heroHighlight', label: 'Highlighted last word', type: 'text', default: 'lasts.' },
      {
        name: 'heroSubtext',
        label: 'Hero paragraph',
        type: 'textarea',
        default:
          'Eight industries, thirty-four countries, one enduring standard. From critical minerals and clean power to landmark infrastructure and intelligent technology — we build the institutions that carry economies forward.',
      },
      { name: 'ctaPrimary', label: 'Primary button', type: 'text', default: 'Explore Portfolio' },
      { name: 'ctaSecondary', label: 'Secondary button', type: 'text', default: 'Our Story' },
    ],
  },
  {
    key: 'about',
    label: 'About Us',
    icon: 'Landmark',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text', default: 'Our heritage' },
      { name: 'title', label: 'Title', type: 'text', default: 'Forty-seven years of' },
      { name: 'highlight', label: 'Italic highlight', type: 'text', default: 'quiet, deliberate' },
      { name: 'titleEnd', label: 'Title ending', type: 'text', default: 'excellence.' },
      {
        name: 'lead',
        label: 'Lead paragraph',
        type: 'textarea',
        default:
          'Founded as a single mining concession in 1978, The World Group is today a multinational conglomerate of ten industry-leading companies. Our growth has never been accidental — it is the compounding result of patient capital, uncompromising governance and an obsession with building things that endure.',
      },
      { name: 'point1Title', label: 'Highlight 1 — title', type: 'text', default: 'Governance first' },
      {
        name: 'point1Text',
        label: 'Highlight 1 — text',
        type: 'text',
        default: 'Independent-majority board, unified global code of conduct.',
      },
      { name: 'point2Title', label: 'Highlight 2 — title', type: 'text', default: 'Patient capital' },
      {
        name: 'point2Text',
        label: 'Highlight 2 — text',
        type: 'text',
        default: 'Average holding period of our platforms exceeds 18 years.',
      },
      { name: 'hqLabel', label: 'Image label', type: 'text', default: 'Global Headquarters' },
      { name: 'hqName', label: 'Image caption', type: 'text', default: 'Sovereign Court, London' },
      { name: 'image', label: 'Section image', type: 'image', default: '/images/section-about-headquarters.webp' },
    ],
  },
  {
    key: 'chairman',
    label: "Chairman's Message",
    icon: 'Quote',
    fields: [
      { name: 'name', label: 'Name', type: 'text', default: 'Arthur J. Whitmore' },
      { name: 'title', label: 'Title', type: 'text', default: 'Chairman & Managing Director' },
      { name: 'tenure', label: 'Tenure line', type: 'text', default: 'Chairman since 2004' },
      { name: 'yearsBadge', label: 'Badge number', type: 'text', default: '21' },
      { name: 'badgeLabel', label: 'Badge label', type: 'text', default: 'Years as chairman' },
      {
        name: 'quote',
        label: 'Pull quote',
        type: 'textarea',
        default:
          'We do not measure ourselves in quarters. We measure ourselves in generations — in the institutions we leave standing, the talent we raise, and the trust we never spend.',
      },
      {
        name: 'body',
        label: 'Message paragraphs',
        type: 'list',
        default: [
          'When my grandfather signed the first contract of this house in 1978, our entire balance sheet fit on a single page. Today The World Group operates across ten industries, yet the arithmetic of our success has not changed: earn trust, invest patiently, and build things that outlive the people who built them.',
          'The decade ahead will be defined by the energy transition, by intelligent infrastructure, and by capital that carries a conscience. We intend to lead in all three — with the same discipline, and the same restlessness, that has carried us for forty-seven years.',
        ],
      },
      { name: 'signature', label: 'Signature text', type: 'text', default: 'A. J. Whitmore' },
      { name: 'image', label: 'Portrait', type: 'image', default: '/images/chairman.webp' },
    ],
  },
  {
    key: 'md',
    label: "Managing Director's Message",
    icon: 'UserRound',
    fields: [
      { name: 'name', label: 'Name', type: 'text', default: 'Managing Director — name to be updated' },
      { name: 'title', label: 'Designation', type: 'text', default: 'Managing Director' },
      { name: 'tenure', label: 'Tenure line', type: 'text', default: 'Managing Director since 2018' },
      {
        name: 'tagline',
        label: 'Short tagline',
        type: 'text',
        default: 'Placeholder tagline — share your line and we will update it.',
      },
      {
        name: 'quote',
        label: 'Pull quote',
        type: 'textarea',
        default:
          'Our responsibility is simple: build businesses that are trusted by the people they serve, and worth inheriting by the generation that follows.',
      },
      {
        name: 'body',
        label: 'Message paragraphs',
        type: 'list',
        default: [
          'PLACEHOLDER TEXT — this message will be replaced with the Managing Director’s own words. Please share the final copy and photograph and it will appear here.',
          'Every company in the group is held to one standard of governance, safety and service — and I review that standard with each leadership team, every quarter.',
        ],
      },
      { name: 'signature', label: 'Signature text', type: 'text', default: '' },
      { name: 'image', label: 'Portrait', type: 'image', default: '/images/leader-3.webp' },
    ],
  },
  {
    key: 'vision',
    label: 'Vision',
    icon: 'Eye',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Our Vision' },
      {
        name: 'text',
        label: 'Vision statement',
        type: 'textarea',
        default:
          'To be the most trusted builder of essential industries — a group whose capital, character and craft outlive every generation that leads it.',
      },
    ],
  },
  {
    key: 'mission',
    label: 'Mission',
    icon: 'Target',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Our Mission' },
      {
        name: 'text',
        label: 'Mission statement',
        type: 'textarea',
        default:
          'To deliver infrastructure, energy, hospitality and technology of enduring quality; to grow responsibly in every market we enter; and to leave each community measurably better than we found it.',
      },
    ],
  },
  {
    key: 'values',
    label: 'Values',
    icon: 'Gem',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Our Values' },
      {
        name: 'items',
        label: 'Values (one per line)',
        type: 'list',
        default: [
          'Integrity above advantage',
          'Excellence as a habit, not an event',
          'Stewardship of people and planet',
          'Courage to invest for the long term',
          'Respect in every relationship',
        ],
      },
    ],
  },
  {
    key: 'history',
    label: 'History',
    icon: 'History',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Our History' },
      {
        name: 'milestones',
        label: 'Milestones (Year — text, one per line)',
        type: 'list',
        default: [
          '1978 — Founded with a single mining concession',
          '1984 — First infrastructure contract; World Infrastructure established',
          '1991 — Entry into luxury hospitality',
          '2002 — Advisory and capital markets platform launched',
          '2009 — First gigawatt of renewable capacity commissioned',
          '2014 — World Digital founded; hyperscale data centres',
          '2025 — $46B group revenue across 34 countries',
        ],
      },
    ],
  },
  {
    key: 'contact',
    label: 'Contact Page',
    icon: 'Mail',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Let’s begin a' },
      { name: 'highlight', label: 'Italic highlight', type: 'text', default: 'conversation.' },
      {
        name: 'lead',
        label: 'Lead paragraph',
        type: 'textarea',
        default:
          'Whether you represent capital, government, or a company seeking a partner for the long term — our group office will route your enquiry to the right leadership team within two business days.',
      },
    ],
  },
  {
    key: 'footer',
    label: 'Footer',
    icon: 'PanelBottom',
    fields: [
      { name: 'newsletterTitle', label: 'Newsletter title', type: 'text', default: 'The World Quarterly' },
      {
        name: 'newsletterText',
        label: 'Newsletter text',
        type: 'textarea',
        default:
          'Institutional insight on infrastructure, energy transition and emerging markets — delivered four times a year to 90,000 decision makers.',
      },
      {
        name: 'about',
        label: 'Footer about text',
        type: 'textarea',
        default:
          'A multinational conglomerate operating ten industry-leading companies. Founded 1978.',
      },
      { name: 'revenueLabel', label: 'Revenue label', type: 'text', default: 'Group revenue FY25' },
      { name: 'revenueValue', label: 'Revenue value', type: 'text', default: '$46.2B' },
    ],
  },
  {
    key: 'privacy',
    label: 'Privacy Policy',
    icon: 'ShieldCheck',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Privacy Policy' },
      { name: 'updated', label: 'Last updated', type: 'text', default: 'June 2025' },
      {
        name: 'body',
        label: 'Sections (one paragraph per line)',
        type: 'list',
        default: [
          'We collect only the personal data you choose to share with us through our enquiry, careers and newsletter forms.',
          'Your data is used solely to respond to your enquiry, assess your application, or send the publications you requested.',
          'We never sell personal data. Data is retained for as long as necessary and then securely deleted.',
          'You may request access to, correction of, or deletion of your data at any time by writing to info@theworld.co.in.',
        ],
      },
    ],
  },
  {
    key: 'terms',
    label: 'Terms & Conditions',
    icon: 'Scale',
    fields: [
      { name: 'title', label: 'Title', type: 'text', default: 'Terms & Conditions' },
      { name: 'updated', label: 'Last updated', type: 'text', default: 'June 2025' },
      {
        name: 'body',
        label: 'Sections (one paragraph per line)',
        type: 'list',
        default: [
          'This website is operated by The World Group for general information purposes only.',
          'Nothing on this website constitutes an offer of securities, investment advice, or a solicitation in any jurisdiction.',
          'All trademarks, logos and content are the property of The World Group and may not be reproduced without written consent.',
          'Forward-looking statements involve risks and uncertainties; actual results may differ materially.',
        ],
      },
    ],
  },
]

export const DEFAULT_SETTINGS = {
  siteName: 'The World Group',
  tagline: 'Building a world that lasts',
  logo: '/images/logo-crown.webp',
  favicon: '/images/logo-crown.webp',
  email: 'info@theworld.co.in',
  pressEmail: 'press@theworld.co.in',
  phone: '+44 20 7946 0011',
  address: '1 Sovereign Court, Mayfair, London W1K, United Kingdom',
  mapsQuery: 'Mayfair,London,UK',
  socials: {
    linkedin: 'https://linkedin.com',
    twitter: 'https://twitter.com',
    youtube: 'https://youtube.com',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
  },
  footerText: 'A multinational conglomerate operating ten industry-leading companies.',
  copyright: 'The World Group. All rights reserved.',
  maintenanceMode: false,
  maintenanceMessage: 'Our website is undergoing scheduled maintenance. Please return shortly.',
}

export function defaultsFor(key) {
  const section = CONTENT_SECTIONS.find((s) => s.key === key)
  if (!section) return {}
  return section.fields.reduce((acc, f) => ({ ...acc, [f.name]: f.default }), {})
}

export function allDefaults() {
  return CONTENT_SECTIONS.reduce((acc, s) => ({ ...acc, [s.key]: defaultsFor(s.key) }), {})
}

export const LEADERSHIP_CATEGORIES = [
  'Chairman',
  'Managing Director',
  'CEO',
  'Directors',
  'Senior Management',
]

export const LINK_GROUPS = ['Company websites', 'Quick links', 'Social media', 'Legal']

export const ENQUIRY_STATUSES = ['new', 'contacted', 'in_progress', 'resolved']
