import { useLocation } from 'react-router-dom'

/** Shared navigation must send homepage section links home from standalone pages. */
export function useHomeSectionHref() {
  const { pathname } = useLocation()
  return (href: string) => pathname !== '/' && href.startsWith('#') ? `/${href}` : href
}
