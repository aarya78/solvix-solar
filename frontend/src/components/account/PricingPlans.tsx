import { cmsValue, cmsTemplate } from '@/lib/cms'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import SpotlightCard from '@/components/SpotlightCard'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PREMIUM_FEATURES, PREMIUM_PLANS, getYEARLY_SAVING, formatPrice } from '@/data/pricing'

type Plan = typeof PREMIUM_PLANS[number]

export function PricingPlans({ checkoutPreview = false }: { checkoutPreview?: boolean }) {
  const [selected, setSelected] = useState<Plan | null>(null)
  return <>
    <div className="grid gap-5 lg:grid-cols-2" aria-label={cmsValue("account.pricingPlans", "aria_label_Premium_pricing_plans", "Premium pricing plans")}>
      {cmsValue("site.pricing", "premiumPlans", PREMIUM_PLANS).map((plan) => <SpotlightCard key={plan.id} theme="light" spotlightColor="#1f6fd1" intensity={0.65} spotlightSize={360} proximity={0} flare={false} data-premium-plan={plan.id} style={{ backgroundColor: '#F5F7F8', boxShadow: 'none' }} className="flex min-w-0 flex-col gap-7 rounded-2xl border border-transparent p-0 py-7 sm:py-8">
        <CardHeader className="gap-5 px-5 sm:px-7 lg:min-h-24">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle role="heading" aria-level={3} className="font-display text-xl font-semibold text-ink">{plan.name}</CardTitle>
                {plan.id === 'yearly' && <Badge className="rounded-full bg-[#E4EDFF] text-[#2856A4] hover:bg-[#E4EDFF]">{cmsValue("account.pricingPlans", "text_Save", "Save ")}{formatPrice(getYEARLY_SAVING())}</Badge>}
              </div>
              <CardDescription className="mt-2 max-w-64 text-sm leading-relaxed text-sub">{plan.description}</CardDescription>
            </div>
            <p className="flex items-baseline gap-1.5 whitespace-nowrap font-display text-ink">
              <span className="text-[clamp(36px,3.5vw,48px)] leading-none font-bold tracking-tight">{formatPrice(plan.price)}</span>
              <span className="text-sm font-normal text-sub">{cmsValue("account.pricingPlans", "text_copy", "/")}{plan.period}</span>
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex-1 px-5 sm:px-7">
          <p className="font-display text-sm font-semibold text-blue">{cmsValue("account.pricingPlans", "text_Planned_Premium_features", "Planned Premium features")}</p>
          <p className="mt-1 text-sm text-sub">{cmsValue("account.pricingPlans", "text_The_same_Premium_roadmap_with", "The same Premium roadmap, with your preferred billing period.")}</p>
          <ul className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
            {cmsValue("site.pricing", "premiumFeatures", PREMIUM_FEATURES).map((feature) => <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#819AE0] text-white"><Check className="size-3" strokeWidth={3} aria-hidden="true" /></span>
              {feature}
            </li>)}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-sub">{plan.id === 'yearly' ? cmsTemplate("account.pricingPlans", "template_Billed_yearly_at_0_Save", "Billed yearly at {0}. Save {1} compared with 12 monthly payments.", [formatPrice(plan.price), formatPrice(getYEARLY_SAVING())]) : cmsTemplate("account.pricingPlans", "template_Billed_monthly_at_0_when", "Billed monthly at {0} when subscriptions launch.", [formatPrice(plan.price)])}</p>
        </CardContent>
        <CardFooter className="px-5 sm:px-7">
          {checkoutPreview ? <Button onClick={() => setSelected(plan)} variant={plan.id === 'yearly' ? 'default' : 'outline'} className={plan.id === 'yearly' ? 'h-11 w-full rounded-lg bg-ink text-white hover:bg-navy' : 'h-11 w-full rounded-lg bg-white'}>{cmsValue("account.pricingPlans", "text_Choose", "Choose ")}{plan.name.toLowerCase()}</Button> : <Button asChild variant={plan.id === 'yearly' ? 'default' : 'outline'} className={plan.id === 'yearly' ? 'h-11 w-full rounded-lg bg-ink text-white shadow-[0_5px_10px_-5px_rgba(10,27,51,0.5)] hover:bg-navy' : 'h-11 w-full rounded-lg bg-white'}><Link to={cmsValue("account.pricingPlans", "to_paneldesigner", "/panel-designer")} aria-label={cmsTemplate("account.pricingPlans", "template_Upgrade_Now_0_plan", "Upgrade Now: {0} plan", [plan.name])}>{cmsValue("account.pricingPlans", "text_Upgrade_Now", "Upgrade Now")}</Link></Button>}
        </CardFooter>
      </SpotlightCard>)}
    </div>
    <div className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-sub">
      <Zap className="mt-0.5 size-3.5 shrink-0 text-blue" aria-hidden="true" />
      <p>{cmsValue("account.pricingPlans", "text_Start_with_20_free_credits", "Start with 20 free credits. Premium features and checkout are coming soon. No payment or automatic subscription is activated today.")}</p>
    </div>
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{selected?.name} {cmsValue("account.pricingPlans", "text_Premium_plan", " Premium plan")}</DialogTitle>
          <DialogDescription>{selected && cmsTemplate("account.pricingPlans", "template_0_per_1", "{0} per {1}.", [formatPrice(selected.price), selected.period])} {cmsValue("account.pricingPlans", "text_Checkout_is_not_available_yet", " Checkout is not available yet. No payment will be taken and no subscription will be activated.")}</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-sub">{cmsValue("account.pricingPlans", "text_Premium_features_credit_allowances_payment", "Premium features, credit allowances, payment terms and any applicable taxes will be confirmed before purchase. You can continue using your available trial credits.")}</p>
        <Button disabled>{cmsValue("account.pricingPlans", "text_Checkout_coming_soon", "Checkout coming soon")}</Button>
        <Button variant="outline" asChild><Link to={cmsValue("account.pricingPlans", "to_tools", "/tools")}>{cmsValue("account.pricingPlans", "text_Open_trial_tools", "Open trial tools")}</Link></Button>
      </DialogContent>
    </Dialog>
  </>
}
