import { cmsValue } from '@/lib/cms'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'

function getMILESTONES() { return [
  { year: '2030', label: "500 GW non-fossil power capacity target" },
  {
    year: '2030',
    label: "5 million tonnes a year green hydrogen target (National Green Hydrogen Mission)",
  },
  { year: '2047', label: "Energy independence goal for a developed India" },
  { year: '2070', label: "Net-zero emissions commitment" },
]
}

function getSHIFTS() { return [
  {
    n: '01',
    title: "Battery storage everywhere",
    body: "Solar is cheapest at noon, demand peaks after sunset. Batteries move the sun's energy into the evening for homes, factories and the grid.",
    solvix:
      "BESS sizing, installation and thermal management from our own battery-cooling research.",
  },
  {
    n: '02',
    title: "Green hydrogen",
    body: "Hydrogen made with renewable power can clean up steel, fertiliser and refining — industries that electricity alone can't reach.",
    solvix: "feasibility studies and the renewable power plants that feed electrolysers.",
  },
  {
    n: '03',
    title: "Agrivoltaics & PM-KUSUM",
    body: "Solar on farmland and pumps lets farmers grow crops and sell power from the same acre.",
    solvix: "land-wise plant design and ground-mounted EPC — try the land calculator.",
  },
  {
    n: '04',
    title: "EV charging on solar",
    body: "Electric two-wheelers, cars and fleets are growing fast. Charging them from rooftop solar cuts both fuel and power bills.",
    solvix: "solar-plus-storage chargers for homes, offices and fleets.",
  },
  {
    n: '05',
    title: "Smart grids & monitoring",
    body: "Smart meters, inverter data and dashboards show exactly what every panel and battery is doing, and flag faults before they cost you.",
    solvix: "plant monitoring, MIS and Power BI dashboards.",
  },
  {
    n: '06',
    title: "Hybrid & round-the-clock power",
    body: "Combining solar, wind and storage delivers clean power through the day, the night and the monsoon.",
    solvix: "solar–wind hybrid plants and mobile battery units that replace diesel gensets.",
  },
]
}

export function FutureSection() {
  return (
    <section
      id="future"
      className="section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6]"
    >
      <Picture
        name={cmsValue("home.future", "image_bgdarkgrid", "bg_dark_grid")}
        alt={cmsValue("home.future", "alt_copy", "")}
        className="pointer-events-none absolute inset-0 size-full scale-x-[-1] opacity-45"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--ink)_0%,rgba(10,27,51,0.88)_45%,rgba(10,27,51,0.58)_100%)]"
        aria-hidden="true"
      />

      <div className="wrap relative">
        <SectionHeading
          eyebrow={cmsValue("home.future", "eyebrow_Energy_of_Tomorrow", "Energy of Tomorrow")}
          title={[cmsValue("home.future", "text_Where_Indias_energy_is_going", "Where India's energy is going, "), cmsValue("home.future", "text_and_how_we_get_you", "and how we get you there.")]}
          lede={cmsValue("home.future", "lede_Six_shifts_that_will_reshape", "Six shifts that will reshape how India makes, stores and uses power this decade — and what Solvix offers in each.")}
          dark
        />

        {/* National targets, as a horizontal timeline. */}
        <Reveal
          className="mb-11 grid grid-cols-2 gap-y-5 border-t border-white/20 lg:grid-cols-4"
          stagger={0.08}
        >
          {cmsValue("home.future", "milestones", getMILESTONES()).map((m) => (
            <div key={m.year + m.label} className="relative pt-5.5 pr-5">
              <span
                className="absolute -top-[5px] left-0 size-[9px] rounded-full bg-sun"
                aria-hidden="true"
              />
              <b className="block font-display text-3xl font-bold text-white">{m.year}</b>
              <span className="text-[14.5px] text-[#B5C3D8]">{m.label}</span>
            </div>
          ))}
        </Reveal>

        <Reveal className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
          {cmsValue("home.future", "shifts", getSHIFTS()).map((s) => (
            <article
              key={s.n}
              className="flex flex-col gap-2.5 rounded-lg border border-white/10 bg-white/4 p-7 transition-colors duration-200 hover:border-white/25 hover:bg-white/7"
            >
              <span className="font-display text-[13px] font-semibold tracking-[0.14em] text-amber-ink">
                {s.n}
              </span>
              <h3 className="text-[22px] font-semibold text-white">{s.title}</h3>
              <p className="text-[15px] text-[#B5C3D8]">{s.body}</p>
              <p className="mt-auto border-t border-white/12 pt-3.5 text-[#DCE6F3]">
                <b className="font-semibold text-[#7FB4FF]">{cmsValue("home.future", "text_Solvix", "Solvix:")}</b> {s.solvix}
              </p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
