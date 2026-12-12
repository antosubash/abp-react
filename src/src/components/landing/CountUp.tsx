'use client'

import { AnimatedNumber } from '@nuvui/react'
import { useEffect, useRef, useState, type ComponentProps } from 'react'

type CountUpProps = Omit<ComponentProps<typeof AnimatedNumber>, 'value'> & { to: number }

/** Rolls from zero to `to` the first time it scrolls into view. */
export function CountUp({ to, ...props }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setValue(to)
          observer.disconnect()
        }
      },
      { threshold: 0.4 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [to])

  return (
    <span ref={ref}>
      <AnimatedNumber value={value} {...props} />
    </span>
  )
}
