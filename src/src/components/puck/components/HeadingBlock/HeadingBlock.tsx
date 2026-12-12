'use client'

import { cn } from '@/lib/utils'
import { HeadingBlockProps } from './HeadingBlockProps'
import { HeadingBlockDefaults } from './HeadingBlockDefaults'
import './heading-block.css'

const LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const

export const HeadingBlock = ({
  title,
  level = 'h1',
  alignment = 'left',
  fontSize = '3xl',
  fontWeight = 'bold',
  color = HeadingBlockDefaults.color,
  margin = '16px',
}: HeadingBlockProps) => {
  // Ensure title is always a string
  const safeTitle =
    typeof title === 'string'
      ? title
      : typeof title === 'object' && title !== null
        ? JSON.stringify(title)
        : 'Enter your heading here...'

  const Tag = LEVELS.includes(level) ? level : 'h1'

  // The saved default color was a dark gray for light pages; left alone, the
  // theme's text color takes its place so the heading reads in dark mode too.
  const customColor = color && color !== HeadingBlockDefaults.color ? color : undefined

  return (
    <div className={cn('heading-block', `heading-block--${alignment}`)}>
      <Tag
        className={cn(
          'heading-block__title',
          `heading-block__title--size-${fontSize}`,
          `heading-block__title--weight-${fontWeight}`
        )}
        style={{ margin, color: customColor }}
      >
        {safeTitle}
      </Tag>
    </div>
  )
}
