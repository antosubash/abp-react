'use client'

import type { CSSProperties } from 'react'
import { useState } from 'react'
import Image from 'next/image'
import { ZoomIn } from 'lucide-react'
import { AspectRatio, Skeleton } from '@nuvui/react'
import { cn } from '@/lib/utils'
import { GalleryItemProps } from './GalleryItemProps'
import './gallery-block.css'

const RATIOS: Record<NonNullable<GalleryItemProps['aspectRatio']>, number | undefined> = {
  auto: undefined,
  square: 1,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
}

/** The radius saved by default; left alone, the theme's radius is used. */
const DEFAULT_RADIUS = '8px'

export const GalleryItem = ({
  item,
  onClick,
  showCaption = true,
  aspectRatio = 'auto',
  hoverEffect = 'zoom',
  borderRadius = DEFAULT_RADIUS,
  shadow = false,
}: GalleryItemProps) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const ratio = RATIOS[aspectRatio]

  const image = ratio ? (
    <Image
      src={item.src}
      alt={item.alt}
      fill
      sizes="(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw"
      className={cn('gallery-item__image', isLoaded && 'gallery-item__image--loaded')}
      onLoad={() => setIsLoaded(true)}
    />
  ) : (
    <Image
      src={item.src}
      alt={item.alt}
      width={item.width || 800}
      height={item.height || 600}
      sizes="(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw"
      className={cn('gallery-item__image', isLoaded && 'gallery-item__image--loaded')}
      onLoad={() => setIsLoaded(true)}
    />
  )

  return (
    <figure
      className={cn(
        'gallery-item',
        `gallery-item--${hoverEffect}`,
        shadow && 'gallery-item--shadow',
        onClick && 'gallery-item--interactive'
      )}
      style={
        {
          '--gallery-item-radius':
            borderRadius && borderRadius !== DEFAULT_RADIUS ? borderRadius : undefined,
        } as CSSProperties
      }
    >
      <div className="gallery-item__frame" aria-busy={!isLoaded || undefined}>
        {ratio ? <AspectRatio ratio={ratio}>{image}</AspectRatio> : image}

        {/* Loading skeleton */}
        {!isLoaded && <Skeleton className="gallery-item__skeleton" />}

        {/* Overlay effect */}
        {hoverEffect === 'overlay' && (
          <div className="gallery-item__overlay" aria-hidden="true">
            <ZoomIn size={28} />
            <span className="gallery-item__overlay-label">View</span>
          </div>
        )}

        {/* The whole picture is the target; the button sits over it. */}
        {onClick && (
          <button
            type="button"
            className="gallery-item__button"
            onClick={() => onClick(item)}
            aria-label={`View larger: ${item.alt || item.caption || 'image'}`}
          />
        )}
      </div>

      {/* Caption */}
      {showCaption && item.caption && <figcaption className="gallery-item__caption">{item.caption}</figcaption>}
    </figure>
  )
}
