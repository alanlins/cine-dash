import { useState } from 'react'
import { getImageUrl, type ImageSize } from '@/lib/api'

interface TmdbImageProps {
  path: string | null | undefined
  size: ImageSize
  alt: string
  className?: string
  fallbackText: string
  fallbackClassName?: string
  eager?: boolean
}

/** TMDB image with a placeholder when there is no path or the CDN fails/times out. */
export function TmdbImage({ path, size, alt, className, fallbackText, fallbackClassName, eager }: TmdbImageProps) {
  const url = getImageUrl(path, size)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!url || failedUrl === url) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-slate-700 text-center text-xs text-slate-400 ${fallbackClassName ?? className ?? ''}`}
      >
        {fallbackText}
      </div>
    )
  }

  return (
    <img
      src={url}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedUrl(url)}
      className={className}
    />
  )
}
