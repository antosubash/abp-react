'use client'
import { useProfile } from '@/lib/hooks/useProfile'
import { Avatar, AvatarFallback, Badge, Card, Skeleton } from '@nuvui/react'
import { KeyRound, Mail, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import './profile.css'

const sections = [
  { href: '/admin/profile', label: 'Personal settings', icon: UserRound },
  { href: '/admin/profile/change-password', label: 'Change password', icon: KeyRound },
]

/**
 * The top of every profile screen: who is signed in, over a soft band of the brand
 * gradient, and links to the profile's sections.
 */
export function ProfileHeader() {
  const { data, isLoading } = useProfile()
  const pathname = usePathname()

  const fullName = [data?.name, data?.surname].filter(Boolean).join(' ')
  const initials =
    ((data?.name?.[0] ?? '') + (data?.surname?.[0] ?? '')).toUpperCase() ||
    (data?.userName?.[0] ?? 'U').toUpperCase()

  return (
    <Card className="profile-header">
      <div className="profile-header__banner" aria-hidden="true" />
      <div className="profile-header__body">
        {isLoading ? (
          <>
            <Skeleton shape="circle" className="profile-header__avatar-skeleton" />
            <div className="profile-header__identity stack stack--sm" aria-busy="true">
              <Skeleton shape="text" className="profile-header__name-skeleton" />
              <Skeleton shape="text" className="profile-header__meta-skeleton" />
            </div>
          </>
        ) : (
          <>
            <Avatar size="lg" className="profile-header__avatar">
              <AvatarFallback aria-hidden="true">{initials}</AvatarFallback>
            </Avatar>
            <div className="profile-header__identity">
              <h2 className="profile-header__name">
                {fullName || data?.userName || 'Your profile'}
              </h2>
              <p className="profile-header__meta">
                {data?.userName && <span>@{data.userName}</span>}
                {data?.email && (
                  <span className="profile-header__email">
                    <Mail size={14} aria-hidden />
                    <span className="truncate">{data.email}</span>
                  </span>
                )}
              </p>
            </div>
            <div className="profile-header__badges cluster">
              {data?.isExternal && <Badge intent="primary">External sign-in</Badge>}
              <Badge intent={data?.hasPassword ? 'success' : 'warning'} variant="outline">
                {data?.hasPassword ? 'Password set' : 'No password'}
              </Badge>
            </div>
          </>
        )}
      </div>
      <nav className="profile-header__nav" aria-label="Profile sections">
        {sections.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="profile-header__link"
            aria-current={pathname === href ? 'page' : undefined}
          >
            <Icon size={16} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </Card>
  )
}
