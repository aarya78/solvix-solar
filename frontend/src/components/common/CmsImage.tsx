import type { ComponentProps } from 'react'
import { imageFocusStyle } from '@/lib/media'

// Preserve the original img/DOM; optional focus changes only the per-use crop.
export function CmsImage({ src, style, ...props }: ComponentProps<'img'>) {
  const focus = typeof src === 'string' ? imageFocusStyle(src) : undefined
  return <img {...props} src={src} style={focus ? { ...style, ...focus } : style} />
}
