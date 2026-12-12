'use client'

import { GalleryBlock } from './GalleryBlock'
import { GalleryBlockProps } from './GalleryBlockProps'
import './gallery-block-demo.css'

const demoImages = [
  {
    id: '1',
    src: 'https://picsum.photos/800/600?random=1',
    alt: 'Beautiful landscape with mountains',
    caption: 'Mountain landscape at sunset',
    width: 800,
    height: 600,
  },
  {
    id: '2',
    src: 'https://picsum.photos/800/600?random=2',
    alt: 'City skyline at night',
    caption: 'Urban cityscape with lights',
    width: 800,
    height: 600,
  },
  {
    id: '3',
    src: 'https://picsum.photos/800/600?random=3',
    alt: 'Ocean waves crashing',
    caption: 'Powerful ocean waves',
    width: 800,
    height: 600,
  },
  {
    id: '4',
    src: 'https://picsum.photos/800/600?random=4',
    alt: 'Forest path in autumn',
    caption: 'Peaceful forest trail',
    width: 800,
    height: 600,
  },
  {
    id: '5',
    src: 'https://picsum.photos/800/600?random=5',
    alt: 'Desert sand dunes',
    caption: 'Golden desert landscape',
    width: 800,
    height: 600,
  },
  {
    id: '6',
    src: 'https://picsum.photos/800/600?random=6',
    alt: 'Snowy mountain peaks',
    caption: 'Alpine winter scene',
    width: 800,
    height: 600,
  },
]

export const GalleryBlockDemo = () => {
  const gridProps: GalleryBlockProps = {
    layout: 'grid',
    columns: 3,
    gap: '16px',
    padding: '16px',
    images: demoImages,
    borderRadius: '8px',
    shadow: true,
    hoverEffect: 'zoom',
    lightbox: true,
    lightboxTheme: 'light',
    showCaptions: true,
    showThumbnails: false,
    mobileColumns: 1,
    tabletColumns: 2,
    lazyLoading: true,
    aspectRatio: 'auto',
    imageQuality: 'medium',
  }

  const masonryProps: GalleryBlockProps = {
    ...gridProps,
    layout: 'masonry',
    columns: 4,
    tabletColumns: 3,
  }

  const carouselProps: GalleryBlockProps = {
    ...gridProps,
    layout: 'carousel',
    columns: 1,
    tabletColumns: 1,
  }

  const slideshowProps: GalleryBlockProps = {
    ...gridProps,
    layout: 'slideshow',
    columns: 1,
    tabletColumns: 1,
  }

  const listProps: GalleryBlockProps = {
    ...gridProps,
    layout: 'list',
    columns: 1,
    tabletColumns: 1,
  }

  return (
    <div className="gallery-block-demo">
      <header className="gallery-block-demo__intro">
        <h1 className="gallery-block-demo__title">GalleryBlock Demo</h1>
        <p className="gallery-block-demo__lead">Showcasing different gallery layouts and features</p>
      </header>

      <section className="gallery-block-demo__section">
        <h2 className="gallery-block-demo__heading">Grid Layout</h2>
        <GalleryBlock {...gridProps} />
      </section>

      <section className="gallery-block-demo__section">
        <h2 className="gallery-block-demo__heading">Masonry Layout</h2>
        <GalleryBlock {...masonryProps} />
      </section>

      <section className="gallery-block-demo__section">
        <h2 className="gallery-block-demo__heading">Carousel Layout</h2>
        <GalleryBlock {...carouselProps} />
      </section>

      <section className="gallery-block-demo__section">
        <h2 className="gallery-block-demo__heading">Slideshow Layout</h2>
        <GalleryBlock {...slideshowProps} />
      </section>

      <section className="gallery-block-demo__section">
        <h2 className="gallery-block-demo__heading">List Layout</h2>
        <GalleryBlock {...listProps} />
      </section>
    </div>
  )
}
