import { Badge } from '@nuvui/react'
import { ExternalLink, Link2 } from 'lucide-react'
import './menu-item-preview.css'

type MenuItemPreviewProps = {
  displayName?: string | null
  url?: string | null
  target?: string | null
  isActive?: boolean
}

/** A live look at how a menu item reads, shown beside its form. */
export function MenuItemPreview({ displayName, url, target, isActive }: MenuItemPreviewProps) {
  return (
    <section className="menu-item-preview" aria-label="Preview">
      <div className="cluster cluster--between">
        <p className="menu-item-preview__label">Preview</p>
        <Badge intent={isActive ? 'success' : 'neutral'}>{isActive ? 'Active' : 'Inactive'}</Badge>
      </div>
      <div className="menu-item-preview__item">
        <span className="menu-item-preview__icon" aria-hidden="true">
          <Link2 size={16} />
        </span>
        <span className="menu-item-preview__text">
          <span className="menu-item-preview__name truncate">
            {displayName || 'Untitled item'}
          </span>
          <span className="menu-item-preview__url truncate">{url || 'Links to a page'}</span>
        </span>
        {target === '_blank' && (
          <span className="menu-item-preview__external">
            <ExternalLink size={14} aria-hidden />
            <span className="sr-only">Opens in a new window</span>
          </span>
        )}
      </div>
    </section>
  )
}
