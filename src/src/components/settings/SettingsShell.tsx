'use client'
import { Mail, ToggleRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import './settings.css'

const sections = [
  {
    href: '/admin/settings',
    label: 'Emailing',
    hint: 'Sender and SMTP server',
    icon: Mail,
  },
  {
    href: '/admin/settings/feature-management',
    label: 'Feature management',
    hint: 'Host-side features',
    icon: ToggleRight,
  },
]

/**
 * The frame every settings screen shares: the list of sections, as a row of pills on a
 * phone and a side list on a wide screen, and the panel for the current section.
 */
export function SettingsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="settings-shell">
      <nav className="settings-shell__nav" aria-label="Settings sections">
        <ul className="settings-shell__list">
          {sections.map(({ href, label, hint, icon: Icon }) => {
            const current = pathname === href
            return (
              <li key={href}>
                <Link
                  href={href}
                  className="settings-shell__link"
                  aria-current={current ? 'page' : undefined}
                >
                  <span className="settings-shell__link-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className="settings-shell__link-text">
                    <span className="settings-shell__link-label">{label}</span>
                    <span className="settings-shell__link-hint">{hint}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="settings-shell__panel">{children}</div>
    </div>
  )
}
