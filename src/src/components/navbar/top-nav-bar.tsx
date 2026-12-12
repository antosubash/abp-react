'use client'

import { Brand } from '@/components/shared/Brand'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { PublicMenus } from '@/config'
import useSession from '@/useSession'
import {
  Button,
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@nuvui/react'
import { GithubIcon } from '@/components/shared/GithubIcon'
import { ArrowRight, BookOpen, LogIn, LogOut, Menu, Palette, Zap } from 'lucide-react'
import Link from 'next/link'
import './navbar.css'
import { UserMenu } from './UserMenu'

const resources = [
  { name: 'Components', href: 'https://abp-react-storybook.antosubash.com', icon: Palette },
  { name: 'Docs', href: 'https://antosubash.github.io/abp-react/', icon: BookOpen },
  { name: 'GitHub', href: 'https://github.com/antosubash/abp-react', icon: GithubIcon },
]

export default function TopNavBar() {
  const { data } = useSession()
  const loggedIn = !!data?.isLoggedIn

  return (
    <header className="site-header glass">
      <div className="site-header__inner">
        <Link href="/" className="site-header__brand" aria-label="AbpReact home">
          <Brand />
        </Link>

        <nav className="site-header__nav" aria-label="Main">
          {PublicMenus.map((menu) => (
            <a key={menu.Link} href={menu.Link} className="site-header__link">
              {menu.Name}
            </a>
          ))}
          {resources.map(({ name, href, icon: Icon }) => (
            <a key={name} href={href} target="_blank" rel="noreferrer" className="site-header__link">
              <Icon size={15} aria-hidden />
              {name}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          <ThemeToggle />
          {loggedIn ? (
            <UserMenu />
          ) : (
            <Button asChild intent="ghost" size="sm" className="site-header__cta">
              <a href="/auth/login">Sign in</a>
            </Button>
          )}
          <Button asChild size="sm" className="site-header__cta">
            <Link href="/admin">
              {loggedIn ? 'Open admin' : 'Get started'}
              <ArrowRight size={15} aria-hidden />
            </Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                intent="secondary"
                size="sm"
                className="site-header__menu-button"
                aria-label="Open menu"
              >
                <Menu size={18} aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="start" size="sm">
              <SheetHeader>
                <SheetTitle>
                  <Brand />
                </SheetTitle>
              </SheetHeader>
              <SheetBody>
                <nav className="site-menu" aria-label="Mobile">
                  <div className="site-menu__group">
                    <p className="site-menu__heading">Explore</p>
                    {PublicMenus.map((menu) => (
                      <a key={menu.Link} href={menu.Link} className="site-header__link">
                        {menu.Name}
                      </a>
                    ))}
                  </div>
                  <div className="site-menu__group">
                    <p className="site-menu__heading">Resources</p>
                    {resources.map(({ name, href, icon: Icon }) => (
                      <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="site-header__link"
                      >
                        <Icon size={16} aria-hidden />
                        {name}
                      </a>
                    ))}
                  </div>
                  <div className="site-menu__group">
                    <p className="site-menu__heading">Account</p>
                    <Link href="/admin" className="site-header__link">
                      <Zap size={16} aria-hidden />
                      Admin panel
                    </Link>
                    {loggedIn ? (
                      <a href="/auth/logout" className="site-header__link">
                        <LogOut size={16} aria-hidden />
                        Sign out
                      </a>
                    ) : (
                      <a href="/auth/login" className="site-header__link">
                        <LogIn size={16} aria-hidden />
                        Sign in
                      </a>
                    )}
                  </div>
                </nav>
              </SheetBody>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
