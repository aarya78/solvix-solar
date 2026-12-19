import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Counter, SeoPreview, slugify } from '@/admin/pages/ArticleFormParts'
import { ArticleBody } from './ArticleBody'
import { ArticleCard } from './ArticleCard'

const base = { id: '1', title: 'T', description: 'D', category: 'solar', imageUrl: '/assets/solar1.jpg', publishedAt: null }

describe('ArticleBody', () => {
  it('renders headings and safe links, and never injects HTML or script', () => {
    const { container } = render(<MemoryRouter><ArticleBody markdown={'## Heading\n\n<script>window.hacked=1</script> [x](javascript:alert(1)) [ok](https://example.org) [in](/contact)\n\n- a\n- b'} /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 2, name: 'Heading' })).toBeTruthy()
    expect(container.querySelector('script')).toBeNull()
    expect(container.innerHTML).not.toMatch(/javascript:/i)
    expect(container.querySelector('a[href="https://example.org"]')?.getAttribute('rel')).toContain('noopener')
    expect(container.querySelector('a[href="/contact"]')).not.toBeNull()
    expect(container.querySelectorAll('li')).toHaveLength(2)
    expect((window as unknown as { hacked?: number }).hacked).toBeUndefined()
  })
})

describe('ArticleCard', () => {
  it('links full articles to /news/:slug and keeps external cards opening their source', () => {
    const { container, rerender } = render(<MemoryRouter><ArticleCard article={{ ...base, sourceUrl: null, slug: 'my-post' }} /></MemoryRouter>)
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/news/my-post')
    expect(container.querySelector('a')?.getAttribute('target')).toBeNull()
    rerender(<MemoryRouter><ArticleCard article={{ ...base, sourceUrl: 'https://news.example/a', slug: null }} /></MemoryRouter>)
    expect(container.querySelector('a')?.getAttribute('href')).toBe('https://news.example/a')
    expect(container.querySelector('a')?.getAttribute('target')).toBe('_blank')
    rerender(<MemoryRouter><ArticleCard article={{ ...base, sourceUrl: null, slug: null }} /></MemoryRouter>)
    expect(container.querySelector('a')).toBeNull()
  })
})

describe('admin article helpers', () => {
  it('generates URL-friendly slugs', () => {
    expect(slugify('Rooftop vs Ground-Mounted Solar Systems')).toBe('rooftop-vs-ground-mounted-solar-systems')
    expect(slugify('  PM Surya Ghar: Eligibility & Guide! ')).toBe('pm-surya-ghar-eligibility-and-guide')
  })
  it('shows character guidance and a search preview', () => {
    render(<><Counter value={'x'.repeat(65)} max={70} recommended={60} /><SeoPreview title="Title" description="Desc" slug="my-post" /></>)
    expect(screen.getByText(/65 \/ 60 recommended \(max 70\)/)).toBeTruthy()
    expect(screen.getByText(/solvixgroup.in › news › my-post/)).toBeTruthy()
  })
})
