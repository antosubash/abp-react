'use client'

import type { CSSProperties } from 'react'
import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@nuvui/react'
import { cn } from '@/lib/utils'
import { GalleryBlockProps } from './GalleryBlockProps'
import { GalleryItem } from './GalleryItem'
import { Lightbox } from './Lightbox'
import type { GalleryItem as GalleryItemType } from './GalleryItemProps'
import './gallery-block.css'

/** Columns are whole numbers within the range each field allows. */
const clampColumns = (value: number | undefined, fallback: number, max: number) => {
  const n = Math.round(Number(value))
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : fallback
}

export const GalleryBlock = ({
  layout = 'grid',
  columns = 3,
  gap = '16px',
  padding = '16px',
  images = [],
  borderRadius = '8px',
  shadow = false,
  hoverEffect = 'zoom',
  lightbox = true,
  lightboxTheme = 'light',
  showCaptions = true,
  mobileColumns = 1,
  tabletColumns = 2,
  aspectRatio = 'auto',
}: GalleryBlockProps) => {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const handleImageClick = (item: GalleryItemType) => {
    const index = images.findIndex((img) => img.id === item.id)
    setCurrentImageIndex(index >= 0 ? index : 0)
    setLightboxOpen(true)
  }

  // Pictures open in the lightbox only when it's turned on.
  const onItemClick = lightbox ? handleImageClick : undefined

  // Values the editor chose go in as variables; the stylesheet does the rest.
  const blockStyle = {
    padding,
    '--gallery-block-gap': gap,
    '--gallery-block-columns-mobile': clampColumns(mobileColumns, 1, 3),
    '--gallery-block-columns-tablet': clampColumns(tabletColumns, 2, 4),
    '--gallery-block-columns-desktop': clampColumns(columns, 3, 6),
  } as CSSProperties

  const itemProps = {
    onClick: onItemClick,
    showCaption: showCaptions,
    aspectRatio,
    hoverEffect,
    borderRadius,
    shadow,
  }

  const renderGridLayout = () => (
    <div className="gallery-block__grid">
      {images.map((item) => (
        <GalleryItem key={item.id} item={item} {...itemProps} />
      ))}
    </div>
  )

  const renderMasonryLayout = () => (
    <div className="gallery-block__masonry">
      {images.map((item) => (
        <div key={item.id} className="gallery-block__masonry-item">
          <GalleryItem item={item} {...itemProps} />
        </div>
      ))}
    </div>
  )

  // A row of pictures that slides sideways, several in view.
  const renderCarouselLayout = () => (
    <Carousel aria-label="Image gallery" className="gallery-block__carousel" options={{ align: 'start' }}>
      <CarouselContent>
        {images.map((item) => (
          <CarouselItem key={item.id}>
            <GalleryItem item={item} {...itemProps} />
          </CarouselItem>
        ))}
      </CarouselContent>
      {images.length > 1 && (
        <div className="gallery-block__controls">
          <CarouselDots className="gallery-block__dots" />
          <div className="gallery-block__arrows">
            <CarouselPrevious aria-label="Previous images" />
            <CarouselNext aria-label="Next images" />
          </div>
        </div>
      )}
    </Carousel>
  )

  // One large picture at a time.
  const renderSlideshowLayout = () => (
    <Carousel
      aria-label="Image slideshow"
      className="gallery-block__slideshow"
      index={currentImageIndex}
      onIndexChange={setCurrentImageIndex}
    >
      <CarouselContent>
        {images.map((item) => (
          <CarouselItem key={item.id}>
            <GalleryItem item={item} {...itemProps} />
          </CarouselItem>
        ))}
      </CarouselContent>
      {images.length > 1 && (
        <div className="gallery-block__controls">
          <CarouselPrevious aria-label="Previous image" />
          <CarouselDots className="gallery-block__dots" />
          <CarouselNext aria-label="Next image" />
        </div>
      )}
    </Carousel>
  )

  const renderListLayout = () => (
    <ul className="gallery-block__list">
      {images.map((item) => (
        <li key={item.id} className="gallery-block__row">
          <div className="gallery-block__thumb">
            <GalleryItem {...itemProps} item={item} showCaption={false} aspectRatio="square" />
          </div>
          {showCaptions && item.caption && (
            <div className="gallery-block__row-text">
              <p className="gallery-block__row-caption">{item.caption}</p>
              {item.alt && item.alt !== item.caption && <p className="gallery-block__row-alt">{item.alt}</p>}
            </div>
          )}
        </li>
      ))}
    </ul>
  )

  const renderLayout = () => {
    switch (layout) {
      case 'masonry':
        return renderMasonryLayout()
      case 'carousel':
        return renderCarouselLayout()
      case 'slideshow':
        return renderSlideshowLayout()
      case 'list':
        return renderListLayout()
      default:
        return renderGridLayout()
    }
  }

  if (!images || images.length === 0) {
    return (
      <div className="gallery-block" style={blockStyle}>
        <Empty>
          <EmptyMedia>
            <ImageOff size={22} aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No images to display</EmptyTitle>
          <EmptyDescription>Add images in the block&apos;s settings to build this gallery.</EmptyDescription>
        </Empty>
      </div>
    )
  }

  return (
    <div className={cn('gallery-block', `gallery-block--${layout}`)} style={blockStyle}>
      {renderLayout()}

      {lightbox && (
        <Lightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={images}
          currentIndex={currentImageIndex}
          onNavigate={setCurrentImageIndex}
          theme={lightboxTheme}
        />
      )}
    </div>
  )
}
