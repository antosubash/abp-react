'use client'

import { cn } from '@/lib/utils'
import { ContainerBlockProps } from './ContainerBlockProps'
import './container-block.css'

export const ContainerBlock = ({
  maxWidth = '1200px',
  padding = '24px',
  backgroundColor = 'transparent',
  borderColor = 'transparent',
  borderRadius = '0px',
  borderWidth = '0px',
  margin = '0px',
  alignment = 'left',
  shadow = 'none',
  items,
}: ContainerBlockProps) => {
  // Every value here was typed in by an editor, so it stays inline.
  const containerStyle = {
    maxWidth,
    padding,
    backgroundColor,
    border: `${borderWidth} solid ${borderColor}`,
    borderRadius,
    margin,
  }

  const Items = items
  return (
    <div
      className={cn('container-block', `container-block--${alignment}`, `container-block--shadow-${shadow}`)}
      style={containerStyle}
    >
      {Items && <Items />}
    </div>
  )
}
