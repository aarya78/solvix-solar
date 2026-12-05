import { cmsValue } from '@/lib/cms'
export type SearchEntry = {
  title: string
  hint: string
  href: string
  /** Extra words that should match this entry but aren't in the title. */
  keywords: string
}

export function getSEARCH_INDEX(): SearchEntry[] { return [
  {
    title: "Founder's Message",
    hint: "About Us",
    href: '#about',
    keywords: 'founder about story why solvix mission',
  },
  {
    title: "Our Energy Journey",
    hint: "Eight steps, one connected system",
    href: '#film',
    keywords: 'energy journey vision story generation storage distribution panels smart service',
  },
  {
    title: "Solar EPC",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'solar rooftop ongrid offgrid panel epc megawatt pm surya ghar subsidy',
  },
  {
    title: "Energy Storage (BESS)",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'battery bess lithium lfp storage backup inverter',
  },
  {
    title: "Solvix Wind",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'wind turbine hybrid windmill',
  },
  {
    title: "Electrical Capex",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'panel lt panel pcc mcc apfc busbar transformer dg set switchgear',
  },
  {
    title: "Solvix Electronics",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'led street light high mast flood light solar lighting',
  },
  {
    title: "Solvix Technologies",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'consultancy software automation dashboard power bi monitoring',
  },
  {
    title: "Solvix GreenCarb",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'tyre pyrolysis carbon black fuel oil steel recovered',
  },
  {
    title: "Industrial Solutions",
    hint: "Businesses",
    href: '#businesses',
    keywords: 'material handling automation conveyor industrial',
  },
  {
    title: "Impact",
    hint: "Households, megawatts, clients",
    href: '#impact',
    keywords: 'impact households megawatt mw clients sustainability',
  },
  {
    title: "Energy of Tomorrow",
    hint: "Hydrogen, storage, EV, agrivoltaics",
    href: '#future',
    keywords: 'hydrogen green ev charging agrivoltaics kusum smart grid future',
  },
  {
    title: "Service & Maintenance",
    hint: "Repair, servicing and AMC",
    href: '#services',
    keywords: 'service repair amc maintenance cleaning inverter breakdown',
  },
  {
    title: "Request a Service",
    hint: "Book a visit",
    href: '#service-request',
    keywords: 'book service request complaint repair visit urgent emergency',
  },
  {
    title: "Solar, Wind & Storage Calculator",
    hint: "Size by bill, land or wind",
    href: '/tools',
    keywords: 'calculator savings bill subsidy size kw units tariff payback land acre',
  },
  {
    title: "Panel Designer (free)",
    hint: "Electrical Capex tool",
    href: '/tools?tab=panel-designer',
    keywords: 'panel designer lt panel sheet weight busbar incomer fabrication costing',
  },
  {
    title: "Our Deliverables",
    hint: "Project photos",
    href: '#projects',
    keywords: 'projects gallery photos site work delivered balod',
  },
  {
    title: "Research & Publications",
    hint: "Peer-reviewed papers",
    href: '#research',
    keywords: 'research paper ijrar cooling lithium pv panel publication journal',
  },
  {
    title: "Recent Updates",
    hint: "India's energy market news",
    href: '#updates',
    keywords: 'news updates headlines market policy',
  },
  {
    title: "Customers Served",
    hint: "Clients",
    href: '#clients',
    keywords: 'clients customers abis ib group avinash hotel logos',
  },
  {
    title: "Careers",
    hint: "Join us",
    href: '#careers',
    keywords: 'career job internship hiring cv engineer technician sales',
  },
  {
    title: "Investors & Partners",
    hint: "Request a meeting",
    href: '#investors',
    keywords: 'investor partner dealer channel psu government funding equity meeting',
  },
  {
    title: "Contact Us",
    hint: "Bhilai, Chhattisgarh",
    href: '/contact',
    keywords: 'contact phone whatsapp email address office bhilai durg enquiry',
  },
]
}

export function searchSite(query: string): SearchEntry[] {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []

  const terms = q.split(/\s+/)

  return cmsValue("site.search", "searchIndex", getSEARCH_INDEX()).map((entry) => {
    const haystack = `${entry.title} ${entry.hint} ${entry.keywords}`.toLowerCase()
    let score = 0
    for (const term of terms) {
      if (entry.title.toLowerCase().includes(term)) score += 3
      else if (haystack.includes(term)) score += 1
    }
    return { entry, score }
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.entry)
}
