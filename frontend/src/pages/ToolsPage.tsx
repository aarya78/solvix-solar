import { cmsValue } from '@/lib/cms'
import { lazy, Suspense, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calculator, PanelsTopLeft } from 'lucide-react'
import { ToolAccess } from '@/components/account/ToolAccess'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAccount } from '@/hooks/useAccount'
import { AccountMenu } from '@/components/account/AccountMenu'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

const CalculatorSection = lazy(() => import('@/components/sections/CalculatorSection').then((m) => ({ default: m.CalculatorSection })))
const PanelDesignerSection = lazy(() => import('@/components/sections/PanelDesignerSection').then((m) => ({ default: m.PanelDesignerSection })))

export default function ToolsPage() {
  useSmoothScroll(0)
  const account = useAccount()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState(() => params.get('tab') === 'panel-designer' ? 'panel-designer' : 'calculator')
  if (!account.isPending && !account.isError && !account.data) {
    return <Navigate to={tab === 'panel-designer' ? '/login?tool=panel-designer' : '/login'} replace />
  }

  return <main className="min-h-screen bg-soft px-4 py-6 sm:px-8 sm:py-10">
    <div className="mx-auto max-w-7xl">
      <header className="mb-7 border-b border-line pb-5">
        <nav aria-label={cmsValue("tools.page", "aria_label_Workspace", "Workspace")} className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" asChild className="gap-2 bg-white"><Link to={cmsValue("tools.page", "to_copy", "/")}><ArrowLeft className="size-4" aria-hidden="true" />{cmsValue("tools.page", "text_Back", "Back")}</Link></Button>
          <div className="flex items-center gap-2"><Button variant="outline" asChild><Link to={cmsValue("tools.page", "to_subscription", "/subscription")}>{cmsValue("tools.page", "text_Your_plan", "Your plan")}</Link></Button><AccountMenu /></div>
        </nav>
      </header>
      <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{cmsValue("tools.page", "text_Your_engineering_workspace", "Your engineering workspace")}</h1>
      <p className="mt-3 mb-6 max-w-2xl text-sub">{cmsValue("tools.page", "text_Plan_renewable_energy_systems_or", "Plan renewable energy systems or price an electrical panel. Both tools share your trial credits.")}</p>
      <ToolAccess>
        <Tabs value={tab} onValueChange={(value) => { setTab(value); setParams({ tab: value }, { replace: true }) }} className="gap-5">
          <TabsList aria-label={cmsValue("tools.page", "aria_label_Engineering_tools", "Engineering tools")} className="grid w-full grid-cols-2 gap-1 border border-line bg-white p-1 group-data-[orientation=horizontal]/tabs:h-auto sm:w-fit">
            <TabsTrigger value="calculator" className="h-auto gap-2 px-3 py-3 whitespace-normal data-[state=active]:bg-ink data-[state=active]:text-white sm:px-6">
              <Calculator className="hidden size-4 sm:block" aria-hidden="true" />{cmsValue("tools.page", "text_Solar_Wind_Storage", "Solar, Wind & Storage")}</TabsTrigger>
            <TabsTrigger value="panel-designer" className="h-auto gap-2 px-3 py-3 whitespace-normal data-[state=active]:bg-ink data-[state=active]:text-white sm:px-6">
              <PanelsTopLeft className="hidden size-4 sm:block" aria-hidden="true" />{cmsValue("tools.page", "text_Panel_Designer_Basic", "Panel Designer Basic")}</TabsTrigger>
          </TabsList>
          <TabsContent value="calculator" forceMount className="data-[state=inactive]:hidden">
            <Card className="border-line shadow-none">
              <CardHeader>
                <CardTitle role="heading" aria-level={2} className="font-display text-2xl text-ink">{cmsValue("tools.page", "text_Solar_Wind_Storage_Calculator", "Solar, Wind & Storage Calculator")}</CardTitle>
                <CardDescription>{cmsValue("tools.page", "text_Estimate_system_size_generation_savings", "Estimate system size, generation, savings and recommended battery storage. Each submitted calculation uses 5 credits.")}</CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6"><Suspense fallback={<Skeleton className="h-80 w-full" aria-label={cmsValue("tools.page", "aria_label_Loading_calculators", "Loading calculators")} />}><CalculatorSection /></Suspense></CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="panel-designer" forceMount className="data-[state=inactive]:hidden">
            <Card className="border-line shadow-none">
              <CardHeader>
                <p className="text-sm font-medium text-blue">{cmsValue("tools.page", "text_Electrical_Capex_Free_trial", "Electrical Capex · Free trial")}</p>
                <CardTitle role="heading" aria-level={2} className="font-display text-2xl text-ink">{cmsValue("tools.page", "text_Solvix_Panel_Designer_Basic", "Solvix Panel Designer Basic")}</CardTitle>
                <CardDescription>{cmsValue("tools.page", "text_Size_an_LT_panel_estimate", "Size an LT panel, estimate sheet weight and fabrication cost, and get a suggested incomer and busbar. Each submitted design uses 5 credits.")}</CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6"><Suspense fallback={<Skeleton className="h-80 w-full" aria-label={cmsValue("tools.page", "aria_label_Loading_Panel_Designer", "Loading Panel Designer")} />}><PanelDesignerSection /></Suspense></CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </ToolAccess>
    </div>
  </main>
}
