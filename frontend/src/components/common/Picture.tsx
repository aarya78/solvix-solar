import { cn } from '@/lib/utils'
import { CmsImage } from './CmsImage'

type Props = {
  /** Base name under /assets/web, without extension, e.g. "scene_solar". */
  name: string
  alt: string
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  /** Set on the one image that is likely to be the largest contentful paint. */
  priority?: boolean
  sizes?: string
}

/**
 * Serves the optimized photo set written by scripts/optimize-photos.mjs:
 * AVIF first, then WebP, with a JPEG fallback for older browsers.
 */
export function Picture({
  name,
  alt,
  className,
  imgClassName,
  loading = 'lazy',
  priority = false,
  sizes,
}: Props) {
  const base = `/assets/web/${name}`
  const direct = /^(?:\/|https?:\/\/)/.test(name)

  return (
    <picture className={className}>
      {!direct && <source srcSet={`${base}.avif`} type="image/avif" sizes={sizes} />}
      {!direct && <source srcSet={`${base}.webp`} type="image/webp" sizes={sizes} />}
      <CmsImage
        src={direct ? name : `${base}.jpg`}
        alt={alt}
        loading={priority ? 'eager' : loading}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : undefined}
        className={cn("size-full object-cover", imgClassName)}
      />
    </picture>
  )
}
