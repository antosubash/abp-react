import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'
import './page-header.css'

type PageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  /** A small line over the title, such as the section name. */
  eyebrow?: ReactNode
  /** A lucide icon element, shown in a tile before the title. */
  icon?: ReactNode
  /** Buttons at the end of the header. */
  actions?: ReactNode
  className?: string
}

/** The heading every admin screen starts with. Renders the page's h1. */
export function PageHeader({
  title,
  description,
  eyebrow,
  icon,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('page-header', className)}>
      <div className="page-header__lead">
        {icon && (
          <span className="page-header__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <div className="page-header__text">
          {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
          <h1 className="page-header__title">{title}</h1>
          {description && <p className="page-header__description">{description}</p>}
        </div>
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}
