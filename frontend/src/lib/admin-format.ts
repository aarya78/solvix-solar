import type { RequestStatus } from './admin-api'

export const activityLabels: Record<string, string> = {
  'request.status_changed': 'Request status updated',
  'admin.user_created': 'Admin user added',
  'content.saved': 'Content block saved',
  'news.saved': 'News item saved',
  'calculator.saved': 'Calculation saved',
}

export const statuses: RequestStatus[] = ['new', 'contacted', 'scheduled', 'closed', 'spam']
export const kindLabels = {
  service: 'Service request',
  investor: 'Investor & partner',
  enquiry: 'Contact enquiry',
}
export const dateTime = (value: string) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  )
export const label = (value: string) =>
  value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_.]/g, ' ')
    .replace(/^\w/, (s) => s.toUpperCase())
