export const PREMIUM_PLANS = [
  { id: 'monthly', name: 'Monthly', price: 1299, period: 'month', description: 'A shorter commitment for your next project.' },
  { id: 'yearly', name: 'Yearly', price: 14999, period: 'year', description: 'Plan ahead for a full year of projects.' },
] as const

export const YEARLY_SAVING = PREMIUM_PLANS[0].price * 12 - PREMIUM_PLANS[1].price

export const PREMIUM_FEATURES = [
  'Automatic SLD & GA drawings',
  'Sheet cutting plans & offcuts',
  'Detailed BOM & Excel exports',
  'Branded PDF quotations',
  'Panel templates & customer lists',
  'Team workspaces',
] as const

export const formatPrice = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
