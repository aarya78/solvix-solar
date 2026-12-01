import { CONTACT } from '@/data/navigation'

export type Answer = {
  /** Bold lead-in, e.g. "Solvix GreenCarb". */
  lead?: string
  text: string
  link?: { label: string; href: string; external?: boolean }
}

export type Rule = { pattern: RegExp; answer: Answer }

/**
 * The assistant answers from the site's own content — no model call. Each rule
 * is tried in order and the first match wins, so put specific patterns first.
 */
export const KNOWLEDGE: Rule[] = [
  {
    pattern: /carbon|rcb|pyrolysis|tyre|tire|furnace oil|ldo|steel wire|greencarb/i,
    answer: {
      lead: 'Solvix GreenCarb',
      text: 'supplies products recovered from end-of-life tyres, PAN-India: GreenCarb rCB (plastic and rubber grades) that replaces 10–50% of virgin carbon black, tyre pyrolysis oil for furnaces, boilers and kilns, and tyre steel wire for melting units. Every lot ships with a TDS and Certificate of Analysis, and you can start with a free 1 kg sample.',
      link: {
        label: 'Book a free sample',
        href: `${CONTACT.whatsappUrl}?text=${encodeURIComponent('Hi Solvix, I want a free GreenCarb sample.')}`,
        external: true,
      },
    },
  },
  {
    pattern: /trolley|\brack|material handling|conveyor|agv|amr|fifo|pallet|ss fabrication|low-cost automation/i,
    answer: {
      lead: 'Industrial Solutions',
      text: 'we design, fabricate and install assembly-line and GT trolleys, storage racks, mesh bins, pallets, roller conveyors and low-cost automation (pick & place, auto loading, RFID/QR FIFO tracking) in MS and SS, to your plant layout. Plant visit → design → fabricate → install.',
      link: { label: 'Talk to us', href: '/contact' },
    },
  },
  {
    pattern: /subsid|surya ghar|सब्सिडी|anudan/i,
    answer: {
      text: 'Under PM Surya Ghar: Muft Bijli Yojana, homes get ₹30,000/kW for the first 2 kW and ₹18,000 for the 3rd kW — up to ₹78,000 for 3 kW and above. State top-ups: Chhattisgarh adds ₹15,000 per kW, up to ₹30,000; Uttar Pradesh adds ₹15,000 per kW, up to ₹30,000. We handle the portal, DISCOM approval and net-metering for you. Farmers can also check PM-KUSUM.',
      link: { label: 'See your subsidy in the calculator', href: '/tools' },
    },
  },
  {
    pattern: /batter|bess|storage|backup|inverter battery|hours|ghante/i,
    answer: {
      text: 'Use the battery backup calculator: enter your load in kW and the hours you need. Example: 100 kW for 8 hours needs about 1.14 MWh of lithium battery and a 165 kW inverter. A typical 3–4 kW home pairs with 5–7.5 kWh of lithium storage for several hours of essential backup. Businesses usually store about 30% of daily solar for evening peaks.',
      link: { label: 'Size your battery', href: '/tools' },
    },
  },
  {
    pattern: /land|acre|hectare|bigha|dismil|zameen|ground/i,
    answer: {
      text: 'Open-land (ground-mounted) solar needs roughly 4 acres per MW — so 1 acre fits about 250 kW, generating ~30,000 units a month in Chhattisgarh. Switch the calculator to "Land / roof area" for your exact plot.',
      link: { label: 'Open the land calculator', href: '/tools' },
    },
  },
  {
    pattern: /cost|price|rate|kitna|kharcha|budget|quotation|quote/i,
    answer: {
      text: `Price depends on system size, panel and inverter brand, structure height and site. We give an itemised quotation with GST shown clearly after a free site survey. You can also WhatsApp ${CONTACT.phoneSecondary}.`,
      link: { label: 'Request a survey', href: '#service-request' },
    },
  },
  {
    pattern: /payback|return|roi|recover|saving/i,
    answer: {
      text: 'With subsidy, home rooftop systems often pay back in around 4–6 years, then keep saving for 20+ more. Your exact figure depends on your tariff and usage — the calculator shows monthly and yearly savings.',
      link: { label: 'Calculate', href: '/tools' },
    },
  },
  {
    pattern: /clean|maint|amc|service|repair|kharab|not working|band/i,
    answer: {
      text: 'We service solar, electrical and electronics systems — panel cleaning, inverter repair, panel breakdowns, street lights and more, plus annual maintenance contracts.',
      link: { label: 'Raise a service request', href: '#service-request' },
    },
  },
  {
    pattern: /net.?meter|discom|cspdcl|bijli vibhag/i,
    answer: {
      text: 'Yes — we handle net-meter applications and DISCOM (CSPDCL) approvals as part of every on-grid installation.',
    },
  },
  {
    pattern: /warrant|life|years|kitne saal|durab/i,
    answer: {
      text: 'Solar panels usually carry a 25-year performance warranty and keep working well beyond it. Inverters typically come with 5–10 year warranties, and lithium batteries last around 8–10 years. Exact warranties depend on the brand you choose.',
    },
  },
  {
    pattern: /time|days|kitne din|how long|install/i,
    answer: {
      text: 'A home rooftop system is usually installed in 2–4 days once material reaches site. Net-metering and subsidy steps take a few more weeks, which we follow up for you.',
    },
  },
  {
    pattern: /wind|hybrid|turbine/i,
    answer: {
      text: 'Solvix Wind builds wind and solar–wind hybrid systems with battery storage. Wind speed decides everything: below ~4.5 m/s a hybrid with solar is the better buy.',
      link: { label: 'Try the wind turbine calculator', href: '/tools' },
    },
  },
  {
    pattern: /hydrogen|ev|electric vehicle|charging|future|agri/i,
    answer: {
      text: 'We work on what comes next too: EV charging on solar, agrivoltaics under PM-KUSUM, smart monitoring and green-hydrogen feasibility.',
      link: { label: 'See Energy of Tomorrow', href: '#future' },
    },
  },
  {
    pattern: /panel design|panel (cost|price|weight)|fabrication|busbar|incomer|sheet weight/i,
    answer: {
      text: 'Try our free Solvix Panel Designer: enter the panel size and feeders to get sheet weight, fabrication cost, a suggested incomer and busbar, and a price with GST.',
      link: { label: 'Open Panel Designer', href: '/tools?tab=panel-designer' },
    },
  },
  {
    pattern: /panel|apfc|mcc|pcc|transformer|dg|ups|stabil/i,
    answer: {
      text: 'Our Electrical Capex team builds LT/HT, APFC, MCC, PCC and distribution panels and supplies DG sets, transformers, UPS and stabilizers.',
      link: { label: 'See Electrical Capex', href: '#businesses' },
    },
  },
  {
    pattern: /street|light|led|high mast|flood/i,
    answer: {
      text: 'Solvix Electronics installs LED and solar street lights, high masts and flood lights, and maintains them under AMC.',
      link: { label: 'See our work', href: '#projects' },
    },
  },
  {
    pattern: /research|paper|ijrar|publication/i,
    answer: {
      text: 'Our founder has two published papers: Li-ion battery cooling for renewable systems (IJRAR, Oct 2026) and passive cooling of PV panels (Dogo Rangsang Research Journal, 2023).',
      link: { label: 'Read more', href: '#research' },
    },
  },
  {
    pattern: /invest|investor|funding|partner|dealer|dealership|franchise|meeting|milna|meet|collaborat/i,
    answer: {
      text: `We welcome investors, strategic partners, dealers, government/PSU teams and suppliers. You can also email ${CONTACT.email}.`,
      link: { label: 'Request a meeting', href: '#investors' },
    },
  },
  {
    pattern: /job|career|intern|naukri|vacanc/i,
    answer: {
      text: `We hire engineers, technicians and sales staff, and take engineering interns. Send your CV to ${CONTACT.email}.`,
      link: { label: 'Careers', href: '#careers' },
    },
  },
  {
    pattern: /where|address|location|office|bhilai|contact|call|phone|number/i,
    answer: {
      text: `Solvix Group, ${CONTACT.address[0]}, ${CONTACT.address[1]}. Call or WhatsApp ${CONTACT.phonePrimary} or ${CONTACT.phoneSecondary}, or email ${CONTACT.email}.`,
    },
  },
  {
    pattern: /^(hi|hello|hey|namaste|namaskar)\b/i,
    answer: {
      text: 'Namaste! Ask me about solar subsidy, battery storage, land-wise plant size, service or anything about Solvix.',
    },
  },
]

export const QUICK_CHIPS = [
  'Solar subsidy',
  'Battery backup',
  'Solar on 1 acre',
  'Payback period',
  'Book a service',
  'Contact',
]

export const GREETING: Answer = {
  text: "Namaste! I'm the Solvix assistant. Ask me about solar, battery storage, subsidy, land-wise plants or service.",
}

export function answerFor(question: string): Answer {
  const hit = KNOWLEDGE.find((r) => r.pattern.test(question))
  if (hit) return hit.answer

  return {
    text: 'Good question — our team can answer that best.',
    link: {
      label: 'Ask on WhatsApp',
      href: `${CONTACT.whatsappUrl}?text=${encodeURIComponent(`Hi Solvix, ${question}`)}`,
      external: true,
    },
  }
}
