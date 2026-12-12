'use client'

import type { CSSProperties } from 'react'
import { Separator } from '@nuvui/react'
import { cn } from '@/lib/utils'
import { DividerBlockProps } from './DividerBlockProps'
import { DividerBlockDefaults } from './DividerBlockDefaults'
import './divider-block.css'

export const DividerBlock = ({
  style = 'solid',
  color = DividerBlockDefaults.color,
  width = '100%',
  height = '1px',
  margin = '24px 0',
  alignment = 'center',
}: DividerBlockProps) => {
  // The saved default color was a light gray; left alone, the theme's border
  // color takes its place so the line reads in light and dark mode.
  const customColor = color && color !== DividerBlockDefaults.color ? color : undefined

  if (style === 'solid') {
    return (
      <div className={cn('divider-block', `divider-block--${alignment}`)} style={{ margin }}>
        <Separator
          className="divider-block__line"
          style={
            {
              inlineSize: width,
              '--nuv-separator-size': height,
              '--nuv-separator-color': customColor,
            } as CSSProperties
          }
        />
      </div>
    )
  }

  // Dashed, dotted and double lines: nuvui's Separator is always solid.
  return (
    <div className={cn('divider-block', `divider-block--${alignment}`)} style={{ margin }}>
      <hr
        role="none"
        className={cn('divider-block__line', 'divider-block__rule', `divider-block__rule--${style}`)}
        style={
          {
            inlineSize: width,
            '--divider-block-size': height,
            '--divider-block-color': customColor,
          } as CSSProperties
        }
      />
    </div>
  )
}
