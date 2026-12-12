'use client'

import type { CSSProperties } from 'react'
import Image from 'next/image'
import { ArrowRight, Images } from 'lucide-react'
import {
  Button,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPlayPause,
  CarouselPrevious,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@nuvui/react'
import { cn } from '@/lib/utils'
import { CarouselBlockProps, CarouselSlide } from './CarouselBlockProps'
import { CarouselBlockDefaults } from './CarouselBlockDefaults'
import './carousel-block.css'

const BREAKPOINTS = ['mobile', 'tablet', 'desktop'] as const

/**
 * An editor's own value, or undefined when it's still the saved default.
 * Left at the default, the block's stylesheet supplies a themed equivalent.
 */
const custom = (value: string | undefined, fallback: string | undefined) =>
  value && value.trim() !== '' && value !== fallback ? value : undefined

export const CarouselBlock = ({
  slides = CarouselBlockDefaults.slides,
  autoPlay = CarouselBlockDefaults.autoPlay,
  autoPlayInterval = CarouselBlockDefaults.autoPlayInterval,
  showArrows = CarouselBlockDefaults.showArrows,
  showDots = CarouselBlockDefaults.showDots,
  loop = CarouselBlockDefaults.loop,
  // `pauseOnHover` is kept in the saved props, but nuvui's carousel always
  // waits while the pointer is over it, so there's nothing to pass on.
  height = CarouselBlockDefaults.height,
  width = CarouselBlockDefaults.width,
  maxWidth = CarouselBlockDefaults.maxWidth,
  padding = CarouselBlockDefaults.padding,
  borderRadius = CarouselBlockDefaults.borderRadius,
  shadow = CarouselBlockDefaults.shadow,
  arrowColor = CarouselBlockDefaults.arrowColor,
  arrowBackgroundColor = CarouselBlockDefaults.arrowBackgroundColor,
  dotColor = CarouselBlockDefaults.dotColor,
  dotActiveColor = CarouselBlockDefaults.dotActiveColor,
  responsive = CarouselBlockDefaults.responsive,
}: CarouselBlockProps) => {
  // Each breakpoint's settings, falling back to the block's own. The
  // stylesheet picks the right one with media queries, so the server and
  // the browser render the same markup.
  const settings = Object.fromEntries(
    BREAKPOINTS.map((bp) => {
      const own = responsive?.[bp]
      return [
        bp,
        {
          height: own?.height || height,
          showArrows: own?.showArrows ?? showArrows,
          showDots: own?.showDots ?? showDots,
        },
      ]
    })
  ) as Record<(typeof BREAKPOINTS)[number], { height?: string; showArrows?: boolean; showDots?: boolean }>

  const hiddenControls = BREAKPOINTS.flatMap((bp) => [
    settings[bp].showArrows ? null : `carousel-block--no-arrows-${bp}`,
    settings[bp].showDots ? null : `carousel-block--no-dots-${bp}`,
  ])

  const frameStyle = {
    inlineSize: width,
    maxInlineSize: maxWidth,
    padding,
    '--carousel-block-height-mobile': settings.mobile.height,
    '--carousel-block-height-tablet': settings.tablet.height,
    '--carousel-block-height-desktop': settings.desktop.height,
    '--carousel-block-radius': custom(borderRadius, CarouselBlockDefaults.borderRadius),
    '--nuv-carousel-button-fg': custom(arrowColor, CarouselBlockDefaults.arrowColor),
    '--nuv-carousel-button-bg': custom(arrowBackgroundColor, CarouselBlockDefaults.arrowBackgroundColor),
    '--nuv-carousel-dot-border': custom(dotColor, CarouselBlockDefaults.dotColor),
    '--nuv-carousel-dot-bg': custom(dotColor, CarouselBlockDefaults.dotColor),
    '--nuv-carousel-dot-current': custom(dotActiveColor, CarouselBlockDefaults.dotActiveColor),
  } as CSSProperties

  if (!slides || slides.length === 0) {
    return (
      <div className="carousel-block" style={frameStyle}>
        <Empty className="carousel-block__empty">
          <EmptyMedia>
            <Images size={22} aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No slides to display</EmptyTitle>
          <EmptyDescription>Add slides in the block&apos;s settings to fill this carousel.</EmptyDescription>
        </Empty>
      </div>
    )
  }

  const hasMany = slides.length > 1

  return (
    <div
      className={cn('carousel-block', shadow && 'carousel-block--shadow', ...hiddenControls)}
      style={frameStyle}
    >
      <Carousel
        aria-label="Highlights"
        className="carousel-block__carousel"
        loop={loop}
        autoplay={autoPlay && hasMany ? autoPlayInterval : undefined}
        options={{ align: 'start' }}
      >
        <CarouselContent>
          {slides.map((slide: CarouselSlide, index: number) => {
            const alignment = slide.textAlignment || 'center'
            const slideStyle = {
              backgroundColor: slide.backgroundColor || undefined,
              color: slide.textColor || undefined,
              '--carousel-block-overlay': slide.overlayOpacity || 0.3,
            } as CSSProperties

            // The call to action takes the slide's colors the other way round.
            const ctaStyle = slide.textColor
              ? ({
                  '--nuv-button-bg': slide.textColor,
                  '--nuv-button-bg-hover': `color-mix(in oklab, ${slide.textColor} 86%, ${slide.backgroundColor || 'var(--color-black)'})`,
                  '--nuv-button-fg': slide.backgroundColor || undefined,
                } as CSSProperties)
              : undefined

            return (
              <CarouselItem key={slide.id || index}>
                <div
                  className={cn(
                    'carousel-block__slide',
                    `carousel-block__slide--${alignment}`,
                    slide.imageUrl && 'carousel-block__slide--image',
                    !slide.imageUrl && !slide.backgroundColor && 'carousel-block__slide--brand'
                  )}
                  style={slideStyle}
                >
                  {slide.imageUrl && (
                    <>
                      <Image
                        src={slide.imageUrl}
                        alt=""
                        fill
                        sizes="100vw"
                        className="carousel-block__image"
                        priority={index === 0}
                      />
                      <div className="carousel-block__scrim" aria-hidden="true" />
                    </>
                  )}

                  <div className="carousel-block__content">
                    {slide.title && <h2 className="carousel-block__title">{slide.title}</h2>}

                    {slide.description && <p className="carousel-block__description">{slide.description}</p>}

                    {slide.buttonText && slide.buttonUrl && (
                      <Button asChild size="lg" className="carousel-block__cta" style={ctaStyle}>
                        <a href={slide.buttonUrl}>
                          {slide.buttonText}
                          <ArrowRight size={18} aria-hidden="true" className="carousel-block__cta-arrow" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </CarouselItem>
            )
          })}
        </CarouselContent>

        {/* After the slides in the markup, so they're drawn on top of them. */}
        {hasMany && (
          <div className="carousel-block__arrows">
            <CarouselPrevious className="carousel-block__arrow" aria-label="Previous slide" />
            <CarouselNext className="carousel-block__arrow" aria-label="Next slide" />
          </div>
        )}

        {hasMany && (
          <div className="carousel-block__bar">
            <CarouselPlayPause className="carousel-block__play" />
            <CarouselDots className="carousel-block__dots" />
          </div>
        )}
      </Carousel>
    </div>
  )
}
