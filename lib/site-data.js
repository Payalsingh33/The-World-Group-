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
    slug: 'grm',
    name: 'GRM',
    sector: 'Mining',
    icon: 'Mountain',
    logo: '/images/logo-grm.webp',
    tagline: 'Raikela Iron Ore Mines — mined lawfully, worked responsibly.',
    description:
      'Iron ore mining at Raikela, Sundergarh — a 67.586 hectare lease held under the Government of Odisha and valid to 2041.',
    about:
      'M/s GRM operates the Raikela Iron Ore Mines, an iron ore lease spread over 67.586 hectares near village Raikela in the Bonai sub-division of Sundergarh district, Odisha. The Steel & Mines Department, Government of Odisha, granted the mining lease in favour of Geetarani Mohanty, and the lease deed was executed on 2 July 1991 for a term of twenty years. The lease was subsequently transferred to M/s Geetarani Mohanty, a registered partnership firm, with the permission of the Government of India followed by the Government of Odisha (Department of Steel & Mines, Proceeding No. IV (B) SM-8/92-11868 dated 17 October 1992); the transfer deed was executed on 13 January 1993.\n\nOf the total lease area, 66.671 hectares was included in the D.L.C. report of Sundargarh district in 1997, with the balance 0.915 hectares remaining non-forest land. The renewal application (RML No. 171) was filed on 20 May 2010, a full year before expiry, and the lease is now valid till 2041.',
    metric: '67.586 ha lease',
    founded: 1991,
    image: '/images/company-grm-1.webp',
    facts: [
      { label: 'Lease area', value: '67.586 hectares' },
      { label: 'Mineral', value: 'Iron ore' },
      { label: 'Lease granted', value: '2 July 1991' },
      { label: 'Lease valid till', value: '2041' },
      { label: 'Location', value: 'Raikela, Bonai, Sundergarh (Odisha)' },
    ],
    gallery: ['/images/company-grm-2.webp', '/images/company-grm-3.webp', '/images/company-grm-1.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'Station Road, Barbil, Keonjhar, Odisha 758035, India',
      phone: '+91 98745 61230',
      email: 'geetarani.mines@gmail.com',
      website: 'https://grmmines.in/',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-infra',
    slug: 'world-infrastructure',
    name: 'World Infrastructure',
    sector: 'Infrastructure',
    icon: 'Building2',
    logo: '/images/logo-infrastructure.webp',
    tagline: 'Engineering nations forward.',
    description:
      'Delivering airports, metros, ports and expressways with an order book spanning 19 countries and four decades of execution.',
    about:
      'World Infrastructure designs, finances and builds the assets that carry economies: metro systems, airports, ports, expressways and water networks. The engineering division has delivered projects in nineteen countries, and keeps an unbroken record of handing over complex civil works to schedule. Concession and operations teams stay with each asset for its full life, so performance is owned, not handed off.',
    metric: '$28B order book',
    founded: 1984,
    image: '/images/company-infrastructure.webp',
    facts: [
      { label: 'Established', value: '1984' },
      { label: 'Order book', value: '$28 billion' },
      { label: 'Countries', value: '19' },
      { label: 'Employees', value: '32,600' },
    ],
    gallery: ['/images/company-infrastructure.webp', '/images/hero-1-city-dusk.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Engineering Campus, Hinjawadi, Pune 411057, India',
      phone: '+91 20 4000 2201',
      email: 'infrastructure@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-hotels',
    slug: 'world-hotels-resorts',
    name: 'World Hotels & Resorts',
    sector: 'Hospitality',
    icon: 'Hotel',
    logo: '/images/logo-hotels-resorts.webp',
    tagline: 'The art of gracious living.',
    description:
      'A collection of 62 landmark hotels, palaces and private resorts defining luxury hospitality across Asia, Europe and the Gulf.',
    about:
      'World Hotels & Resorts operates a curated collection of landmark hotels, restored palaces and private island resorts. Each property is run by its own general manager with full ownership of guest experience, supported by group standards in service craft, culinary direction and conservation. The portfolio spans city landmarks, heritage estates and remote retreats across Asia, Europe and the Gulf.',
    metric: '62 properties',
    founded: 1991,
    image: '/images/company-hospitality.webp',
    facts: [
      { label: 'Established', value: '1991' },
      { label: 'Properties', value: '62' },
      { label: 'Keys', value: '9,800' },
      { label: 'Employees', value: '14,200' },
    ],
    gallery: ['/images/company-hospitality.webp', '/images/news-2-kyoto-hotel.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Centre, Anna Salai, Chennai 600002, India',
      phone: '+91 44 4000 3301',
      email: 'hotels@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-advisory',
    slug: 'world-advisory-partners',
    name: 'World Advisory Partners',
    sector: 'Consultancy',
    icon: 'Briefcase',
    logo: '/images/logo-advisory-partners.webp',
    tagline: 'Strategy that compounds.',
    description:
      'Management consulting and transaction advisory for sovereigns, family offices and large enterprises across 30 markets.',
    about:
      'World Advisory Partners advises sovereign entities, family offices and large enterprises on strategy, transactions and operating performance. Teams are deliberately small and senior, and every mandate is led by a partner who stays on the engagement to implementation. The practice has delivered more than nine hundred mandates across thirty markets, with an emphasis on infrastructure, energy and industrial sectors.',
    metric: '900+ mandates',
    founded: 2002,
    image: '/images/company-consultancy.webp',
    facts: [
      { label: 'Established', value: '2002' },
      { label: 'Mandates', value: '900+' },
      { label: 'Markets', value: '30' },
      { label: 'Consultants', value: '1,150' },
    ],
    gallery: ['/images/company-consultancy.webp', '/images/section-cta-glass.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Tower, Connaught Place, New Delhi 110001, India',
      phone: '+91 11 4000 4401',
      email: 'advisory@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-renewables',
    slug: 'world-renewables',
    name: 'World Renewables',
    sector: 'Renewable Energy',
    icon: 'Wind',
    logo: '/images/logo-renewables.webp',
    tagline: 'Clean power at nation scale.',
    description:
      'Wind, solar and green hydrogen platform with 9.4 GW operational capacity and a 21 GW development pipeline.',
    about:
      'World Renewables develops, builds and operates utility-scale wind, solar and green hydrogen assets. With 9.4 GW in operation and a 21 GW pipeline, the company sells power to national grids, industrial off-takers and data centre customers under long-term agreements. An in-house asset management centre monitors every turbine and inverter in the fleet around the clock.',
    metric: '9.4 GW live',
    founded: 2009,
    image: '/images/company-renewables.webp',
    facts: [
      { label: 'Established', value: '2009' },
      { label: 'Operating capacity', value: '9.4 GW' },
      { label: 'Pipeline', value: '21 GW' },
      { label: 'Employees', value: '6,400' },
    ],
    gallery: ['/images/company-renewables.webp', '/images/news-1-green-hydrogen.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Energy House, S. G. Highway, Ahmedabad 380054, India',
      phone: '+91 79 4000 5501',
      email: 'renewables@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-realty',
    slug: 'world-realty',
    name: 'World Realty',
    sector: 'Real Estate',
    icon: 'Home',
    logo: '/images/logo-realty.webp',
    tagline: 'Landmarks, not buildings.',
    description:
      'Grade-A commercial districts, luxury residences and integrated townships totalling 74 million sq. ft. developed.',
    about:
      'World Realty develops Grade-A business districts, luxury residences and integrated townships. Seventy-four million square feet have been delivered to date, with design partnerships that treat every project as a permanent addition to its city. The company retains and manages a significant share of its commercial portfolio, which keeps build quality and tenant service aligned for decades.',
    metric: '74M sq. ft.',
    founded: 1996,
    image: '/images/company-real-estate.webp',
    facts: [
      { label: 'Established', value: '1996' },
      { label: 'Delivered', value: '74M sq. ft.' },
      { label: 'Under development', value: '19M sq. ft.' },
      { label: 'Employees', value: '4,300' },
    ],
    gallery: ['/images/company-real-estate.webp', '/images/hero-4-glass-architecture.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World House, Nariman Point, Mumbai 400021, India',
      phone: '+91 22 4000 6601',
      email: 'realty@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-digital',
    slug: 'world-digital',
    name: 'World Digital',
    sector: 'Technology',
    icon: 'Cpu',
    logo: '/images/logo-digital.webp',
    tagline: 'Intelligence as infrastructure.',
    description:
      'Hyperscale data centres, AI platforms and enterprise cloud services supporting 400+ global enterprises.',
    about:
      'World Digital builds and operates hyperscale data centres and the platforms that run on them: private cloud, data engineering and applied AI for regulated industries. Eleven campuses are live, all contracted on renewable power, and the managed services division supports more than four hundred enterprise customers with engineering teams in three time zones.',
    metric: '11 data centres',
    founded: 2014,
    image: '/images/company-technology.webp',
    facts: [
      { label: 'Established', value: '2014' },
      { label: 'Data centres', value: '11' },
      { label: 'Enterprise clients', value: '400+' },
      { label: 'Engineers', value: '7,900' },
    ],
    gallery: ['/images/company-technology.webp', '/images/hero-3-tower.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Digital Campus, HITEC City, Hyderabad 500081, India',
      phone: '+91 40 4000 7701',
      email: 'digital@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-health',
    slug: 'world-health',
    name: 'World Health',
    sector: 'Healthcare',
    icon: 'HeartPulse',
    logo: '/images/logo-health.webp',
    tagline: 'Care without compromise.',
    description:
      'Quaternary care hospitals, diagnostics and life-sciences research serving 6 million patients every year.',
    about:
      'World Health runs quaternary care hospitals, a national diagnostics network and a life-sciences research arm. Six million patients are treated each year, supported by clinical governance committees that publish outcome data for every specialty. Teaching partnerships train the next generation of clinicians inside the group’s own hospitals.',
    metric: '38 hospitals',
    founded: 2005,
    image: '/images/company-healthcare.webp',
    facts: [
      { label: 'Established', value: '2005' },
      { label: 'Hospitals', value: '38' },
      { label: 'Patients a year', value: '6 million' },
      { label: 'Clinicians', value: '11,500' },
    ],
    gallery: ['/images/company-healthcare.webp', '/images/section-presence-city.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Tech Park, Outer Ring Road, Bengaluru 560103, India',
      phone: '+91 80 4000 8801',
      email: 'health@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-agri',
    slug: 'world-agri-foods',
    name: 'World Agri & Foods',
    sector: 'Agri & Foods',
    icon: 'Wheat',
    logo: '/images/logo-agri-foods.webp',
    tagline: 'From soil to shelf, with integrity.',
    description:
      'Farm-to-shelf agribusiness spanning processing, cold chain and branded foods across 12 states.',
    about:
      'World Agri & Foods connects farmers to consumers through processing plants, a temperature-controlled supply chain and a portfolio of branded staples. Procurement teams work directly with grower collectives, which keeps traceability intact from field to finished pack. The business operates twenty-two processing facilities and a cold chain network covering twelve states.',
    metric: '22 plants',
    founded: 2011,
    image: '/images/section-cta-glass.webp',
    facts: [
      { label: 'Established', value: '2011' },
      { label: 'Processing plants', value: '22' },
      { label: 'Farmer partners', value: '96,000' },
      { label: 'Employees', value: '5,700' },
    ],
    gallery: ['/images/section-cta-glass.webp', '/images/section-careers-band.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Agri Centre, Park Street, Kolkata 700016, India',
      phone: '+91 33 4000 9901',
      email: 'agri@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
  },
  {
    id: 'w-logistics',
    slug: 'world-logistics',
    name: 'World Logistics',
    sector: 'Logistics',
    icon: 'Truck',
    logo: '/images/logo-logistics.webp',
    tagline: 'Moving what the world depends on.',
    description:
      'Multimodal freight, warehousing and port-side logistics moving 40 million tonnes of cargo a year.',
    about:
      'World Logistics moves bulk and containerised cargo across road, rail, sea and air, supported by port-side terminals and a national warehousing footprint. Control towers track every consignment in real time, and dedicated teams serve the group’s own mining, infrastructure and foods businesses as well as external customers. Forty million tonnes move through the network each year.',
    metric: '40M tonnes / yr',
    founded: 2007,
    image: '/images/section-presence-city.webp',
    facts: [
      { label: 'Established', value: '2007' },
      { label: 'Cargo handled', value: '40M tonnes / yr' },
      { label: 'Warehouses', value: '78' },
      { label: 'Employees', value: '9,100' },
    ],
    gallery: ['/images/section-presence-city.webp', '/images/hero-2-skyline-night.webp'],
    contact: {
      person: '',
      personRole: '',
      address: 'World Logistics Park, JNPT Road, Navi Mumbai 400707, India',
      phone: '+91 22 4000 1201',
      email: 'logistics@theworld.co.in',
      website: '',
      socials: { linkedin: '', twitter: '', instagram: '' },
    },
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

/* -------------------------- Leadership (defaults) -------------------------- */
export const LEADERSHIP = [
  {
    id: 'ld-md',
    name: 'Vikram R. Deshmukh',
    role: 'Managing Director',
    category: 'Managing Director',
    bio: 'Four decades across infrastructure and resources. Leads group strategy, capital allocation and governance from Mumbai.',
    image: '/images/leader-4.webp',
    linkedin: '',
  },
  {
    id: 'ld-ceo',
    name: 'Aditya Raghunath',
    role: 'Group Chief Executive Officer',
    category: 'CEO',
    bio: 'Responsible for the ten operating companies, with a mandate to scale renewables, digital and engineering platforms.',
    image: '/images/leader-1.webp',
    linkedin: '',
  },
  {
    id: 'ld-cfo',
    name: 'Meera Krishnan',
    role: 'Director — Finance & Strategy',
    category: 'Directors',
    bio: 'Group treasury, investor relations and M&A. Formerly a partner in global infrastructure private capital.',
    image: '/images/leader-5.webp',
    linkedin: '',
  },
  {
    id: 'ld-ops',
    name: 'Karan Malhotra',
    role: 'Director — Operations & Infrastructure',
    category: 'Directors',
    bio: 'Delivery of metros, ports and expressways across India, with an unbroken record on safety and schedule.',
    image: '/images/leader-2.webp',
    linkedin: '',
  },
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
      'When my grandfather signed the first contract of this house in 1978, our entire balance sheet fit on a single page. Today The World Group operates across ten industries, yet the arithmetic of our success has not changed: earn trust, invest patiently, and build things that outlive the people who built them.',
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
