'use client'

import { Brand } from '@/components/shared/Brand'
import { AdminMenus } from '@/config'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@nuvui/react'
import { GithubIcon } from '@/components/shared/GithubIcon'
import { BookOpen, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import './navbar.css'

/** The admin's main navigation, built from `AdminMenus` in config.ts. */
export function AdminSidebar() {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  // Client-side navigation doesn't unload the page, so close the phone panel ourselves.
  useEffect(() => {
    setOpenMobile(false)
  }, [pathname, setOpenMobile])

  const isActive = (link: string) =>
    link === '/admin' ? pathname === link : pathname === link || pathname.startsWith(`${link}/`)

  return (
    <Sidebar label="Admin" className="admin-sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="AbpReact home" className="admin-sidebar__brand">
              <Link href="/">
                <Brand tag="Admin" />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            {AdminMenus.map((menu) => {
              const Icon = menu.icon
              const children = menu.submenus ?? []

              if (children.length === 0) {
                return (
                  <SidebarMenuItem key={menu.name}>
                    <SidebarMenuButton asChild active={isActive(menu.link)} tooltip={menu.name}>
                      <Link href={menu.link}>
                        <Icon />
                        <span>{menu.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              }

              const sectionActive =
                isActive(menu.link) || children.some((child) => isActive(child.link))

              return (
                <Collapsible asChild defaultOpen={sectionActive} key={menu.name}>
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip={menu.name} className="admin-sidebar__section">
                        <Icon />
                        <span>{menu.name}</span>
                        <ChevronDown className="admin-sidebar__chevron" aria-hidden />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {children.map((child) => (
                          <SidebarMenuSubItem key={child.link}>
                            <SidebarMenuSubButton asChild active={isActive(child.link)}>
                              <Link href={child.link}>{child.name}</Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Documentation">
              <a href="https://antosubash.github.io/abp-react/" target="_blank" rel="noreferrer">
                <BookOpen />
                <span>Documentation</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="GitHub">
              <a href="https://github.com/antosubash/abp-react" target="_blank" rel="noreferrer">
                <GithubIcon aria-hidden />
                <span>GitHub</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
