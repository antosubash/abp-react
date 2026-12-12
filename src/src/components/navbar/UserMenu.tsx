'use client'

import useSession from '@/useSession'
import {
  Avatar,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@nuvui/react'
import { LayoutDashboard, LogOut, Settings, User } from 'lucide-react'
import Link from 'next/link'
import './navbar.css'

function initialsOf(name?: string | null, email?: string | null) {
  const source = (name || email || 'U').trim()
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? 'U') + (parts[1]?.[0] ?? '')).toUpperCase()
}

/** The signed-in person's avatar, opening a menu of their account pages. */
export function UserMenu() {
  const { data } = useSession()
  const name = data?.userInfo?.name
  const email = data?.userInfo?.email

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button intent="ghost" size="sm" className="user-menu__trigger" aria-label="Account menu">
          <Avatar size="sm">
            <AvatarFallback>{initialsOf(name, email)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="user-menu__content">
        <DropdownMenuLabel className="user-menu__label">
          <span className="user-menu__name">{name || 'Signed in'}</span>
          <span className="user-menu__email truncate">{email || 'No email on file'}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/admin">
            <LayoutDashboard size={16} aria-hidden />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/admin/profile">
            <User size={16} aria-hidden />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/admin/settings">
            <Settings size={16} aria-hidden />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild intent="danger">
          {/* A full page load: the logout route redirects to the identity server. */}
          <a href="/auth/logout">
            <LogOut size={16} aria-hidden />
            Sign out
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
