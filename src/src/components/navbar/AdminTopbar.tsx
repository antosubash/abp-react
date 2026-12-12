'use client'

import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { AdminMenus } from '@/config'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  SidebarTrigger,
} from '@nuvui/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment } from 'react'
import './navbar.css'
import { UserMenu } from './UserMenu'

/** Works out the trail of named pages from the menu config, ending at the current one. */
function useTrail() {
  const pathname = usePathname()
  const trail: Array<{ name: string; link: string }> = [{ name: 'Admin', link: '/admin' }]

  for (const menu of AdminMenus) {
    if (menu.link === '/admin') continue
    if (pathname === menu.link || pathname.startsWith(`${menu.link}/`)) {
      trail.push({ name: menu.name, link: menu.link })
      const child = menu.submenus?.find(
        (sub) => pathname === sub.link || pathname.startsWith(`${sub.link}/`)
      )
      if (child) trail.push({ name: child.name, link: child.link })
    }
  }
  // "Roles" lives under /admin/users/roles: keep the most specific match last.
  return trail.filter(
    (item, index) =>
      index === 0 || !trail.some((other, j) => j > index && other.link.startsWith(item.link))
  )
}

export function AdminTopbar() {
  const trail = useTrail()

  return (
    <header className="admin-topbar glass">
      <SidebarTrigger label="Toggle navigation" />
      <span className="admin-topbar__divider" aria-hidden="true" />
      <Breadcrumb className="admin-topbar__trail">
        <BreadcrumbList>
          {trail.map((item, index) => {
            const last = index === trail.length - 1
            return (
              <Fragment key={item.link}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {last ? (
                    <BreadcrumbPage>{item.name}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={item.link}>{item.name}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="admin-topbar__actions">
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}
