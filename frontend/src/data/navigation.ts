export type MegaLink = {
  label: string
  href: string
  hint: string
  /** Index of the business vertical to preselect when jumping to #businesses. */
  vertical?: number
  badge?: string
}

export type MegaMenu = {
  id: string
  label: string
  eyebrow: string
  /** Headline with <b> emphasis expressed as [plain, emphasised, plain]. */
  heading: [string, string, string?]
  /** Optional extra links shown under the heading. */
  intoLinks?: { label: string; href: string }[]
  links: MegaLink[]
  /** Two-column link list, used when there are many links. */
  twoColumn?: boolean
  /** Base name under /assets/web, served as AVIF/WebP/JPEG by <Picture>. */
  image: string
  imageAlt: string
}

export type NavItem = { label: string; href: string }

export const MEGA_MENUS: MegaMenu[] = [
  {
    id: 'about',
    label: 'About Us',
    eyebrow: 'About Us',
    heading: ['A Bhilai-born group building ', 'clean energy for India.'],
    image: 'scene_hybrid',
    imageAlt: 'Solar and wind hybrid installation',
    links: [
      { label: "Founder's Message", href: '#about', hint: 'Why Solvix exists' },
      { label: 'Impact', href: '#impact', hint: 'Households, megawatts, clients' },
      { label: 'Customers Served', href: '#clients', hint: 'Businesses that trust us' },
      { label: 'Careers', href: '/careers', hint: "Build India's energy future" },
      { label: 'Investors & Partners', href: '/investors', hint: 'Request a meeting' },
    ],
  },
  {
    id: 'businesses',
    label: 'Businesses',
    eyebrow: 'Businesses',
    heading: ['One group. ', 'Every part of the energy chain.'],
    intoLinks: [
      { label: 'All businesses', href: '#businesses' },
      { label: 'Panel Designer free trial', href: '/tools?tab=panel-designer' },
    ],
    twoColumn: true,
    image: 'scene_solar',
    imageAlt: 'Rooftop solar array at sunrise',
    links: [
      { label: 'Solvix Solar', href: '#businesses', hint: 'Rooftop to utility-scale EPC', vertical: 0 },
      { label: 'Energy Storage', href: '#businesses', hint: 'BESS for homes & industry', vertical: 1 },
      { label: 'Solvix Wind', href: '#businesses', hint: 'Wind & hybrid systems', vertical: 2 },
      { label: 'Electrical Capex', href: '#businesses', hint: 'Panels & power equipment', vertical: 3 },
      { label: 'Solvix Electronics', href: '#businesses', hint: 'LED & solar lighting', vertical: 4 },
      {
        label: 'Solvix Technologies',
        href: '#businesses',
        hint: 'Consultancy, software & automation',
        vertical: 5,
      },
      {
        label: 'Solvix GreenCarb',
        href: '#businesses',
        hint: 'Carbon, fuel & steel from tyres',
        vertical: 6,
        badge: 'NEW',
      },
      {
        label: 'Industrial Solutions',
        href: '#businesses',
        hint: 'Material handling & automation',
        vertical: 7,
        badge: 'NEW',
      },
    ],
  },
  {
    id: 'sustainability',
    label: 'Sustainability',
    eyebrow: 'Sustainability',
    heading: ['For a ', 'sustainable tomorrow.'],
    image: 'scene_wind',
    imageAlt: 'Wind turbines against an evening sky',
    links: [
      { label: 'Clean Energy', href: '#impact', hint: '~1 MW of solar installed' },
      { label: 'Research', href: '#research', hint: 'Peer-reviewed cooling studies' },
      { label: 'Energy of Tomorrow', href: '#future', hint: 'Hydrogen, storage, EV, agrivoltaics' },
      { label: 'Solar & BESS Calculator', href: '/tools', hint: 'Size by bill or by land area' },
      { label: 'Recent Updates', href: '#updates', hint: 'Latest energy market news' },
    ],
  },
]

export const NAV_LINKS: NavItem[] = [
  { label: 'Services', href: '/services' },
  { label: 'Investors', href: '/investors' },
  { label: 'Careers', href: '/careers' },
  { label: 'News & Insights', href: '/news' },
  { label: 'Contact', href: '/contact' },
]

/** Flat list used by the mobile drawer, which has no mega menus. */
export const MOBILE_LINKS: NavItem[] = [
  { label: 'About Us', href: '#about' },
  { label: 'Businesses', href: '#businesses' },
  { label: 'Sustainability', href: '#impact' },
  { label: 'Request a Service', href: '/services' },
  { label: 'Energy of Tomorrow', href: '#future' },
  { label: 'Solar & BESS Calculator', href: '/tools' },
  { label: 'Panel Designer free trial', href: '/tools?tab=panel-designer' },
  { label: 'Our Energy Journey', href: '#film' },
  { label: 'Research', href: '#research' },
  { label: 'Recent Updates', href: '#updates' },
  { label: 'Investors & Partners', href: '/investors' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
]

export const CONTACT = {
  whatsapp: '918349702904',
  whatsappUrl: 'https://wa.me/918349702904',
  phonePrimary: '+91 70241 66025',
  phoneSecondary: '+91 83497 02904',
  email: 'info@solvixgroup.in',
  address: ['Bhilai', 'District Durg, Chhattisgarh 491001'],
  mapsUrl: 'https://maps.app.goo.gl/SxoQy4LNZW7aSWAb9',
} as const

/**
 * Homepage anchors that used to hold these sections. Content already saved in the
 * CMS database can still carry them, so navigation resolves them to the real pages.
 */
const LEGACY_PAGE_ANCHORS: Record<string, string> = {
  '#careers': '/careers',
  '#investors': '/investors',
  '#service-request': '/services',
}

export const pageHref = (href: string) => LEGACY_PAGE_ANCHORS[href] ?? href

export const NEWS_LINK = { label: 'News & Insights', href: '/news' } as const

/**
 * Stored navigation and footer content (saved in the CMS database before the News page had
 * articles) may not list /news. Keep a crawlable link in place regardless, without duplicating one
 * an editor already added.
 */
export function withNewsLink<T extends { label: string; href: string }>(links: T[]): (T | typeof NEWS_LINK)[] {
  return links.some((l) => l.href === NEWS_LINK.href || l.href === '/news/') ? links : [...links, NEWS_LINK]
}
