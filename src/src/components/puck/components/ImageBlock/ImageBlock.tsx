'use client'

import { blockStyle } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { AspectRatio } from '@nuvui/react'
import { ImageOff } from 'lucide-react'
import Image from 'next/image'
import { ImageBlockProps } from './ImageBlockProps'
import './image-block.css'

/** A picture, held to the width and height the editor set so the page doesn't jump while it loads. */
export const ImageBlock = ({
  src,
  alt,
  width = 800,
  height = 600,
  alignment = 'center',
  rounded = false,
  shadow = false,
  maxWidth = '100%',
  padding = '16px',
}: ImageBlockProps) => {
  const safeWidth = Number(width) > 0 ? Number(width) : 800
  const safeHeight = Number(height) > 0 ? Number(height) : 600
  const source = typeof src === 'string' ? src.trim() : ''

  return (
    <figure
      className={cn(
        'puck-image',
        `puck-image--align-${alignment}`,
        rounded && 'puck-image--rounded',
        shadow && 'puck-image--shadow'
      )}
      style={blockStyle({ padding })}
    >
      <div
        className="puck-image__frame"
        style={blockStyle({
          inlineSize: `${safeWidth}px`,
          maxInlineSize: maxWidth ? `min(${maxWidth}, 100%)` : undefined,
        })}
      >
        <AspectRatio ratio={safeWidth / safeHeight} className="puck-image__ratio">
          {source ? (
            <Image
              src={source}
              alt={alt ?? ''}
              width={safeWidth}
              height={safeHeight}
              sizes={`(max-width: ${safeWidth}px) 100vw, ${safeWidth}px`}
            />
          ) : (
            <div className="puck-image__placeholder" role="img" aria-label="No image selected">
              <ImageOff size={28} aria-hidden />
              <span className="text-sm">Add an image URL</span>
            </div>
          )}
        </AspectRatio>
      </div>
    </figure>
  )
}
