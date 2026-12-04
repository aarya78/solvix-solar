import { cmsValue } from '@/lib/cms'
export const PREMIUM_PLANS = [
  { id: 'monthly', name: 'Monthly', price: 1299, period: 'month', description: 'A shorter commitment for your next project.' },
  { id: 'yearly', name: 'Yearly', price: 14999, period: 'year', description: 'Plan ahead for a full year of projects.' },
] as const

export function getYEARLY_SAVING() { const plans = cmsValue('site.pricing', 'premiumPlans', PREMIUM_PLANS); return (plans.find(p => p.id === 'monthly')?.price ?? 1299) * 12 - (plans.find(p => p.id === 'yearly')?.price ?? 14999) }

export const PREMIUM_FEATURES = [
  'Automatic SLD & GA drawings',
  'Sheet cutting plans & offcuts',
  'Detailed BOM & Excel exports',
  'Branded PDF quotations',
  'Panel templates & customer lists',
  'Team workspaces',
] as const

export const formatPrice = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
