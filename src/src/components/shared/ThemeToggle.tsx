'use client'

import { THEME_COOKIE, type Theme } from '@/lib/theme'
import { Button } from '@nuvui/react'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * Switches between light and dark by setting `data-theme` on <html>, which is
 * how nuvui themes, and remembers the choice in a cookie the root layout reads.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('dark')

  useEffect(() => {
    const current = document.documentElement.dataset.theme
    setTheme(current === 'light' ? 'light' : 'dark')
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    setTheme(next)
  }

  return (
    <Button
      intent="ghost"
      size="sm"
      onClick={toggle}
      aria-label="Dark theme"
      aria-pressed={theme === 'dark'}
    >
      {theme === 'dark' ? <Moon size={16} aria-hidden /> : <Sun size={16} aria-hidden />}
    </Button>
  )
}
