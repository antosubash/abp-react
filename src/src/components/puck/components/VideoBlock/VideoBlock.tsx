'use client'

import { blockStyle } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { AspectRatio } from '@nuvui/react'
import { Clapperboard } from 'lucide-react'
import type { ReactNode } from 'react'
import { VideoBlockProps } from './VideoBlockProps'
import './video-block.css'

/** The height the block always shipped with. Left as is, the frame keeps a 16:9 shape at any width. */
const RESPONSIVE_HEIGHT = '400px'

/** Accepts a bare id or a full YouTube / Vimeo address, and returns the id. */
const videoId = (src: string, type: 'youtube' | 'vimeo') => {
  const value = src.trim()
  if (type === 'youtube') {
    const match = value.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/)
    return match?.[1] ?? value
  }
  const match = value.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return match?.[1] ?? value
}

/** A video file, or a YouTube or Vimeo embed. */
export const VideoBlock = ({
  src,
  type = 'video',
  width = '100%',
  height = '400px',
  alignment = 'center',
  autoplay = false,
  controls = true,
  loop = false,
  muted = false,
  poster,
  padding = '16px',
}: VideoBlockProps) => {
  const source = typeof src === 'string' ? src.trim() : ''
  const responsive = !height || height.trim() === RESPONSIVE_HEIGHT || height.trim() === 'auto'

  let media: ReactNode
  if (!source) {
    media = (
      <div className="puck-video__placeholder" role="img" aria-label="No video selected">
        <Clapperboard size={28} aria-hidden />
        <span className="text-sm">Add a video URL or id</span>
      </div>
    )
  } else if (type === 'youtube' || type === 'vimeo') {
    const id = encodeURIComponent(videoId(source, type))
    const flags = (on: boolean) => (on ? 1 : 0)
    const embedUrl =
      type === 'youtube'
        ? `https://www.youtube.com/embed/${id}?autoplay=${flags(autoplay)}&controls=${flags(controls)}&loop=${flags(loop)}&mute=${flags(muted)}`
        : `https://player.vimeo.com/video/${id}?autoplay=${flags(autoplay)}&controls=${flags(controls)}&loop=${flags(loop)}&muted=${flags(muted)}`
    media = (
      <iframe
        className="puck-video__media"
        src={embedUrl}
        title={type === 'youtube' ? 'YouTube video' : 'Vimeo video'}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    )
  } else {
    media = (
      <video
        className="puck-video__media"
        src={source}
        controls={controls}
        autoPlay={autoplay}
        loop={loop}
        muted={muted}
        playsInline
        poster={poster || undefined}
      >
        Your browser does not support the video tag.
      </video>
    )
  }

  return (
    <div className={cn('puck-video', `puck-video--align-${alignment}`)} style={blockStyle({ padding })}>
      <div
        className="puck-video__frame"
        style={blockStyle({
          inlineSize: width,
          blockSize: responsive ? undefined : height,
        })}
      >
        {responsive ? (
          <AspectRatio ratio={16 / 9} className="puck-video__ratio">
            {media}
          </AspectRatio>
        ) : (
          media
        )}
      </div>
    </div>
  )
}
