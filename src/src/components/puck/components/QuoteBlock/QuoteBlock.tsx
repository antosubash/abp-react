'use client'

import { blockStyle, customValue } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { Quote } from 'lucide-react'
import { QuoteBlockProps } from './QuoteBlockProps'
import './quote-block.css'

/** A pull quote with its author and source. */
export const QuoteBlock = ({
  quote,
  author,
  source,
  style = 'default',
  alignment = 'left',
  fontSize = 'lg',
  fontWeight = 'medium',
  color = '#374151',
  backgroundColor = '#f9fafb',
  borderColor = '#3b82f6',
  padding = '24px',
  maxWidth = 'lg',
}: QuoteBlockProps) => {
  return (
    <div className="puck-quote">
      <figure
        className={cn(
          'puck-quote__figure',
          `puck-quote--${style}`,
          `puck-quote--align-${alignment}`,
          `puck-quote--size-${fontSize}`,
          `puck-quote--weight-${fontWeight}`,
          `puck-quote--width-${maxWidth}`
        )}
        style={blockStyle({
          padding,
          '--puck-quote-fg': customValue(color, '#374151'),
          '--puck-quote-bg': customValue(backgroundColor, '#f9fafb'),
          '--puck-quote-accent': customValue(borderColor, '#3b82f6'),
        })}
      >
        <Quote className="puck-quote__mark" size={28} aria-hidden />
        <blockquote className="puck-quote__text">
          <p>&ldquo;{quote}&rdquo;</p>
        </blockquote>
        {(author || source) && (
          <figcaption className="puck-quote__attribution">
            <span className="puck-quote__dash" aria-hidden="true" />
            {author && <span className="puck-quote__author">{author}</span>}
            {author && source && <span aria-hidden="true">·</span>}
            {source && <cite className="puck-quote__source">{source}</cite>}
          </figcaption>
        )}
      </figure>
    </div>
  )
}
