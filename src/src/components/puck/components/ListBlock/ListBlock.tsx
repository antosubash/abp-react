'use client'

import { blockStyle, customValue } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { Check, ListPlus } from 'lucide-react'
import { ListBlockProps } from './ListBlockProps'
import './list-block.css'

/** Splits stored items, which older pages keep as one string with an item per line. */
const parseItems = (items: string[] | string | undefined): string[] => {
  if (typeof items === 'string') {
    return items
      .trim()
      .split('\n')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  }
  return Array.isArray(items) ? items.filter((item) => typeof item === 'string' && item.trim()) : []
}

/** A bulleted, numbered or checked list. */
export const ListBlock = ({
  items,
  type = 'unordered',
  style = 'default',
  alignment = 'left',
  fontSize = 'base',
  spacing = 'normal',
  markerColor = '#3b82f6',
  textColor = '#374151',
  backgroundColor = '#ffffff',
  padding = '16px',
  maxWidth = 'full',
}: ListBlockProps) => {
  const listItems = parseItems(items)

  if (!listItems.length) {
    return (
      <div className="puck-list puck-list--empty">
        <p className="puck-list__empty">
          <ListPlus size={18} aria-hidden />
          No list items yet. Add one item per line.
        </p>
      </div>
    )
  }

  const ListTag = type === 'ordered' ? 'ol' : 'ul'

  return (
    <div className="puck-list">
      <div
        className={cn(
          'puck-list__panel',
          `puck-list--${style}`,
          `puck-list--align-${alignment}`,
          `puck-list--size-${fontSize}`,
          `puck-list--spacing-${spacing}`,
          `puck-list--width-${maxWidth}`
        )}
        style={blockStyle({
          padding,
          '--puck-list-marker': customValue(markerColor, '#3b82f6'),
          '--puck-list-fg': customValue(textColor, '#374151'),
          '--puck-list-bg': customValue(backgroundColor, '#ffffff'),
        })}
      >
        <ListTag className={cn('puck-list__items', `puck-list__items--${type}`)} role="list">
          {listItems.map((item, index) => (
            <li key={index} className="puck-list__item">
              <span className="puck-list__marker" aria-hidden="true">
                {type === 'ordered' ? index + 1 : type === 'checklist' ? <Check size={12} strokeWidth={3} /> : null}
              </span>
              <span className="puck-list__text">{item}</span>
            </li>
          ))}
        </ListTag>
      </div>
    </div>
  )
}
