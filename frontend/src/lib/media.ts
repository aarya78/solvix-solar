export type ImageFocus = { x: number; y: number }
export function imageFocus(src: string): ImageFocus | null {
  try {
    const url = new URL(src, 'https://media.invalid')
    const x = url.searchParams.get('focusX'),
      y = url.searchParams.get('focusY')
    if (x === null || y === null || !x.trim() || !y.trim()) return null
    const point = { x: Number(x), y: Number(y) }
    return Object.values(point).every(
      (value) => Number.isFinite(value) && value >= 0 && value <= 100,
    )
      ? point
      : null
  } catch {
    return null
  }
}
export function imageFocusStyle(src: string) {
  const point = imageFocus(src)
  return point ? { objectPosition: `${point.x}% ${point.y}%` } : undefined
}
export function withImageFocus(src: string, point: ImageFocus | null): string {
  const url = new URL(src, 'https://media.invalid')
  if (point) {
    url.searchParams.set('focusX', String(Math.max(0, Math.min(100, point.x))))
    url.searchParams.set('focusY', String(Math.max(0, Math.min(100, point.y))))
  } else {
    url.searchParams.delete('focusX')
    url.searchParams.delete('focusY')
  }
  return /^https?:\/\//.test(src) ? url.href : url.pathname + url.search + url.hash
}
