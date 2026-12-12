'use client'

import { GradientBackground } from '@nuvui/backgrounds/gradient-background'
import { Button } from '@nuvui/react'
import { Pause, Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'

function PauseButton({
  paused,
  onToggle,
  label,
  className,
}: {
  paused: boolean
  onToggle: () => void
  label: string
  className: string
}) {
  return (
    <Button
      intent="ghost"
      size="sm"
      className={className}
      aria-label={label}
      aria-pressed={paused}
      onClick={onToggle}
    >
      {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
    </Button>
  )
}

/** The call to action's drifting aurora, with a pause control. */
export function CtaBackdrop({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false)
  return (
    <GradientBackground scrim="soft" paused={paused} className="cta">
      {children}
      <PauseButton
        paused={paused}
        onToggle={() => setPaused((p) => !p)}
        label="Pause background animation"
        className="cta__pause"
      />
    </GradientBackground>
  )
}

/** A row of names that scrolls sideways, with a pause control. */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const [paused, setPaused] = useState(false)
  return (
    <section className="marquee" aria-label={label} data-paused={paused || undefined}>
      <ul className="marquee__track">
        {[...items, ...items].map((name, i) => (
          <li key={i} className="marquee__item" aria-hidden={i >= items.length || undefined}>
            {name}
          </li>
        ))}
      </ul>
      <PauseButton
        paused={paused}
        onToggle={() => setPaused((p) => !p)}
        label="Pause scrolling list"
        className="marquee__pause"
      />
    </section>
  )
}
