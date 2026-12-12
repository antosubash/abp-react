'use client'

import type { CSSProperties } from 'react'
import { FlexBlockProps } from './FlexBlockProps'
import './flex-block.css'

export const FlexBlock = ({
  items,
  direction = 'row',
  justify = 'flex-start',
  align = 'stretch',
  wrap = 'nowrap',
  gap = '0px',
  padding = '16px',
  backgroundColor = 'transparent',
  minHeight = 'auto',
  width = '100%',
}: FlexBlockProps) => {
  // Every value here was chosen by an editor. The layout ones go in as
  // variables, read both by the block and by the slot that holds its children.
  const flexStyle = {
    padding,
    backgroundColor,
    minHeight,
    width,
    '--flex-block-direction': direction,
    '--flex-block-justify': justify,
    '--flex-block-align': align,
    '--flex-block-wrap': wrap,
    '--flex-block-gap': gap,
  } as CSSProperties

  const Items = items
  return (
    <div className="flex-block" style={flexStyle}>
      {Items && <Items className="flex-block__items" />}
    </div>
  )
}
