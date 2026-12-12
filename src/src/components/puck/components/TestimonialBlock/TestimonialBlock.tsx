'use client'

import { blockStyle, customValue } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage, VisuallyHidden } from '@nuvui/react'
import { Star } from 'lucide-react'
import { TestimonialBlockProps } from './TestimonialBlockProps'
import './testimonial-block.css'

/** Up to two initials from a name, for the avatar while there's no picture. */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

/** A customer's words, with their rating, name and role. */
export const TestimonialBlock = ({
  quote,
  author,
  position,
  company,
  avatar,
  rating = 0,
  alignment = 'left',
  style = 'default',
  backgroundColor = '#ffffff',
  textColor = '#374151',
  padding = '24px',
}: TestimonialBlockProps) => {
  const stars = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)))
  const name = typeof author === 'string' ? author : ''

  return (
    <figure
      className={cn(
        'puck-testimonial',
        `puck-testimonial--${style}`,
        `puck-testimonial--align-${alignment}`
      )}
      style={blockStyle({
        padding,
        '--puck-testimonial-bg': customValue(backgroundColor, '#ffffff'),
        '--puck-testimonial-fg': customValue(textColor, '#374151'),
      })}
    >
      {stars > 0 && (
        <div className="puck-testimonial__rating">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              size={16}
              aria-hidden
              className={cn('puck-testimonial__star', i < stars && 'puck-testimonial__star--filled')}
            />
          ))}
          <VisuallyHidden>{`Rated ${stars} out of 5`}</VisuallyHidden>
        </div>
      )}

      <blockquote className="puck-testimonial__quote">
        <p>&ldquo;{quote}&rdquo;</p>
      </blockquote>

      <figcaption className="puck-testimonial__person">
        <span className="puck-testimonial__avatar">
          <Avatar size="lg">
            {avatar && <AvatarImage src={avatar} alt="" />}
            <AvatarFallback aria-hidden="true">{initialsOf(name) || '?'}</AvatarFallback>
          </Avatar>
        </span>
        <span className="puck-testimonial__who">
          <span className="puck-testimonial__name">{name}</span>
          {(position || company) && (
            <span className="puck-testimonial__role">
              {position}
              {position && company && ' at '}
              {company && <span className="puck-testimonial__company">{company}</span>}
            </span>
          )}
        </span>
      </figcaption>
    </figure>
  )
}
