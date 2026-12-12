'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Spinner,
} from '@nuvui/react'
import { cn } from '@/lib/utils'
import { LightboxProps } from './LightboxProps'
import './gallery-block.css'

export const Lightbox = ({
  isOpen,
  onClose,
  images,
  currentIndex,
  onNavigate,
  theme = 'light',
}: LightboxProps) => {
  // The address of the picture that has finished loading.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)

  const currentImage = images[currentIndex]
  const isLoaded = loadedSrc === currentImage?.src
  const hasPrevious = currentIndex > 0
  const hasNext = currentIndex < images.length - 1

  // The dialog closes on Escape and locks the page's scroll by itself.
  // The arrow keys move between pictures.
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          onNavigate(Math.max(0, currentIndex - 1))
          break
        case 'ArrowRight':
          e.preventDefault()
          onNavigate(Math.min(images.length - 1, currentIndex + 1))
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, currentIndex, images.length, onNavigate])

  if (!currentImage) return null

  const title = currentImage.caption || currentImage.alt || `Image ${currentIndex + 1}`

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        size="lg"
        className="gallery-lightbox"
        // "dark" keeps the viewer dark on a light page; "light" follows the site.
        data-theme={theme === 'dark' ? 'dark' : undefined}
      >
        <DialogHeader>
          <DialogTitle className="gallery-lightbox__title">{title}</DialogTitle>
          <DialogDescription>
            Image {currentIndex + 1} of {images.length}
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="gallery-lightbox__body">
          <div className="gallery-lightbox__stage" aria-busy={!isLoaded || undefined}>
            <Image
              key={currentImage.src}
              src={currentImage.src}
              alt={currentImage.alt}
              width={currentImage.width || 1200}
              height={currentImage.height || 800}
              sizes="(min-width: 64rem) 72rem, 100vw"
              className={cn('gallery-lightbox__image', isLoaded && 'gallery-lightbox__image--loaded')}
              onLoad={() => setLoadedSrc(currentImage.src)}
              priority
            />

            {/* Loading indicator */}
            {!isLoaded && <Spinner size="lg" label="Loading image" className="gallery-lightbox__spinner" />}

            {/* Navigation buttons */}
            {hasPrevious && (
              <Button
                intent="secondary"
                className="gallery-lightbox__nav gallery-lightbox__nav--previous"
                onClick={() => onNavigate(currentIndex - 1)}
                aria-label="Previous image"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </Button>
            )}

            {hasNext && (
              <Button
                intent="secondary"
                className="gallery-lightbox__nav gallery-lightbox__nav--next"
                onClick={() => onNavigate(currentIndex + 1)}
                aria-label="Next image"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </Button>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="gallery-lightbox__thumbnails" role="group" aria-label="All images">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => onNavigate(index)}
                  className="gallery-lightbox__thumbnail"
                  aria-label={
                    image.alt || image.caption
                      ? `Show image ${index + 1}: ${image.alt || image.caption}`
                      : `Show image ${index + 1}`
                  }
                  aria-current={index === currentIndex ? 'true' : undefined}
                >
                  <Image src={image.thumbnail || image.src} alt="" width={64} height={64} />
                </button>
              ))}
            </div>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
