'use client'

import { Button, type ButtonProps } from '@nuvui/react'
import { cn } from '@/lib/utils'
import type { ButtonBlockProps } from './ButtonBlockProps'
import './button-block.css'

type Variant = NonNullable<ButtonBlockProps['variant']>
type Size = NonNullable<ButtonBlockProps['size']>

/** The block's saved variants, mapped onto nuvui's intents. */
const INTENTS: Record<Variant, NonNullable<ButtonProps['intent']>> = {
  primary: 'primary',
  secondary: 'secondary',
  outline: 'secondary',
  ghost: 'ghost',
}

/** The block's saved sizes, mapped onto nuvui's sizes. */
const SIZES: Record<Size, NonNullable<ButtonProps['size']>> = {
  small: 'sm',
  medium: 'md',
  large: 'lg',
}

export const ButtonBlock = ({
  text = 'Click me',
  variant = 'primary',
  size = 'medium',
  alignment = 'left',
  fullWidth = false,
  disabled = false,
  href,
  target = '_self',
  padding = '16px',
}: ButtonBlockProps) => {
  // Ensure text is always a string
  const safeText =
    typeof text === 'string'
      ? text
      : typeof text === 'object' && text !== null
        ? JSON.stringify(text)
        : 'Click me'

  const intent = INTENTS[variant] ?? 'primary'
  const buttonSize = SIZES[size] ?? 'md'
  const buttonClassName = cn(
    'button-block__button',
    `button-block__button--${variant}`,
    fullWidth && 'button-block__button--full'
  )

  return (
    <div
      className={cn('button-block', `button-block--${alignment}`)}
      // Padding is a value the editor typed in, so it stays inline.
      style={{ padding }}
    >
      {href ? (
        <Button asChild intent={intent} size={buttonSize} disabled={disabled} className={buttonClassName}>
          {/* A disabled link has no href, so it can't be followed. */}
          <a
            href={disabled ? undefined : href}
            target={target}
            rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          >
            {safeText}
          </a>
        </Button>
      ) : (
        <Button intent={intent} size={buttonSize} disabled={disabled} className={buttonClassName}>
          {safeText}
        </Button>
      )}
    </div>
  )
}
