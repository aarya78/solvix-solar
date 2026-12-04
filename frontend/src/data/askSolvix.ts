import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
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
export function getKNOWLEDGE(): Rule[] { return [
  {
    pattern: /carbon|rcb|pyrolysis|tyre|tire|furnace oil|ldo|steel wire|greencarb/i,
    answer: {
      lead: cmsValue("site.assistant", "lead_Solvix_GreenCarb", "Solvix GreenCarb"),
      text: cmsValue("site.assistant", "text_supplies_products_recovered_from_endoflife", "supplies products recovered from end-of-life tyres, PAN-India: GreenCarb rCB (plastic and rubber grades) that replaces 10–50% of virgin carbon black, tyre pyrolysis oil for furnaces, boilers and kilns, and tyre steel wire for melting units. Every lot ships with a TDS and Certificate of Analysis, and you can start with a free 1 kg sample."),
      link: {
        label: cmsValue("site.assistant", "label_Book_a_free_sample", "Book a free sample"),
        href: `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(cmsValue('site.assistant','sampleMessage','Hi Solvix, I want a free GreenCarb sample.'))}`,
        external: true,
      },
    },
  },
  {
    pattern: /trolley|\brack|material handling|conveyor|agv|amr|fifo|pallet|ss fabrication|low-cost automation/i,
    answer: {
      lead: cmsValue("site.assistant", "lead_Industrial_Solutions", "Industrial Solutions"),
      text: cmsValue("site.assistant", "text_we_design_fabricate_and_install", "we design, fabricate and install assembly-line and GT trolleys, storage racks, mesh bins, pallets, roller conveyors and low-cost automation (pick & place, auto loading, RFID/QR FIFO tracking) in MS and SS, to your plant layout. Plant visit → design → fabricate → install."),
      link: { label: cmsValue("site.assistant", "label_Talk_to_us", "Talk to us"), href: cmsValue("site.assistant", "href_contact", "/contact") },
    },
  },
  {
    pattern: /subsid|surya ghar|सब्सिडी|anudan/i,
    answer: {
      text: cmsValue("site.assistant", "text_Under_PM_Surya_Ghar_Muft", "Under PM Surya Ghar: Muft Bijli Yojana, homes get ₹30,000/kW for the first 2 kW and ₹18,000 for the 3rd kW — up to ₹78,000 for 3 kW and above. State top-ups: Chhattisgarh adds ₹15,000 per kW, up to ₹30,000; Uttar Pradesh adds ₹15,000 per kW, up to ₹30,000. We handle the portal, DISCOM approval and net-metering for you. Farmers can also check PM-KUSUM."),
      link: { label: cmsValue("site.assistant", "label_See_your_subsidy_in_the", "See your subsidy in the calculator"), href: cmsValue("site.assistant", "href_tools", "/tools") },
    },
  },
  {
    pattern: /batter|bess|storage|backup|inverter battery|hours|ghante/i,
    answer: {
      text: cmsValue("site.assistant", "text_Use_the_battery_backup_calculator", "Use the battery backup calculator: enter your load in kW and the hours you need. Example: 100 kW for 8 hours needs about 1.14 MWh of lithium battery and a 165 kW inverter. A typical 3–4 kW home pairs with 5–7.5 kWh of lithium storage for several hours of essential backup. Businesses usually store about 30% of daily solar for evening peaks."),
      link: { label: cmsValue("site.assistant", "label_Size_your_battery", "Size your battery"), href: cmsValue("site.assistant", "href_tools", "/tools") },
    },
  },
  {
    pattern: /land|acre|hectare|bigha|dismil|zameen|ground/i,
    answer: {
      text: cmsValue("site.assistant", "text_Openland_groundmounted_solar_needs_roughly", "Open-land (ground-mounted) solar needs roughly 4 acres per MW — so 1 acre fits about 250 kW, generating ~30,000 units a month in Chhattisgarh. Switch the calculator to \"Land / roof area\" for your exact plot."),
      link: { label: cmsValue("site.assistant", "label_Open_the_land_calculator", "Open the land calculator"), href: cmsValue("site.assistant", "href_tools", "/tools") },
    },
  },
  {
    pattern: /cost|price|rate|kitna|kharcha|budget|quotation|quote/i,
    answer: {
      text: cmsTemplate("site.assistant", "template_Price_depends_on_system_size", "Price depends on system size, panel and inverter brand, structure height and site. We give an itemised quotation with GST shown clearly after a free site survey. You can also WhatsApp {0}.", [cmsBlock("contact.details", CONTACT).phoneSecondary]),
      link: { label: cmsValue("site.assistant", "label_Request_a_survey", "Request a survey"), href: cmsValue("site.assistant", "href_servicerequest", "#service-request") },
    },
  },
  {
    pattern: /payback|return|roi|recover|saving/i,
    answer: {
      text: cmsValue("site.assistant", "text_With_subsidy_home_rooftop_systems", "With subsidy, home rooftop systems often pay back in around 4–6 years, then keep saving for 20+ more. Your exact figure depends on your tariff and usage — the calculator shows monthly and yearly savings."),
      link: { label: cmsValue("site.assistant", "label_Calculate", "Calculate"), href: cmsValue("site.assistant", "href_tools", "/tools") },
    },
  },
  {
    pattern: /clean|maint|amc|service|repair|kharab|not working|band/i,
    answer: {
      text: cmsValue("site.assistant", "text_We_service_solar_electrical_and", "We service solar, electrical and electronics systems — panel cleaning, inverter repair, panel breakdowns, street lights and more, plus annual maintenance contracts."),
      link: { label: cmsValue("site.assistant", "label_Raise_a_service_request", "Raise a service request"), href: cmsValue("site.assistant", "href_servicerequest", "#service-request") },
    },
  },
  {
    pattern: /net.?meter|discom|cspdcl|bijli vibhag/i,
    answer: {
      text: cmsValue("site.assistant", "text_Yes_we_handle_netmeter_applications", "Yes — we handle net-meter applications and DISCOM (CSPDCL) approvals as part of every on-grid installation."),
    },
  },
  {
    pattern: /warrant|life|years|kitne saal|durab/i,
    answer: {
      text: cmsValue("site.assistant", "text_Solar_panels_usually_carry_a", "Solar panels usually carry a 25-year performance warranty and keep working well beyond it. Inverters typically come with 5–10 year warranties, and lithium batteries last around 8–10 years. Exact warranties depend on the brand you choose."),
    },
  },
  {
    pattern: /time|days|kitne din|how long|install/i,
    answer: {
      text: cmsValue("site.assistant", "text_A_home_rooftop_system_is", "A home rooftop system is usually installed in 2–4 days once material reaches site. Net-metering and subsidy steps take a few more weeks, which we follow up for you."),
    },
  },
  {
    pattern: /wind|hybrid|turbine/i,
    answer: {
      text: cmsValue("site.assistant", "text_Solvix_Wind_builds_wind_and", "Solvix Wind builds wind and solar–wind hybrid systems with battery storage. Wind speed decides everything: below ~4.5 m/s a hybrid with solar is the better buy."),
      link: { label: cmsValue("site.assistant", "label_Try_the_wind_turbine_calculator", "Try the wind turbine calculator"), href: cmsValue("site.assistant", "href_tools", "/tools") },
    },
  },
  {
    pattern: /hydrogen|ev|electric vehicle|charging|future|agri/i,
    answer: {
      text: cmsValue("site.assistant", "text_We_work_on_what_comes", "We work on what comes next too: EV charging on solar, agrivoltaics under PM-KUSUM, smart monitoring and green-hydrogen feasibility."),
      link: { label: cmsValue("site.assistant", "label_See_Energy_of_Tomorrow", "See Energy of Tomorrow"), href: cmsValue("site.assistant", "href_future", "#future") },
    },
  },
  {
    pattern: /panel design|panel (cost|price|weight)|fabrication|busbar|incomer|sheet weight/i,
    answer: {
      text: cmsValue("site.assistant", "text_Try_our_free_Solvix_Panel", "Try our free Solvix Panel Designer: enter the panel size and feeders to get sheet weight, fabrication cost, a suggested incomer and busbar, and a price with GST."),
      link: { label: cmsValue("site.assistant", "label_Open_Panel_Designer", "Open Panel Designer"), href: cmsValue("site.assistant", "href_toolstabpaneldesigner", "/tools?tab=panel-designer") },
    },
  },
  {
    pattern: /panel|apfc|mcc|pcc|transformer|dg|ups|stabil/i,
    answer: {
      text: cmsValue("site.assistant", "text_Our_Electrical_Capex_team_builds", "Our Electrical Capex team builds LT/HT, APFC, MCC, PCC and distribution panels and supplies DG sets, transformers, UPS and stabilizers."),
      link: { label: cmsValue("site.assistant", "label_See_Electrical_Capex", "See Electrical Capex"), href: cmsValue("site.assistant", "href_businesses", "#businesses") },
    },
  },
  {
    pattern: /street|light|led|high mast|flood/i,
    answer: {
      text: cmsValue("site.assistant", "text_Solvix_Electronics_installs_LED_and", "Solvix Electronics installs LED and solar street lights, high masts and flood lights, and maintains them under AMC."),
      link: { label: cmsValue("site.assistant", "label_See_our_work", "See our work"), href: cmsValue("site.assistant", "href_projects", "#projects") },
    },
  },
  {
    pattern: /research|paper|ijrar|publication/i,
    answer: {
      text: cmsValue("site.assistant", "text_Our_founder_has_two_published", "Our founder has two published papers: Li-ion battery cooling for renewable systems (IJRAR, Oct 2026) and passive cooling of PV panels (Dogo Rangsang Research Journal, 2023)."),
      link: { label: cmsValue("site.assistant", "label_Read_more", "Read more"), href: cmsValue("site.assistant", "href_research", "#research") },
    },
  },
  {
    pattern: /invest|investor|funding|partner|dealer|dealership|franchise|meeting|milna|meet|collaborat/i,
    answer: {
      text: cmsTemplate("site.assistant", "template_We_welcome_investors_strategic_partners", "We welcome investors, strategic partners, dealers, government/PSU teams and suppliers. You can also email {0}.", [cmsBlock("contact.details", CONTACT).email]),
      link: { label: cmsValue("site.assistant", "label_Request_a_meeting", "Request a meeting"), href: cmsValue("site.assistant", "href_investors", "#investors") },
    },
  },
  {
    pattern: /job|career|intern|naukri|vacanc/i,
    answer: {
      text: cmsTemplate("site.assistant", "template_We_hire_engineers_technicians_and", "We hire engineers, technicians and sales staff, and take engineering interns. Send your CV to {0}.", [cmsBlock("contact.details", CONTACT).email]),
      link: { label: cmsValue("site.assistant", "label_Careers", "Careers"), href: cmsValue("site.assistant", "href_careers", "#careers") },
    },
  },
  {
    pattern: /where|address|location|office|bhilai|contact|call|phone|number/i,
    answer: {
      text: cmsTemplate("site.assistant", "template_Solvix_Group_0_1_Call", "Solvix Group, {0}, {1}. Call or WhatsApp {2} or {3}, or email {4}.", [cmsBlock("contact.details", CONTACT).address[0], cmsBlock("contact.details", CONTACT).address[1], cmsBlock("contact.details", CONTACT).phonePrimary, cmsBlock("contact.details", CONTACT).phoneSecondary, cmsBlock("contact.details", CONTACT).email]),
    },
  },
  {
    pattern: /^(hi|hello|hey|namaste|namaskar)\b/i,
    answer: {
      text: cmsValue("site.assistant", "text_Namaste_Ask_me_about_solar", "Namaste! Ask me about solar subsidy, battery storage, land-wise plant size, service or anything about Solvix."),
    },
  },
]
}

export const QUICK_CHIPS = [
  'Solar subsidy',
  'Battery backup',
  'Solar on 1 acre',
  'Payback period',
  'Book a service',
  'Contact',
]

export function getGREETING(): Answer { return {
  text: cmsValue("site.assistant", "text_Namaste_Im_the_Solvix_assistant", "Namaste! I'm the Solvix assistant. Ask me about solar, battery storage, subsidy, land-wise plants or service."),
}
}

export function answerFor(question: string): Answer {
  const hit = getKNOWLEDGE().find((r) => r.pattern.test(question))
  if (hit) return hit.answer

  return {
    text: cmsValue("site.assistant", "text_Good_question_our_team_can", "Good question — our team can answer that best."),
    link: {
      label: cmsValue("site.assistant", "label_Ask_on_WhatsApp", "Ask on WhatsApp"),
      href: `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(cmsTemplate("site.assistant", "template_Hi_Solvix_0", "Hi Solvix, {0}", [question]))}`,
      external: true,
    },
  }
}
