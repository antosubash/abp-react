'use client'

import { HoleBackground } from '@nuvui/backgrounds/hole-background'
import { Button } from '@nuvui/react'
import { Pause, Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'

/** The hero's moving tunnel, with the pause control anything that keeps moving needs. */
export function HeroBackdrop({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false)

  return (
    <HoleBackground scrim="soft" paused={paused} speed={0.6} density={1.4} className="hero">
      {children}
      <Button
        intent="ghost"
        size="sm"
        className="hero__pause"
        aria-label="Pause background animation"
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
      </Button>
    </HoleBackground>
  )
}
