// Central content model for The World Group corporate site.
// Also used as the seed payload for MongoDB and as a client-side fallback.

export const HERO_SLIDES = [
  {
    id: 'infrastructure',
    kicker: 'Infrastructure',
    company: 'World Infrastructure Ltd.',
    line: 'Building the arteries of tomorrow',
    image:
      '/images/hero-1-city-dusk.webp',
  },
  {
    id: 'resources',
    kicker: 'Mining & Resources',
    company: 'World Minerals & Resources',
    line: 'Responsible resources for a growing world',
    image:
      '/images/hero-2-skyline-night.webp',
  },
  {
    id: 'energy',
    kicker: 'Renewable Energy',
    company: 'World Renewables',
    line: 'Powering nations with clean energy',
    image:
      '/images/hero-3-tower.webp',
  },
  {
    id: 'capital',
    kicker: 'Advisory & Capital',
    company: 'World Advisory Partners',
    line: 'Capital with conviction, advice with integrity',
    image:
      '/images/hero-4-glass-architecture.webp',
  },
]

export const IMAGES = {
  presence:
    '/images/section-presence-city.webp',
  careers:
    '/images/section-careers-band.webp',
  heritage:
    '/images/section-about-headquarters.webp',
  cta:
    '/images/section-cta-glass.webp',
  chairman:
    '/images/chairman.webp',
  viceChair:
    '/images/vice-chairman.webp',
}

export const COMPANIES = [
  {
    id: 'wm-resources',
    name: 'World Minerals & Resources',
    sector: 'Mining',
    icon: 'Mountain',
    tagline: 'Extracting value, responsibly.',
    description:
      'One of the largest diversified mining platforms across three continents, producing critical minerals for the energy transition.',
    metric: '14 active mines',
    founded: 1978,
    image:
      '/images/company-mining.webp',
  },
  {
    id: 'w-infra',
    name: 'World Infrastructure',
    sector: 'Infrastructure',
    icon: 'Building2',
    tagline: 'Engineering nations forward.',
    description:
      'Delivering airports, metros, ports and expressways with an order book spanning 19 countries and four decades of execution.',
    metric: '$28B order book',
    founded: 1984,
    image:
      '/images/company-infrastructure.webp',
  },
  {
    id: 'w-hotels',
    name: 'World Hotels & Resorts',
    sector: 'Hospitality',
    icon: 'Hotel',
    tagline: 'The art of gracious living.',
    description:
      'A collection of 62 landmark hotels, palaces and private resorts defining luxury hospitality across Asia, Europe and the Gulf.',
    metric: '62 properties',
    founded: 1991,
    image:
      '/images/company-hospitality.webp',
  },
  {
    id: 'w-advisory',
    name: 'World Advisory Partners',
    sector: 'Consultancy',
    icon: 'Briefcase',
    tagline: 'Strategy that compounds.',
    description:
      'Management consulting and transaction advisory for sovereigns, family offices and the Fortune 500 across 30 markets.',
    metric: '900+ mandates',
    founded: 2002,
    image:
      '/images/company-consultancy.webp',
  },
  {
    id: 'w-renewables',
    name: 'World Renewables',
    sector: 'Renewable Energy',
    icon: 'Wind',
    tagline: 'Clean power at nation scale.',
    description:
      'Wind, solar and green hydrogen platform with 9.4 GW operational capacity and a 21 GW development pipeline.',
    metric: '9.4 GW live',
    founded: 2009,
    image:
      '/images/company-renewables.webp',
  },
  {
    id: 'w-realty',
    name: 'World Realty',
    sector: 'Real Estate',
    icon: 'Home',
    tagline: 'Landmarks, not buildings.',
    description:
      'Grade-A commercial districts, luxury residences and integrated townships totalling 74 million sq. ft. developed.',
    metric: '74M sq. ft.',
    founded: 1996,
    image:
      '/images/company-real-estate.webp',
  },
  {
    id: 'w-digital',
    name: 'World Digital',
    sector: 'Technology',
    icon: 'Cpu',
    tagline: 'Intelligence as infrastructure.',
    description:
      'Hyperscale data centres, AI platforms and enterprise cloud services supporting 400+ global enterprises.',
    metric: '11 data centres',
    founded: 2014,
    image:
      '/images/company-technology.webp',
  },
  {
    id: 'w-health',
    name: 'World Health',
    sector: 'Healthcare',
    icon: 'HeartPulse',
    tagline: 'Care without compromise.',
    description:
      'Quaternary care hospitals, diagnostics and life-sciences research serving 6 million patients every year.',
    metric: '38 hospitals',
    founded: 2005,
    image:
      '/images/company-healthcare.webp',
  },
]

export const STATS = [
  { id: 'years', value: 47, suffix: '+', label: 'Years of excellence', caption: 'Since 1978' },
  { id: 'countries', value: 34, suffix: '', label: 'Countries served', caption: 'Six continents' },
  { id: 'people', value: 128000, suffix: '+', label: 'Employees worldwide', caption: '112 nationalities' },
  { id: 'projects', value: 640, suffix: '+', label: 'Global projects', caption: 'Delivered to date' },
]

export const HERO_STATS = [
  { value: '$46B', label: 'Group revenue' },
  { value: '34', label: 'Countries' },
  { value: '8', label: 'Business verticals' },
]

export const OFFICES = [
  { id: 'london', city: 'London', country: 'United Kingdom', role: 'Global Headquarters', lat: 51.5, lon: -0.12, people: '2,400', address: '1 Sovereign Court, Mayfair, London W1K' },
  { id: 'new-york', city: 'New York', country: 'United States', role: 'Americas Hub', lat: 40.7, lon: -74.0, people: '1,850', address: '480 Park Avenue, Manhattan, NY 10022' },
  { id: 'dubai', city: 'Dubai', country: 'UAE', role: 'MEA Hub', lat: 25.2, lon: 55.27, people: '1,120', address: 'Level 42, Index Tower, DIFC, Dubai' },
  { id: 'mumbai', city: 'Mumbai', country: 'India', role: 'South Asia Hub', lat: 19.07, lon: 72.87, people: '9,600', address: 'World House, Nariman Point, Mumbai 400021' },
  { id: 'singapore', city: 'Singapore', country: 'Singapore', role: 'APAC Hub', lat: 1.35, lon: 103.8, people: '980', address: '8 Marina Boulevard, Singapore 018981' },
  { id: 'sydney', city: 'Sydney', country: 'Australia', role: 'Oceania Office', lat: -33.86, lon: 151.2, people: '540', address: '1 Macquarie Place, Sydney NSW 2000' },
  { id: 'sao-paulo', city: 'São Paulo', country: 'Brazil', role: 'LatAm Office', lat: -23.55, lon: -46.63, people: '760', address: 'Av. Faria Lima 3900, São Paulo' },
  { id: 'nairobi', city: 'Nairobi', country: 'Kenya', role: 'East Africa Office', lat: -1.29, lon: 36.82, people: '420', address: 'The Watermark, Karen Road, Nairobi' },
  { id: 'zurich', city: 'Zurich', country: 'Switzerland', role: 'Capital & Treasury', lat: 47.37, lon: 8.54, people: '310', address: 'Bahnhofstrasse 21, 8001 Zürich' },
  { id: 'tokyo', city: 'Tokyo', country: 'Japan', role: 'Technology Centre', lat: 35.68, lon: 139.69, people: '650', address: 'Marunouchi Trust Tower, Chiyoda, Tokyo' },
]

export const REGION_STATS = [
  { region: 'Asia Pacific', countries: 12, people: '68,400', revenue: '41%' },
  { region: 'Europe', countries: 9, people: '26,100', revenue: '24%' },
  { region: 'Americas', countries: 6, people: '18,700', revenue: '19%' },
  { region: 'Middle East & Africa', countries: 7, people: '14,800', revenue: '16%' },
]

export const SUSTAINABILITY = [
  {
    id: 'net-zero',
    icon: 'Leaf',
    title: 'Net Zero by 2040',
    body: 'Scope 1 and 2 emissions reduced 46% against our 2015 baseline, with a validated science-based pathway.',
    progress: 46,
    metric: '-46% emissions',
  },
  {
    id: 'clean-energy',
    icon: 'SunMedium',
    title: 'Clean Energy Portfolio',
    body: '9.4 GW of operating renewable capacity powering 11 million homes and 78% of our own operations.',
    progress: 78,
    metric: '78% renewable',
  },
  {
    id: 'water',
    icon: 'Droplets',
    title: 'Water Positive',
    body: '32 watershed programmes have returned 4.1x the freshwater our operations consume each year.',
    progress: 84,
    metric: '4.1x replenished',
  },
  {
    id: 'circular',
    icon: 'Recycle',
    title: 'Circular Operations',
    body: 'Zero waste to landfill certification at 71 of our 96 industrial sites, with 92% material recovery.',
    progress: 71,
    metric: '92% recovery',
  },
]

export const SDGS = ['SDG 6', 'SDG 7', 'SDG 8', 'SDG 9', 'SDG 11', 'SDG 12', 'SDG 13', 'SDG 17']

export const NEWS = [
  {
    id: 'n1',
    category: 'Press Release',
    title: 'The World Group commits $6 billion to green hydrogen across three continents',
    excerpt:
      'The investment will establish four gigafactories and a dedicated electrolyser supply chain, creating an estimated 22,000 jobs by 2030.',
    date: '2025-06-04',
    readTime: '4 min read',
    image:
      '/images/news-1-green-hydrogen.webp',
    featured: true,
  },
  {
    id: 'n2',
    category: 'Announcement',
    title: 'World Hotels & Resorts to open flagship palace hotel in Kyoto',
    excerpt: 'A 148-key property restoring a 19th century estate, opening winter 2026.',
    date: '2025-05-27',
    readTime: '3 min read',
    image:
      '/images/news-2-kyoto-hotel.webp',
  },
  {
    id: 'n3',
    category: 'Results',
    title: 'FY25 results: group revenue crosses $46 billion, EBITDA up 18%',
    excerpt: 'Broad-based growth led by infrastructure, renewables and digital platforms.',
    date: '2025-05-12',
    readTime: '6 min read',
    image:
      '/images/section-about-headquarters.webp',
  },
  {
    id: 'n4',
    category: 'Featured',
    title: 'Inside World Digital: the hyperscale campus powering sovereign AI',
    excerpt: 'How a 320 MW campus was delivered in 19 months on 100% renewable power.',
    date: '2025-04-30',
    readTime: '8 min read',
    image:
      '/images/company-technology.webp',
  },
]

export const POSITIONS = [
  { id: 'p1', title: 'Vice President — Renewable Project Finance', company: 'World Renewables', location: 'London, UK', type: 'Full-time', level: 'Leadership' },
  { id: 'p2', title: 'Head of ESG Assurance', company: 'Group Office', location: 'Zurich, CH', type: 'Full-time', level: 'Leadership' },
  { id: 'p3', title: 'Principal Data Center Engineer', company: 'World Digital', location: 'Singapore', type: 'Full-time', level: 'Senior' },
  { id: 'p4', title: 'General Manager — Palace Hotels', company: 'World Hotels & Resorts', location: 'Kyoto, JP', type: 'Full-time', level: 'Leadership' },
  { id: 'p5', title: 'Mining Automation Specialist', company: 'World Minerals & Resources', location: 'Perth, AU', type: 'Full-time', level: 'Mid' },
  { id: 'p6', title: 'Strategy Associate — M&A', company: 'World Advisory Partners', location: 'New York, US', type: 'Full-time', level: 'Associate' },
]

export const EMPLOYEE_STORIES = [
  {
    id: 's1',
    name: 'Amara Okonjo',
    role: 'Director, Grid Integration — World Renewables',
    tenure: '9 years',
    quote:
      'I joined to build one solar park. Nine years later my team has connected 4.2 GW to national grids across five countries.',
  },
  {
    id: 's2',
    name: 'Rahul Mehta',
    role: 'Chief Engineer, Metro Systems — World Infrastructure',
    tenure: '14 years',
    quote:
      'Very few places let an engineer take a project from a blank map to two million daily passengers. Here, that is the expectation.',
  },
  {
    id: 's3',
    name: 'Sofia Bergström',
    role: 'Head of Guest Experience — World Hotels & Resorts',
    tenure: '6 years',
    quote:
      'Luxury is discipline. The Group invests in craft the way other companies invest in machinery — and it shows in every detail.',
  },
]

export const BENEFITS = [
  { icon: 'GraduationCap', title: 'World Academy', body: '120 hours of sponsored learning and global mobility for every employee, every year.' },
  { icon: 'Heart', title: 'Family First', body: '26 weeks parental leave, global healthcare and lifelong alumni care.' },
  { icon: 'TrendingUp', title: 'Ownership', body: 'Long-term incentive and share ownership plans across 41,000 colleagues.' },
  { icon: 'ShieldCheck', title: 'Safety Always', body: 'Zero-harm culture with the lowest LTIFR in our industry peer group.' },
]

export const NAV = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Companies', href: '#companies', mega: true },
  { label: 'Sustainability', href: '#sustainability' },
  { label: 'Leadership', href: '#leadership' },
  { label: 'Careers', href: '#careers' },
  { label: 'Contact', href: '#contact' },
]

export const SITE = {
  name: 'The World Group',
  established: 1978,
  chairman: {
    name: 'Arthur J. Whitmore',
    title: 'Chairman & Managing Director',
    tenure: 'Chairman since 2004',
    quote:
      'We do not measure ourselves in quarters. We measure ourselves in generations — in the institutions we leave standing, the talent we raise, and the trust we never spend.',
    body: [
      'When my grandfather signed the first contract of this house in 1978, our entire balance sheet fit on a single page. Today The World Group operates in 34 countries across eight industries, yet the arithmetic of our success has not changed: earn trust, invest patiently, and build things that outlive the people who built them.',
      'The decade ahead will be defined by the energy transition, by intelligent infrastructure, and by capital that carries a conscience. We intend to lead in all three — with the same discipline, and the same restlessness, that has carried us for forty-seven years.',
    ],
  },
  contact: {
    email: 'info@theworld.co.in',
    press: 'press@theworld.co.in',
    phone: '+44 20 7946 0011',
    hq: '1 Sovereign Court, Mayfair, London W1K, United Kingdom',
  },
}
