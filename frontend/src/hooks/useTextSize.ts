import { useCallback, useEffect, useState } from 'react'

export const TEXT_SCALES = [0.92, 1, 1.1] as const
export type TextScale = (typeof TEXT_SCALES)[number]

const STORAGE_KEY = 'svx:text-scale'
const BASE_FONT_PX = 16

function readStored(): TextScale {
  try {
    const raw = Number(localStorage.getItem(STORAGE_KEY))
    const match = TEXT_SCALES.find((s) => s === raw)
    if (match) return match
  } catch {
    // Private mode or blocked storage — fall through to the default.
  }
  return 1
}

/**
 * Drives the A- / A / A+ control in the header.
 *
 * Scales the root font size rather than using CSS zoom, so every rem-based
 * Tailwind size scales with it and layout stays intact.
 */
export function useTextSize() {
  const [scale, setScaleState] = useState<TextScale>(1)

  // Read the stored preference after mount so SSR/hydration stays consistent.
  useEffect(() => {
    setScaleState(readStored())
  }, [])

  useEffect(() => {
    document.documentElement.style.fontSize = `${BASE_FONT_PX * scale}px`
  }, [scale])

  const setScale = useCallback((next: TextScale) => {
    setScaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // Preference just won't persist; the page still responds.
    }
  }, [])

  return { scale, setScale }
}
