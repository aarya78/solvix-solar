import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPageView } from '@/lib/tracking'

/** Reports page views. Sends nothing until the server confirms the visitor accepted tracking. */
export function PageViewTracker() {
  const { pathname, search } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    const referrer = first.current ? document.referrer : ''
    first.current = false
    void trackPageView(pathname, search, referrer)
  }, [pathname, search])
  return null
}
