'use client'

import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { GridBlockProps } from './GridBlockProps'
import './grid-block.css'

export const GridBlock = ({
  items,
  columns = '1fr',
  rows = 'auto',
  gap = '16px',
  justify = 'start',
  align = 'start',
  padding = '16px',
  backgroundColor = 'transparent',
  minHeight = 'auto',
  width = '100%',
}: GridBlockProps) => {
  // Every value here was chosen by an editor. The layout ones go in as
  // variables, read both by the block and by the slot that holds its children.
  const gridStyle = {
    padding,
    minHeight,
    inlineSize: width,
    backgroundColor: backgroundColor !== 'transparent' ? backgroundColor : undefined,
    '--grid-block-columns': columns,
    '--grid-block-rows': rows,
    '--grid-block-gap': gap,
    '--grid-block-justify': justify,
    '--grid-block-align': align,
  } as CSSProperties

  // auto-fit and auto-fill columns already adapt to the screen. Fixed ones
  // fold into a single column on phones (see grid-block.css).
  const fluid = /auto-(fit|fill)/.test(columns)

  const Items = items
  return (
    <div
      className={cn(
        'grid-block',
        fluid && 'grid-block--fluid',
        backgroundColor !== 'transparent' && 'grid-block--custom-bg'
      )}
      style={gridStyle}
    >
      {Items && <Items className="grid-block__items" />}
    </div>
  )
}
