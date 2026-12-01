import type { calculatorRuns, cmsBlocks } from './schema.js'

// Snapshots of the bundled frontend data, not a second source for the public page.
export const CONTENT_BLOCKS = [
  {
    key: 'hero.slides',
    value: [
      {
        id: 'group', eyebrow: 'Solvix Group',
        heading: ['Powering tomorrow, ', 'sustainably.'],
        body: 'Solar, wind, battery storage, electrical infrastructure, smart lighting, tyre-recovered materials and industrial automation — engineered in Chhattisgarh, backed by published research.',
        cta: { label: 'Explore our businesses', href: '#businesses' },
        secondary: { label: 'Watch our film', href: '#film' },
        video: { mp4: '/assets/optimized/hero_sunrise.mp4', webm: '/assets/optimized/hero_sunrise.webm', poster: '/assets/optimized/hero_sunrise-poster.jpg' },
      },
      {
        id: 'solar', eyebrow: 'Solvix Solar', heading: ['From rooftop ', 'to megawatt.'],
        body: 'Full solar EPC with PM Surya Ghar subsidy support and lifetime O&M.',
        cta: { label: 'Calculate your savings', href: '/tools' },
        video: { mp4: '/assets/optimized/video_solar.mp4', webm: '/assets/optimized/video_solar.webm', poster: '/assets/optimized/video_solar-poster.jpg' },
      },
      {
        id: 'storage', eyebrow: 'Solvix Energy Storage', heading: ['Store the sun. ', 'Use it after dark.'],
        body: 'Battery energy storage (BESS) for homes, industry and solar parks — sized with our own battery-cooling research.',
        cta: { label: 'Size your battery', href: '/tools' },
        video: { mp4: '/assets/optimized/video_bess.mp4', webm: '/assets/optimized/video_bess.webm', poster: '/assets/optimized/video_bess-poster.jpg' },
      },
      {
        id: 'wind', eyebrow: 'Solvix Wind', heading: ['Clean power, ', 'day and night.'],
        body: 'Solar–wind hybrid systems with battery storage that replace diesel generators.',
        cta: { label: 'Know more', href: '#businesses' },
        video: { mp4: '/assets/optimized/video_wind.mp4', webm: '/assets/optimized/video_wind.webm', poster: '/assets/optimized/video_wind-poster.jpg' },
      },
      {
        id: 'electronics', eyebrow: 'Solvix Electronics', heading: ['Lighting up ', 'cities and highways.'],
        body: 'LED and solar street lights, high masts and flood lighting across Chhattisgarh.',
        cta: { label: 'Know more', href: '#businesses' },
        video: { mp4: '/assets/optimized/video_night.mp4', webm: '/assets/optimized/video_night.webm', poster: '/assets/optimized/video_night-poster.jpg' },
      },
    ],
  },
  {
    key: 'businesses.verticals',
    value: [
      {
        id: 'solar', name: 'Solvix Solar', title: ['Solar ', 'EPC'],
        description: 'Rooftop to utility-scale solar plants. We handle site survey, design, net-metering approvals, installation and lifetime service, as a vendor partner for PM Surya Ghar, PM Suryoday and CSPDCL.',
        capabilities: ['Residential rooftop', 'Commercial solar', 'Industrial & ground-mounted', 'On-grid · Off-grid · Hybrid', 'Agrivoltaics & PM-KUSUM', 'Operation & maintenance'],
        photo: 'scene_solar', clip: 'video_solar',
      },
      {
        id: 'bess', name: 'Solvix Energy Storage', title: ['Battery ', 'Storage (BESS)'],
        description: 'Lithium battery storage for homes, industry and solar parks: backup power, evening peak shaving and diesel replacement, designed with thermal management from our own battery-cooling research.',
        capabilities: ['Home battery backup', 'Commercial peak shaving', 'Utility-scale BESS', 'Mobile battery units', 'Hybrid inverters & BMS', 'Thermal management'],
        photo: 'scene_bess', clip: 'video_bess',
      },
      {
        id: 'wind', name: 'Solvix Wind', title: ['Wind & ', 'Hybrid'],
        description: 'Wind energy systems for homes, businesses and communities, paired with solar and mobile battery units for steadier, round-the-clock power.',
        capabilities: ['Residential wind', 'Commercial wind', 'Community wind', 'Wind farm development', 'Solar–wind hybrid', 'Wind resource assessment'],
        photo: 'scene_wind', clip: 'video_wind',
      },
      {
        id: 'capex', name: 'Solvix Electrical Capex', title: ['Panels & ', 'Power'],
        description: 'Electrical capital projects from design and procurement to installation and maintenance, including the LT/HT panels every solar plant depends on. Panels are fabricated, wired and tested by our own team.',
        capabilities: ['Solar LT / HT panels', 'APFC panels', 'MCC & PCC panels', 'DB & PDB panels', 'Automatic star-delta & DOL starter panels', 'Process control panels', 'DG sets & transformers', 'Online UPS, servo stabilizers, inverters & industrial rectifiers'],
        photo: 'cx_panel', clip: 'video_hybrid',
        tool: { label: 'Try Panel Designer Basic', href: '/tools?tab=panel-designer' },
      },
      {
        id: 'electronics', name: 'Solvix Electronics', title: ['Smart ', 'Lighting'],
        description: 'Energy-efficient LED and solar lighting, smart-home products and power electronics that cut running costs and last longer, for streets, campuses, factories, shops and homes.',
        capabilities: ['LED street, flood & stadium lights', 'Panel, dual-colour, COB & tube lights', 'Solar street & garden post lamps', 'Solar high mast', 'Smart home & business solutions', 'Mobile chargers & DC power supplies'],
        photo: 'scene_night', clip: 'video_night',
      },
      {
        id: 'technologies', name: 'Solvix Technologies', title: ['Consultancy & ', 'Technologies'],
        description: 'As a technical consultant we advise clients before they invest, and as a technology partner we build the software that runs their business: websites, apps, automation, MIS reports and live dashboards, plus monitoring that shows how every plant is performing.',
        capabilities: ['Feasibility studies & DPRs', 'Energy audits & design review', 'Tender & government project advisory', 'Third-party inspection', 'Software & app development', 'Industrial automation', 'Web design & hosting', 'MIS & Power BI dashboards'],
        photo: 'team_install', clip: 'video_solar',
      },
      {
        id: 'greencarb', name: 'Solvix GreenCarb', title: ['Carbon, fuel & steel ', 'from end-of-life tyres'],
        description: 'Solvix is an authorised PAN-India supplier of products recovered from end-of-life tyres by pyrolysis. We help factories cut raw-material and fuel cost with tested, consistent material, delivered from the plant straight to their gate.',
        capabilities: ['GreenCarb rCB: plastic (P) & rubber (R) grades', 'Replaces 10–50% of virgin carbon black', 'Tyre pyrolysis oil for furnaces & boilers', 'Tyre steel wire for melting units', 'Free 1 kg sample with TDS & CoA', 'PAN-India dispatch on one GST bill'],
        photo: 'scene_greencarb', badge: 'NEW',
      },
      {
        id: 'industrial', name: 'Industrial Solutions', title: ['Material handling & ', 'low-cost automation'],
        description: 'We design, fabricate and install material-handling equipment, storage systems and simple automation to your plant layout, in MS and SS. Our partner team brings 25+ years of experience setting up and running tyre, automobile and pharma plants.',
        capabilities: ['Assembly-line, cassette & GT trolleys', 'AGV / AMR-ready trolley designs', 'Storage racks, mesh bins & pallets', 'Pick & place, auto loading & unloading', 'RFID / QR-based FIFO tracking', 'Special-purpose machines', 'SS ladders, trolleys & roller conveyors', 'Installation, commissioning & kaizen'],
        photo: 'scene_industrial', badge: 'NEW',
      },
    ],
  },
  {
    key: 'contact.details',
    value: {
      whatsapp: '918349702904', whatsappUrl: 'https://wa.me/918349702904',
      phonePrimary: '+91 70241 66025', phoneSecondary: '+91 83497 02904',
      email: 'info@solvixgroup.in',
      address: ['MIG-1, 482, HUDCO, Bhilai', 'District Durg, Chhattisgarh 491001'],
    },
  },
  {
    key: 'navigation.megaMenus',
    value: [
      {
        id: 'about', label: 'About Us', eyebrow: 'About Us',
        heading: ['A Bhilai-born group building ', 'clean energy for India.'],
        image: 'scene_hybrid', imageAlt: 'Solar and wind hybrid installation',
        links: [
          { label: "Founder's Message", href: '#about', hint: 'Why Solvix exists' },
          { label: 'Impact', href: '#impact', hint: 'Households, megawatts, clients' },
          { label: 'Customers Served', href: '#clients', hint: 'Businesses that trust us' },
          { label: 'Careers', href: '#careers', hint: "Build India's energy future" },
          { label: 'Investors & Partners', href: '#investors', hint: 'Request a meeting' },
        ],
      },
      {
        id: 'businesses', label: 'Businesses', eyebrow: 'Businesses',
        heading: ['One group. ', 'Every part of the energy chain.'],
        intoLinks: [
          { label: 'All businesses', href: '#businesses' },
          { label: 'Panel Designer free trial', href: '/tools?tab=panel-designer' },
        ],
        twoColumn: true, image: 'scene_solar', imageAlt: 'Rooftop solar array at sunrise',
        links: [
          { label: 'Solvix Solar', href: '#businesses', hint: 'Rooftop to utility-scale EPC', vertical: 0 },
          { label: 'Energy Storage', href: '#businesses', hint: 'BESS for homes & industry', vertical: 1 },
          { label: 'Solvix Wind', href: '#businesses', hint: 'Wind & hybrid systems', vertical: 2 },
          { label: 'Electrical Capex', href: '#businesses', hint: 'Panels & power equipment', vertical: 3 },
          { label: 'Solvix Electronics', href: '#businesses', hint: 'LED & solar lighting', vertical: 4 },
          { label: 'Solvix Technologies', href: '#businesses', hint: 'Consultancy, software & automation', vertical: 5 },
          { label: 'Solvix GreenCarb', href: '#businesses', hint: 'Carbon, fuel & steel from tyres', vertical: 6, badge: 'NEW' },
          { label: 'Industrial Solutions', href: '#businesses', hint: 'Material handling & automation', vertical: 7, badge: 'NEW' },
        ],
      },
      {
        id: 'sustainability', label: 'Sustainability', eyebrow: 'Sustainability',
        heading: ['For a ', 'sustainable tomorrow.'],
        image: 'scene_wind', imageAlt: 'Wind turbines against an evening sky',
        links: [
          { label: 'Clean Energy', href: '#impact', hint: '~1 MW of solar installed' },
          { label: 'Research', href: '#research', hint: 'Peer-reviewed cooling studies' },
          { label: 'Energy of Tomorrow', href: '#future', hint: 'Hydrogen, storage, EV, agrivoltaics' },
          { label: 'Solar & BESS Calculator', href: '/tools', hint: 'Size by bill or by land area' },
          { label: 'Recent Updates', href: '#updates', hint: 'Latest energy market news' },
        ],
      },
    ],
  },
  {
    key: 'navigation.links',
    value: [
      { label: 'Services', href: '#service-request' },
      { label: 'Investors', href: '#investors' },
      { label: 'Careers', href: '#careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    key: 'navigation.mobileLinks',
    value: [
      { label: 'About Us', href: '#about' },
      { label: 'Businesses', href: '#businesses' },
      { label: 'Sustainability', href: '#impact' },
      { label: 'Request a Service', href: '#service-request' },
      { label: 'Energy of Tomorrow', href: '#future' },
      { label: 'Solar & BESS Calculator', href: '/tools' },
      { label: 'Panel Designer free trial', href: '/tools?tab=panel-designer' },
      { label: 'Watch our Film', href: '#film' },
      { label: 'Research', href: '#research' },
      { label: 'Recent Updates', href: '#updates' },
      { label: 'Investors & Partners', href: '#investors' },
      { label: 'Careers', href: '#careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
] satisfies (typeof cmsBlocks.$inferInsert)[]

// Default-panel examples, not real visitor activity. Fixed IDs make reruns safe.
export const CALCULATOR_EXAMPLES = [
  {
    id: 'fceaae67-43ac-44b2-a34e-806d6949b801', kind: 'solar', sessionId: 'seed:example:solar',
    inputs: { mode: 'bill', propertyType: 'home', mount: 'ground', bill: 3000, tariff: 6.5, area: 1, unit: 'acre', stateCode: 'CG', includeBess: true },
    results: {
      kw: 4, kwLabel: '4 kW', unitsPerMonth: 480, savePerMonth: 3000, savePerYear: 36000,
      saveLabel: 'Estimated savings / month', yearLabel: 'Estimated savings / year',
      areaValue: '~400 sq ft', areaLabel: 'Shadow-free roof needed',
      subsidyValue: '₹1,08,000', subsidyLabel: 'Central ₹78,000 + Chhattisgarh ₹30,000',
      bessValue: '7.5 kWh', bessLabel: 'Recommended BESS (lithium, hybrid inverter)',
      backupValue: '~7 hrs', backupLabel: 'Backup at 1 kW essential load (fans, lights, fridge)',
      note: 'Estimates use ~4 units per kW per day (typical for Chhattisgarh), ~100 sq ft per kW on rooftops and ~4 acres per MW on open land. Central PM Surya Ghar: ₹30,000/kW for the first 2 kW, ₹18,000 for the 3rd kW, up to ₹78,000. Chhattisgarh adds ₹15,000 for 1 kW and ₹30,000 for 2 kW and above; Uttar Pradesh adds ₹15,000/kW up to ₹30,000. State amounts change, so we confirm with your DISCOM. Residential BESS assumes ~90% usable battery capacity.',
    },
  },
  {
    id: 'fceaae67-43ac-44b2-a34e-806d6949b802', kind: 'wind', sessionId: 'seed:example:wind',
    inputs: { propertyType: 'home', mode: 'bill', bill: 3000, size: 3, speed: 4.5, tariff: 6.5, includeBess: true },
    results: {
      sizeLabel: '10 kW', sizeCaption: 'Recommended turbine size', unitsPerMonth: 656.1,
      savePerMonth: 3000, savePerYear: 36000, rotor: '~6.7 m', rotorLabel: 'Rotor diameter · tower 12–18 m',
      capacityFactor: '9%', bessValue: '8 kWh', bessLabel: 'Recommended BESS · ~7 hrs at 1 kW', solarEquivalent: '5.5 kW',
      verdict: { tone: 'mid', text: 'Moderate wind. Wind works best paired with solar and a battery for steadier round-the-clock power.' },
    },
  },
  {
    id: 'fceaae67-43ac-44b2-a34e-806d6949b803', kind: 'battery', sessionId: 'seed:example:battery',
    inputs: { load: 100, hours: 8, loadPct: 100, daytimeHours: 8, source: 'solar', windSpeed: 5, windShare: 30, chemistry: 'lfp' },
    results: {
      capacity: '1.14 MWh', plant: '425 kWp solar',
      plantLabel: 'Suggested solar plant · 200 kWp daytime load + 222 kWp battery charging',
      energyUsed: '800 kWh', pcs: '165 kW', ah: '1,479 Ah', ahLabel: 'Battery bank at 768 V DC',
      modules: '6 × 215 kWh', modulesLabel: 'Commercial BESS cabinets (1.29 MWh total)',
      recharge: '225 kWp solar', area: '42,500 sq ft', areaLabel: 'Solar rooftop space · or ~1.7 acre open land',
      chargeTime: '~5.4 hrs',
      chargeTimeLabel: 'Charging time from solar · limited by inverter/charger rating (165 kW) · fits in one sunny day ✓',
      gridChargeTime: '~5.4 hrs', gridChargeTimeLabel: 'Charging time from grid / DG at 165 kW (0–100%)',
      cRate: '0.09 C', life: '10–15 yrs', lifeLabel: 'Expected battery life · ~6,000 cycles',
      note: "Formula: 100 kW × 8 h × 100% load = 800 kWh used. Divided by 0.9 usable depth of discharge and 0.9 efficiency, plus 15% ageing margin = 1.14 MWh. Inverter/PCS is sized for the larger of 1.25 × load (motor starts) and the power needed to refill the battery in ~5.5 sun hours. Charging time = 889 kWh to refill ÷ charging power (the lowest of plant surplus, inverter rating and the battery's safe charge rate of 0.5C). Plant must supply 1,689 kWh a day (800 kWh daytime load + 889 kWh to refill the battery). Solar gives ~4 units per kWp per day; wind gives ~3.0 units per kW per day at 5 m/s.",
    },
  },
] satisfies (typeof calculatorRuns.$inferInsert)[]
