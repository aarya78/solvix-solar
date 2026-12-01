import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PREMIUM_FEATURES, PREMIUM_PLANS, YEARLY_SAVING, formatPrice } from '@/data/pricing'

type Plan = (typeof PREMIUM_PLANS)[number]

export function PricingPlans({ checkoutPreview = false }: { checkoutPreview?: boolean }) {
  const [selected, setSelected] = useState<Plan | null>(null)
  return <>
    <div className="grid gap-5 lg:grid-cols-2" aria-label="Premium pricing plans">
      {PREMIUM_PLANS.map((plan) => <Card key={plan.id} className="min-w-0 gap-7 rounded-2xl border-transparent bg-[#F5F7F8] py-7 shadow-none sm:py-8">
        <CardHeader className="gap-5 px-5 sm:px-7 lg:min-h-24">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle role="heading" aria-level={3} className="font-display text-xl font-semibold text-ink">{plan.name}</CardTitle>
                {plan.id === 'yearly' && <Badge className="rounded-full bg-[#E4EDFF] text-[#2856A4] hover:bg-[#E4EDFF]">Save {formatPrice(YEARLY_SAVING)}</Badge>}
              </div>
              <CardDescription className="mt-2 max-w-64 text-sm leading-relaxed text-sub">{plan.description}</CardDescription>
            </div>
            <p className="flex items-baseline gap-1.5 whitespace-nowrap font-display text-ink">
              <span className="text-[clamp(36px,3.5vw,48px)] leading-none font-bold tracking-tight">{formatPrice(plan.price)}</span>
              <span className="text-sm font-normal text-sub">/{plan.period}</span>
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex-1 px-5 sm:px-7">
          <p className="font-display text-sm font-semibold text-blue">Planned Premium features</p>
          <p className="mt-1 text-sm text-sub">The same Premium roadmap, with your preferred billing period.</p>
          <ul className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
            {PREMIUM_FEATURES.map((feature) => <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#819AE0] text-white"><Check className="size-3" strokeWidth={3} aria-hidden="true" /></span>
              {feature}
            </li>)}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-sub">{plan.id === 'yearly' ? `Billed yearly at ${formatPrice(plan.price)}. Save ${formatPrice(YEARLY_SAVING)} compared with 12 monthly payments.` : `Billed monthly at ${formatPrice(plan.price)} when subscriptions launch.`}</p>
        </CardContent>
        <CardFooter className="px-5 sm:px-7">
          {checkoutPreview ? <Button onClick={() => setSelected(plan)} variant={plan.id === 'yearly' ? 'default' : 'outline'} className={plan.id === 'yearly' ? 'h-11 w-full rounded-lg bg-ink text-white hover:bg-navy' : 'h-11 w-full rounded-lg bg-white'}>Choose {plan.name.toLowerCase()}</Button> : <Button asChild variant={plan.id === 'yearly' ? 'default' : 'outline'} className={plan.id === 'yearly' ? 'h-11 w-full rounded-lg bg-ink text-white shadow-[0_5px_10px_-5px_rgba(10,27,51,0.5)] hover:bg-navy' : 'h-11 w-full rounded-lg bg-white'}><Link to="/panel-designer" aria-label={`Upgrade Now: ${plan.name} plan`}>Upgrade Now</Link></Button>}
        </CardFooter>
      </Card>)}
    </div>
    <div className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-sub">
      <Zap className="mt-0.5 size-3.5 shrink-0 text-blue" aria-hidden="true" />
      <p>Start with 20 free credits. Premium features and checkout are coming soon. No payment or automatic subscription is activated today.</p>
    </div>
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{selected?.name} Premium plan</DialogTitle>
          <DialogDescription>{selected && `${formatPrice(selected.price)} per ${selected.period}.`} Checkout is not available yet. No payment will be taken and no subscription will be activated.</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-sub">Premium features, credit allowances, payment terms and any applicable taxes will be confirmed before purchase. You can continue using your available trial credits.</p>
        <Button disabled>Checkout coming soon</Button>
        <Button variant="outline" asChild><Link to="/tools">Open trial tools</Link></Button>
      </DialogContent>
    </Dialog>
  </>
}
