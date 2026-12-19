import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ServicesIntro } from './ServicesIntro'

describe('ServicesIntro', () => {
  it('has one H1 with the primary keyword and only claims services the site already lists', () => {
    const { container } = render(<MemoryRouter><ServicesIntro /></MemoryRouter>)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/Solar O&M services/i)
    expect(container.textContent).not.toMatch(/thermograph|asset management|commissioning|inspection|monitoring|guarantee/i)
    expect(container.querySelector('a[href="#service-request"]')).not.toBeNull()
  })
})
