'use client'

import type { CSSProperties } from 'react'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import {
  AspectRatio,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@nuvui/react'
import { cn } from '@/lib/utils'
import type { CardBlockProps } from './CardBlockProps'
import { CardBlockDefaults } from './CardBlockDefaults'
import './card-block.css'

/**
 * An editor's own value, or undefined when it's still the saved default.
 * The defaults were written for a light page; left alone, the theme's tokens
 * take their place so the card follows light and dark mode and the brand.
 */
const custom = (value: string | undefined, fallback: string) =>
  value && value.trim() !== '' && value !== fallback ? value : undefined

const toText = (value: unknown, fallback: string) =>
  typeof value === 'string'
    ? value
    : typeof value === 'object' && value !== null
      ? JSON.stringify(value)
      : fallback

export const CardBlock = ({
  title,
  description,
  content,
  image,
  buttonText,
  buttonLink,
  variant = 'default',
  alignment = 'left',
  backgroundColor = CardBlockDefaults.backgroundColor,
  borderColor = CardBlockDefaults.borderColor,
  padding = CardBlockDefaults.padding,
  borderRadius = CardBlockDefaults.borderRadius,
}: CardBlockProps) => {
  // Ensure text props are always strings
  const safeTitle = toText(title, 'Card Title')
  const safeDescription = toText(description, 'Card description')
  const safeContent = toText(content, '')
  const safeButtonText = toText(buttonText, '')

  // Values the editor typed in are content: they go on the card's own variables.
  const cardStyle = {
    '--nuv-card-bg':
      variant === 'default' ? custom(backgroundColor, CardBlockDefaults.backgroundColor) : undefined,
    '--nuv-card-border':
      variant === 'outline' ? custom(borderColor, CardBlockDefaults.borderColor) : undefined,
    '--nuv-card-padding': custom(padding, CardBlockDefaults.padding),
    '--nuv-card-radius': custom(borderRadius, CardBlockDefaults.borderRadius),
  } as CSSProperties

  return (
    <Card
      className={cn(
        'card-block',
        `card-block--${variant}`,
        `card-block--${alignment}`,
        image && 'card-block--media'
      )}
      style={cardStyle}
    >
      {image && (
        <AspectRatio ratio={16 / 9} className="card-block__media">
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 40rem) 28rem, 100vw"
            className="card-block__image"
          />
        </AspectRatio>
      )}

      <CardHeader className="card-block__header">
        <CardTitle className="card-block__title">{safeTitle}</CardTitle>
        <CardDescription className="card-block__description">{safeDescription}</CardDescription>
      </CardHeader>

      {safeContent && (
        <CardContent>
          <p className="card-block__note">{safeContent}</p>
        </CardContent>
      )}

      {safeButtonText && (
        <CardFooter className="card-block__footer">
          <Button asChild className="card-block__action">
            <a href={buttonLink || '#'}>
              {safeButtonText}
              <ArrowRight size={16} aria-hidden="true" className="card-block__arrow" />
            </a>
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
