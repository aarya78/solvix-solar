import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { VisitorTimeline } from './VisitorTimeline'
import type { TimelineEvent } from '../api'

describe('VisitorTimeline', () => {
  it('describes views, sign-ups and submissions in plain words', () => {
    const events: TimelineEvent[] = [
      { type: 'view', at: '2026-06-02T10:00:00.000Z', path: '/tools', source: 'google', device: 'mobile' },
      { type: 'signup', at: '2026-06-01T10:00:00.000Z', email: 'asha@example.test' },
      { type: 'submission', at: '2026-05-30T10:00:00.000Z', kind: 'contact_enquiry', ref: 'ENQ-C' },
    ]
    render(<VisitorTimeline events={events} total={3} page={1} pageSize={50} onPage={vi.fn()} />)
    expect(screen.getByText('Viewed /tools')).toBeInTheDocument()
    expect(screen.getByText('Signed up as asha@example.test')).toBeInTheDocument()
    expect(screen.getByText('Sent a contact enquiry (ENQ-C)')).toBeInTheDocument()
    expect(screen.getByText('google · mobile', { exact: false })).toBeInTheDocument()
  })

  it('pages through events with Previous and Next', async () => {
    const onPage = vi.fn()
    render(<VisitorTimeline events={[{ type: 'view', at: '2026-06-02T10:00:00.000Z', path: '/', source: 'direct', device: 'desktop' }]} total={120} page={2} pageSize={50} onPage={onPage} />)
    expect(screen.getByText('120 events · page 2 of 3')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onPage).toHaveBeenCalledWith(3)
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(onPage).toHaveBeenCalledWith(1)
  })

  it('shows an empty state', () => {
    render(<VisitorTimeline events={[]} total={0} page={1} pageSize={50} onPage={vi.fn()} />)
    expect(screen.getByText('Nothing recorded yet.')).toBeInTheDocument()
  })
})
