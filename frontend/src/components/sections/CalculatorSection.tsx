import { BatteryPanel } from '@/components/calculator/BatteryPanel'
import { SolarPanel } from '@/components/calculator/SolarPanel'
import { WindPanel } from '@/components/calculator/WindPanel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const TABS = [
  { id: 'solar', label: 'Solar & BESS' },
  { id: 'wind', label: 'Wind turbine' },
  { id: 'battery', label: 'Battery backup' },
] as const

export function CalculatorSection() {

  return (
    <div id="calculator">
          <Tabs defaultValue="solar">
            <TabsList aria-label="Calculator type" className="mb-5.5 flex max-w-full flex-wrap justify-start gap-1 rounded-xl border border-line bg-white p-1 group-data-[orientation=horizontal]/tabs:h-auto sm:w-fit">
              {TABS.map((t) => <TabsTrigger key={t.id} value={t.id} className="h-auto rounded-lg px-3 py-2.5 font-display text-sm font-semibold data-[state=active]:bg-ink data-[state=active]:text-white sm:px-5">{t.label}</TabsTrigger>)}
            </TabsList>
            <TabsContent value="solar"><SolarPanel /></TabsContent>
            <TabsContent value="wind"><WindPanel /></TabsContent>
            <TabsContent value="battery"><BatteryPanel /></TabsContent>
          </Tabs>
    </div>
  )
}
