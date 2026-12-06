import { describe, expect, it } from 'vitest'
import { breadcrumbsFor, navGroups, visibleGroups } from './navigation'

describe('admin navigation', () => {
  it('lists the requested sections and links in order', () => {
    expect(navGroups.map((group) => [group.label, group.items.map((item) => item.to)])).toEqual([
      ['Users', ['/admin/users/registered', '/admin/users/leads', '/admin/users/visitors']],
      ['Dashboard and reports', ['/admin', '/admin/reports', '/admin/requests']],
      ['Website editor', ['/admin/content', '/admin/news']],
      ['Calculator', ['/admin/calculator/values', '/admin/calculator', '/admin/panels']],
      ['Administration', ['/admin/team']],
    ])
  })

  it('hides admin-only items from editors', () => {
    const editorItems = visibleGroups('editor').flatMap((group) => group.items.map((item) => item.to))
    const adminItems = visibleGroups('admin').flatMap((group) => group.items.map((item) => item.to))
    expect(editorItems).not.toContain('/admin/team')
    expect(adminItems).toContain('/admin/team')
    expect(visibleGroups('editor').map((group) => group.label)).not.toContain('Administration')
  })

  it('builds breadcrumbs with links only for pages that exist', () => {
    expect(breadcrumbsFor('/admin')).toEqual([{ label: 'Dashboard' }])
    expect(breadcrumbsFor('/admin/content/hero.slides')).toEqual([
      { label: 'Dashboard', href: '/admin' },
      { label: 'Sections', href: '/admin/content' },
      { label: 'hero.slides', href: undefined },
    ])
    expect(breadcrumbsFor('/admin/users/leads')).toEqual([
      { label: 'Dashboard', href: '/admin' },
      { label: 'Users', href: undefined },
      { label: 'Enquiries', href: undefined },
    ])
  })
})
