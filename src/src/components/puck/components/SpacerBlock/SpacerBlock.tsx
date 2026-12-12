'use client'

import { blockStyle } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { SpacerBlockProps } from './SpacerBlockProps'
import './spacer-block.css'

type SpacerRenderProps = SpacerBlockProps & {
  /** Set by Puck while the page is being edited. */
  puck?: { isEditing?: boolean }
}

/** Empty space between blocks, with optional lines above and below. */
export const SpacerBlock = ({
  height = '40px',
  backgroundColor = 'transparent',
  borderTop = 'none',
  borderBottom = 'none',
  puck,
}: SpacerRenderProps) => {
  const isEditing = Boolean(puck?.isEditing)

  return (
    <div
      className={cn('puck-spacer', isEditing && 'puck-spacer--editing')}
      style={blockStyle({
        blockSize: height,
        backgroundColor,
        borderBlockStart: borderTop,
        borderBlockEnd: borderBottom,
      })}
      aria-hidden="true"
    >
      {isEditing && <span className="puck-spacer__label">Spacer · {height}</span>}
    </div>
  )
}
