export type Vertical = {
  id: string
  /** Short name shown on the selector tile. */
  name: string
  /** Feature headline, split as [plain, emphasised]. */
  title: [string, string]
  description: string
  capabilities: string[]
  /** Base name under /assets/web for the tile and the feature still. */
  photo: string
  /** Optimized clip name under /assets/optimized; absent means still only. */
  clip?: string
  badge?: string
  /** Extra link shown under the CTA, e.g. the free Panel Designer. */
  tool?: { label: string; href: string }
}

export const VERTICALS: Vertical[] = [
  {
    id: 'solar',
    name: 'Solvix Solar',
    title: ['Solar ', 'EPC'],
    description:
      'Rooftop to utility-scale solar plants. We handle site survey, design, net-metering approvals, installation and lifetime service, as a vendor partner for PM Surya Ghar, PM Suryoday and CSPDCL.',
    capabilities: [
      'Residential rooftop',
      'Commercial solar',
      'Industrial & ground-mounted',
      'On-grid · Off-grid · Hybrid',
      'Agrivoltaics & PM-KUSUM',
      'Operation & maintenance',
    ],
    photo: 'scene_solar',
    clip: 'video_solar',
  },
  {
    id: 'bess',
    name: 'Solvix Energy Storage',
    title: ['Battery ', 'Storage (BESS)'],
    description:
      'Lithium battery storage for homes, industry and solar parks: backup power, evening peak shaving and diesel replacement, designed with thermal management from our own battery-cooling research.',
    capabilities: [
      'Home battery backup',
      'Commercial peak shaving',
      'Utility-scale BESS',
      'Mobile battery units',
      'Hybrid inverters & BMS',
      'Thermal management',
    ],
    photo: 'scene_bess',
    clip: 'video_bess',
  },
  {
    id: 'wind',
    name: 'Solvix Wind',
    title: ['Wind & ', 'Hybrid'],
    description:
      'Wind energy systems for homes, businesses and communities, paired with solar and mobile battery units for steadier, round-the-clock power.',
    capabilities: [
      'Residential wind',
      'Commercial wind',
      'Community wind',
      'Wind farm development',
      'Solar–wind hybrid',
      'Wind resource assessment',
    ],
    photo: 'scene_wind',
    clip: 'video_wind',
  },
  {
    id: 'capex',
    name: 'Solvix Electrical Capex',
    title: ['Panels & ', 'Power'],
    description:
      'Electrical capital projects from design and procurement to installation and maintenance, including the LT/HT panels every solar plant depends on. Panels are fabricated, wired and tested by our own team.',
    capabilities: [
      'Solar LT / HT panels',
      'APFC panels',
      'MCC & PCC panels',
      'DB & PDB panels',
      'Automatic star-delta & DOL starter panels',
      'Process control panels',
      'DG sets & transformers',
      'Online UPS, servo stabilizers, inverters & industrial rectifiers',
    ],
    photo: 'cx_panel',
    clip: 'video_hybrid',
    tool: { label: 'Try Panel Designer Basic', href: '/tools?tab=panel-designer' },
  },
  {
    id: 'electronics',
    name: 'Solvix Electronics',
    title: ['Smart ', 'Lighting'],
    description:
      'Energy-efficient LED and solar lighting, smart-home products and power electronics that cut running costs and last longer, for streets, campuses, factories, shops and homes.',
    capabilities: [
      'LED street, flood & stadium lights',
      'Panel, dual-colour, COB & tube lights',
      'Solar street & garden post lamps',
      'Solar high mast',
      'Smart home & business solutions',
      'Mobile chargers & DC power supplies',
    ],
    photo: 'scene_night',
    clip: 'video_night',
  },
  {
    id: 'technologies',
    name: 'Solvix Technologies',
    title: ['Consultancy & ', 'Technologies'],
    description:
      'As a technical consultant we advise clients before they invest, and as a technology partner we build the software that runs their business: websites, apps, automation, MIS reports and live dashboards, plus monitoring that shows how every plant is performing.',
    capabilities: [
      'Feasibility studies & DPRs',
      'Energy audits & design review',
      'Tender & government project advisory',
      'Third-party inspection',
      'Software & app development',
      'Industrial automation',
      'Web design & hosting',
      'MIS & Power BI dashboards',
    ],
    photo: 'team_install',
    clip: 'video_solar',
  },
  {
    id: 'greencarb',
    name: 'Solvix GreenCarb',
    title: ['Carbon, fuel & steel ', 'from end-of-life tyres'],
    description:
      'Solvix is an authorised PAN-India supplier of products recovered from end-of-life tyres by pyrolysis. We help factories cut raw-material and fuel cost with tested, consistent material, delivered from the plant straight to their gate.',
    capabilities: [
      'GreenCarb rCB: plastic (P) & rubber (R) grades',
      'Replaces 10–50% of virgin carbon black',
      'Tyre pyrolysis oil for furnaces & boilers',
      'Tyre steel wire for melting units',
      'Free 1 kg sample with TDS & CoA',
      'PAN-India dispatch on one GST bill',
    ],
    photo: 'scene_greencarb',
    badge: 'NEW',
  },
  {
    id: 'industrial',
    name: 'Industrial Solutions',
    title: ['Material handling & ', 'low-cost automation'],
    description:
      'We design, fabricate and install material-handling equipment, storage systems and simple automation to your plant layout, in MS and SS. Our partner team brings 25+ years of experience setting up and running tyre, automobile and pharma plants.',
    capabilities: [
      'Assembly-line, cassette & GT trolleys',
      'AGV / AMR-ready trolley designs',
      'Storage racks, mesh bins & pallets',
      'Pick & place, auto loading & unloading',
      'RFID / QR-based FIFO tracking',
      'Special-purpose machines',
      'SS ladders, trolleys & roller conveyors',
      'Installation, commissioning & kaizen',
    ],
    photo: 'scene_industrial',
    badge: 'NEW',
  },
]
