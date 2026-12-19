import { contentDefaults, isBlockKey } from './catalog.js'

// Titles that earlier releases stored in cms_blocks. The seed is insert-only, so
// a row holding one of these would otherwise keep overriding the current default.
// Rows an editor has since changed to any other title are left alone.
const SUPERSEDED_TITLES = new Set([
  'solvix group - powering tomorrow, sustainably',
  'solar epc & energy solutions in bhilai | solvix group',
  'contact solvix group | solar epc, bhilai, chhattisgarh',
  'solar o&m & panel maintenance in bhilai | solvix group',
  'solar o&m services & maintenance in bhilai | solvix group',
  'solar & electrical service and maintenance | solvix group',
  'free lt panel designer & costing tool | solvix group',
])

const norm = (v: unknown) => (typeof v === 'string' ? v.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase() : '')

export function applySeoDefaults<T extends { key: string; value: unknown }>(rows: T[]): T[] {
  return rows.map((row) => {
    if (!row.key.startsWith('seo.') || !isBlockKey(row.key)) return row
    const title = (row.value as { title?: unknown } | null)?.title
    return SUPERSEDED_TITLES.has(norm(title)) ? { ...row, value: contentDefaults[row.key] } : row
  })
}
