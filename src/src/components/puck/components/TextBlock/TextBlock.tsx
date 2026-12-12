'use client'

import { blockStyle, customValue, toText } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { TextBlockProps } from './TextBlockProps'
import './text-block.css'

/** A paragraph, a heading, a subheading or a short quote. */
export const TextBlock = ({
  text,
  type = 'paragraph',
  alignment = 'left',
  fontSize = 'base',
  fontWeight = 'normal',
  color = '#374151',
  maxWidth = 'full',
  lineHeight = 'normal',
  padding = '16px',
}: TextBlockProps) => {
  const safeText = toText(text, 'Enter your text content here...')

  const className = cn(
    'puck-text__content',
    `puck-text--${type}`,
    `puck-text--align-${alignment}`,
    `puck-text--size-${fontSize}`,
    `puck-text--weight-${fontWeight}`,
    `puck-text--leading-${lineHeight}`,
    `puck-text--width-${maxWidth}`
  )

  const style = blockStyle({
    padding,
    // 'default' is what pages converted from HTML were saved with.
    color: customValue(color, '#374151', 'default'),
  })

  const renderText = () => {
    switch (type) {
      case 'heading':
        return (
          <h2 className={className} style={style}>
            {safeText}
          </h2>
        )
      case 'subheading':
        return (
          <h3 className={className} style={style}>
            {safeText}
          </h3>
        )
      case 'quote':
        return (
          <blockquote className={className} style={style}>
            <p>{safeText}</p>
          </blockquote>
        )
      default:
        return (
          <p className={className} style={style}>
            {safeText}
          </p>
        )
    }
  }

  return <div className="puck-text">{renderText()}</div>
}
