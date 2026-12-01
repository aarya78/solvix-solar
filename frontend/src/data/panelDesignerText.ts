/**
 * Help text for the Panel Designer, in English and Hinglish.
 * Each tip is [what it is, an example, what not to do].
 */

export type Lang = 'en' | 'hi'
export type Tip = [string, string, string]
export type TourStep = [title: string, body: string, example: string, dont: string, anchor: string]

export type PanelText = {
  tips: Record<string, Tip>
  welcome: [string, string, string, string, string, string]
  tour: TourStep[]
  nav: [back: string, next: string, done: string, skip: string, tip: string]
}

export const PANEL_TEXT: Record<Lang, PanelText> = {
  en: {
    tips: {
      name: [
        'What the customer calls this panel.',
        'Example: SPDB-1 to 32, MLDB, APFC-1.',
        "Don't use your internal job code; the customer reads this.",
      ],
      qty: [
        'Total number of identical panels in the order.',
        'Example: 32 for SPDB-1 to 32.',
        "Don't enter quantity per floor; enter the total order.",
      ],
      h: [
        'Outside height of the enclosure in mm.',
        'Typical: 400–1200 mm wall, 1800–2200 mm floor.',
        "Don't include the base frame height.",
      ],
      w: [
        'Outside width of the enclosure in mm.',
        'Typical: 300–800 mm wall, 600–1600 mm floor.',
        "Don't enter the mounting-plate width; it is worked out for you.",
      ],
      d: [
        'Outside depth in mm.',
        'Typical: 200–300 mm for MCB/MCCB boards, 400+ for ACB.',
        "Don't go below the deepest device plus wiring space.",
      ],
      mount: [
        'Wall panels hang on a wall; floor panels stand on a base frame.',
        'Floor adds a 100 mm base frame and a top gland plate.',
        "Don't pick wall for panels above about 1200 mm or 60 kg.",
      ],
      t: [
        'CRCA sheet thickness used for the body, doors and plates.',
        'Typical: 1.2–2.0 mm; 1.6 mm is common.',
        "Don't enter gauge numbers (16 SWG); enter mm.",
      ],
      doors: [
        'Number of front doors.',
        'Example: 1 door up to about 800 mm wide, 2 doors above.',
        "Don't count gland plates or covers as doors.",
      ],
      wf: [
        'Extra billed weight for cutting scrap, bends and fasteners.',
        'Typical: 1.2–1.5. 1.3 is a safe start.',
        "Don't use 1.0 unless you bill on actual sheet used.",
      ],
      fab: [
        "Fabricator's rate per kg of billed weight.",
        "Find it on your fabricator's bill, e.g. ₹160–220/kg.",
        'Check whether it includes CNC and powder coating before you compare.',
      ],
      ftype: [
        'MCB for small breakers, MCCB for moulded-case, Motor for motor feeders.',
        'Example: MCB TPN 32 A × 4 feeding 32 A 3-phase sockets.',
        "Don't add the incomer here; it is suggested for you.",
      ],
      frate: [
        'Breaker rating in A, or motor size in HP.',
        'Example: 63 A MCCB, or 10 HP motor.',
        "Don't enter kW in the HP box: 1 kW ≈ 1.34 HP.",
      ],
      div: [
        'Share of the connected load that runs at the same time.',
        'Typical: 0.6–0.8 for distribution boards, 0.8–1.0 for motor control.',
        "Don't use 1.0 for lighting and socket boards; it oversizes the incomer.",
      ],
      mat: [
        'Busbar metal. Sized at Al 0.8 A/mm² or Cu 1.6 A/mm².',
        'Aluminium is cheaper; copper is smaller for the same current.',
        "Don't size busbar from its length; size it from the incomer rating.",
      ],
      cbus: [
        'Busbar material and fittings cost for one panel.',
        'Example: ₹4,500.',
        'Enter rates excluding GST.',
      ],
      cwire: [
        'Wires, lugs, ferrules and sleeves for one panel.',
        'Example: ₹2,000.',
        'Enter rates excluding GST.',
      ],
      csw: [
        'Breakers and devices you supply for one panel.',
        'Enter 0 if the customer supplies switchgear.',
        "Don't include the customer's free-issue items.",
      ],
      cacc: [
        'Meters, indicating lamps, glands, DIN rail, hinges, locks.',
        'Example: ₹1,500.',
        'Enter rates excluding GST.',
      ],
      clab: [
        'Assembly and wiring labour for one panel.',
        'Example: ₹1,500–4,000.',
        "Don't include fabrication labour; it is in the ₹/kg rate.",
      ],
      profit: [
        'Markup on your cost.',
        'Typical: 10–25%.',
        "Above 60% is unusual. Check you haven't typed the selling price.",
      ],
      gst: ['GST on the selling price.', 'Panels are usually 18%.', "Don't add GST inside the cost lines as well."],
    },
    welcome: [
      'Welcome to Solvix Panel Designer',
      'Size an LT panel, its sheet weight and fabrication cost, and price the job in two minutes.',
      'Help language',
      'Start tour (2 min)',
      'Load example panel',
      'Skip',
    ],
    tour: [
      [
        'Panel size and sheet',
        'Enter the outside height, width and depth in mm, wall or floor, and the sheet thickness. This gives the sheet weight.',
        'Example: 800 × 600 × 250 mm, wall, 1.6 mm, 1 door.',
        "Don't enter the mounting-plate size here; it is worked out for you.",
        'pd-step-1',
      ],
      [
        'Wastage and fabrication rate',
        'Wastage factor covers cutting scrap and bends. Your ₹/kg rate turns billed weight into fabrication cost.',
        'Example: wastage 1.3, fabrication ₹180/kg.',
        "Don't leave the rate empty, or the cost is understated.",
        'pd-step-2',
      ],
      [
        'Feeders give incomer and busbar',
        'One row per feeder type with quantity: A for breakers, HP for motors. The incomer and busbar are suggested with a reason.',
        'Example: MCB TPN 32 A × 4.',
        "Don't add the incomer as a feeder.",
        'pd-step-3',
      ],
      [
        'Lump-sum costs give the price',
        'Enter per-panel costs, then profit % (markup on cost) and GST %. You get the price per panel and the total.',
        'Example: profit 15%, GST 18%.',
        "Don't put GST inside the cost lines.",
        'pd-step-4',
      ],
      [
        'Copy the WhatsApp summary',
        'Copy a clean summary for your customer. Your costs and profit are not included.',
        'Upgrade for drawings, cutting plan and PDF quotations.',
        '',
        'pd-step-5',
      ],
    ],
    nav: ['Back', 'Next', 'Done', 'Skip tour', 'Tip'],
  },

  hi: {
    tips: {
      name: [
        'Customer is panel ko jis naam se bulata hai.',
        'Example: SPDB-1 to 32, MLDB, APFC-1.',
        'Apna internal job code mat daalo, customer ye naam padhega.',
      ],
      qty: [
        'Order mein ek jaise kitne panel hain, total.',
        'Example: SPDB-1 to 32 ke liye 32.',
        'Floor-wise quantity mat daalo, poore order ki total daalo.',
      ],
      h: [
        'Enclosure ki bahar ki height, mm mein.',
        'Aam taur pe: wall 400–1200 mm, floor 1800–2200 mm.',
        'Base frame ki height isme mat jodo.',
      ],
      w: [
        'Enclosure ki bahar ki width, mm mein.',
        'Aam taur pe: wall 300–800 mm, floor 600–1600 mm.',
        'Mounting plate ki width mat daalo, wo apne aap nikalti hai.',
      ],
      d: [
        'Bahar ki depth, mm mein.',
        'MCB/MCCB board ke liye 200–300 mm, ACB ke liye 400+.',
        'Sabse gehre device + wiring jagah se kam mat rakho.',
      ],
      mount: [
        'Wall panel deewar pe lagta hai, floor panel base frame pe khada hota hai.',
        'Floor chunne pe 100 mm base frame aur upar ki gland plate judti hai.',
        'Lagbhag 1200 mm ya 60 kg se bade panel ko wall mat chuno.',
      ],
      t: [
        'Body, door aur plates ki CRCA sheet ki thickness.',
        'Aam taur pe 1.2–2.0 mm; 1.6 mm sabse common.',
        'Gauge number (16 SWG) mat daalo, mm mein daalo.',
      ],
      doors: [
        'Aage kitne darwaze hain.',
        'Example: ~800 mm width tak 1 door, usse zyada pe 2.',
        'Gland plate ya cover ko door mat gino.',
      ],
      wf: [
        'Cutting scrap, bend aur fasteners ke liye extra billed weight.',
        'Aam taur pe 1.2–1.5. Shuru 1.3 se karo.',
        '1.0 tabhi lo jab actual sheet ke hisaab se bill karte ho.',
      ],
      fab: [
        'Fabricator ka rate, billed weight ke har kg pe.',
        'Fabricator ke bill pe milega, jaise ₹160–220/kg.',
        'Dekh lo isme CNC aur powder coating shamil hai ya nahi.',
      ],
      ftype: [
        'Chhote breaker ke liye MCB, moulded-case ke liye MCCB, motor feeder ke liye Motor.',
        'Example: MCB TPN 32 A × 4, 32 A 3-phase socket ke liye.',
        'Incomer yahan mat jodo, wo apne aap suggest hota hai.',
      ],
      frate: [
        'Breaker ki rating A mein, ya motor ka size HP mein.',
        'Example: 63 A MCCB, ya 10 HP motor.',
        'HP ki jagah kW mat daalo: 1 kW ≈ 1.34 HP.',
      ],
      div: [
        'Jitna load ek saath chalta hai, uska hissa.',
        'Distribution board ke liye 0.6–0.8, motor control ke liye 0.8–1.0.',
        'Lighting/socket board pe 1.0 mat lo, incomer bada ho jaayega.',
      ],
      mat: [
        'Busbar ki dhaatu. Al 0.8 A/mm² ya Cu 1.6 A/mm² pe size hota hai.',
        'Aluminium sasta, copper usi current pe chhota.',
        'Busbar ka size length se mat nikalo, incomer rating se nikalo.',
      ],
      cbus: [
        'Ek panel ka busbar material aur fittings ka kharcha.',
        'Example: ₹4,500.',
        'Rate GST ke bina daalo.',
      ],
      cwire: [
        'Ek panel ke wire, lugs, ferrules aur sleeves.',
        'Example: ₹2,000.',
        'Rate GST ke bina daalo.',
      ],
      csw: [
        'Ek panel mein aap jo breaker aur devices dete ho.',
        'Customer switchgear de raha ho to 0 daalo.',
        'Customer ka free-issue saamaan isme mat jodo.',
      ],
      cacc: [
        'Meter, indicating lamp, gland, DIN rail, hinges, lock.',
        'Example: ₹1,500.',
        'Rate GST ke bina daalo.',
      ],
      clab: [
        'Ek panel ki assembly aur wiring ki labour.',
        'Example: ₹1,500–4,000.',
        'Fabrication labour mat jodo, wo ₹/kg rate mein hai.',
      ],
      profit: [
        'Aapke cost pe markup.',
        'Aam taur pe 10–25%.',
        '60% se zyada ajeeb hai. Check karo kahin selling price to nahi daal diya.',
      ],
      gst: [
        'Selling price pe GST.',
        'Panel pe aam taur pe 18%.',
        'Cost lines ke andar alag se GST mat jodo.',
      ],
    },
    welcome: [
      'Solvix Panel Designer mein swagat hai',
      'LT panel ka size, sheet weight, fabrication cost aur poore job ki price 2 minute mein nikaalo.',
      'Help ki bhasha',
      'Tour shuru karo (2 min)',
      'Example panel load karo',
      'Abhi nahi',
    ],
    tour: [
      [
        'Panel size aur sheet',
        'Bahar ki height, width, depth mm mein, wall ya floor, aur sheet thickness daalo. Isse sheet weight nikalta hai.',
        'Example: 800 × 600 × 250 mm, wall, 1.6 mm, 1 door.',
        'Mounting plate ka size yahan mat daalo, wo apne aap nikalta hai.',
        'pd-step-1',
      ],
      [
        'Wastage aur fabrication rate',
        'Wastage factor cutting scrap aur bend ko cover karta hai. ₹/kg rate se fabrication cost banti hai.',
        'Example: wastage 1.3, fabrication ₹180/kg.',
        'Rate khaali mat chhodo, warna cost kam dikhegi.',
        'pd-step-2',
      ],
      [
        'Feeders se incomer aur busbar',
        'Har feeder type ki ek line, quantity ke saath: breaker ke liye A, motor ke liye HP. Incomer aur busbar wajah ke saath suggest hote hain.',
        'Example: MCB TPN 32 A × 4.',
        'Incomer ko feeder mein mat jodo.',
        'pd-step-3',
      ],
      [
        'Lump-sum cost se price',
        'Ek panel ka kharcha daalo, phir profit % (cost pe markup) aur GST %. Per panel price aur total mil jaayega.',
        'Example: profit 15%, GST 18%.',
        'Cost lines mein GST mat jodo.',
        'pd-step-4',
      ],
      [
        'WhatsApp summary copy karo',
        'Customer ke liye saaf summary copy karo. Aapka cost aur profit isme nahi jaata.',
        'Drawings, cutting plan aur PDF quotation ke liye Pro lo.',
        '',
        'pd-step-5',
      ],
    ],
    nav: ['Peeche', 'Aage', 'Ho gaya', 'Tour chhodo', 'Tip'],
  },
}
