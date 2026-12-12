'use client'

import { blockStyle, customValue, toText } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { Button } from '@nuvui/react'
import { useId } from 'react'
import { HeroProps } from './HeroProps'
import './hero.css'

type ButtonStyle = NonNullable<HeroProps['buttonStyle']>
type Shadow = NonNullable<HeroProps['shadow']>
type Direction = NonNullable<HeroProps['gradientDirection']>

/**
 * What each preset decides when the editor left a value alone. The colors of
 * each preset live in hero.css as theme tokens, so they follow light and dark
 * mode; `theme` pins a preset to one of them.
 */
const presets: Record<
  NonNullable<HeroProps['preset']>,
  {
    theme?: 'light' | 'dark'
    showGradient: boolean
    gradientDirection: Direction
    buttonStyle: ButtonStyle
    secondaryButtonStyle: ButtonStyle
    shadow: Shadow
  }
> = {
  default: {
    showGradient: true,
    gradientDirection: 'to-br',
    buttonStyle: 'primary',
    secondaryButtonStyle: 'outline',
    shadow: 'xl',
  },
  'modern-gradient': {
    showGradient: true,
    gradientDirection: 'to-r',
    buttonStyle: 'primary',
    secondaryButtonStyle: 'ghost',
    shadow: 'xl',
  },
  'dark-professional': {
    theme: 'dark',
    showGradient: false,
    gradientDirection: 'to-r',
    buttonStyle: 'primary',
    secondaryButtonStyle: 'outline',
    shadow: 'lg',
  },
  'light-clean': {
    theme: 'light',
    showGradient: false,
    gradientDirection: 'to-r',
    buttonStyle: 'primary',
    secondaryButtonStyle: 'outline',
    shadow: 'md',
  },
  'bold-bright': {
    showGradient: true,
    gradientDirection: 'to-br',
    buttonStyle: 'primary',
    secondaryButtonStyle: 'outline',
    shadow: 'xl',
  },
  minimal: {
    showGradient: false,
    gradientDirection: 'to-r',
    buttonStyle: 'outline',
    secondaryButtonStyle: 'ghost',
    shadow: 'sm',
  },
}

/*
 * The colors the old presets and defaults were written with. A stored value
 * equal to one of these was never picked by an editor, so the preset's theme
 * colors are used in its place.
 */
const legacyBackgrounds = ['#0f172a', '#1e293b', '#111827', '#ffffff', '#dc2626', '#f8fafc']
const legacyOverlays = [
  'rgba(15, 23, 42, 0.7)',
  'rgba(30, 41, 59, 0.8)',
  'rgba(17, 24, 39, 0.9)',
  'rgba(255, 255, 255, 0.1)',
  'rgba(220, 38, 38, 0.8)',
  'rgba(248, 250, 252, 0.1)',
]
const legacyTextColors = ['#ffffff', '#1f2937', '#0f172a']
const legacyGradients = [
  '#667eea, #764ba2, #f093fb',
  '#3b82f6, #8b5cf6, #ec4899',
  '#374151, #1f2937',
  '#f3f4f6, #e5e7eb',
  '#dc2626, #ea580c, #f59e0b',
  '#f1f5f9, #e2e8f0',
]

const directions: Record<Direction, string> = {
  'to-r': 'to right',
  'to-l': 'to left',
  'to-t': 'to top',
  'to-b': 'to bottom',
  'to-tr': 'to top right',
  'to-tl': 'to top left',
  'to-br': 'to bottom right',
  'to-bl': 'to bottom left',
}

const intents: Record<ButtonStyle, 'primary' | 'secondary' | 'ghost'> = {
  primary: 'primary',
  secondary: 'secondary',
  outline: 'secondary',
  ghost: 'ghost',
}

/** A full-width opening section with a title, a line of copy and up to two calls to action. */
export const Hero = ({
  preset = 'default',
  title,
  subtitle,
  backgroundColor,
  backgroundImage = '',
  backgroundOverlay,
  textColor,
  showButton = true,
  buttonText = 'Get Started',
  buttonLink = '#',
  buttonStyle,
  showSecondaryButton = true,
  secondaryButtonText = 'Learn More',
  secondaryButtonLink = '#',
  secondaryButtonStyle,
  alignment = 'center',
  minHeight = '600px',
  padding = '100px 24px',
  titleSize = 'xl',
  subtitleSize = 'large',
  showGradient,
  gradientDirection,
  gradientColors,
  animation = 'fade-in',
  borderRadius = '0px',
  shadow,
}: HeroProps) => {
  const titleId = useId()
  const presetConfig = presets[preset] ?? presets.default

  const finalShowGradient = showGradient !== undefined ? showGradient : presetConfig.showGradient
  const finalDirection = directions[gradientDirection || presetConfig.gradientDirection] ?? 'to right'
  const finalButtonStyle = buttonStyle || presetConfig.buttonStyle
  const finalSecondaryButtonStyle = secondaryButtonStyle || presetConfig.secondaryButtonStyle
  const finalShadow = shadow || presetConfig.shadow

  const image = backgroundImage?.trim() ?? ''
  const customBackground = customValue(backgroundColor, ...legacyBackgrounds)
  const customOverlay = customValue(backgroundOverlay, ...legacyOverlays)
  const customText = customValue(textColor, ...legacyTextColors)
  const customGradient = customValue(gradientColors, ...legacyGradients)

  const safeTitle = toText(title, 'Hero Title')
  const safeSubtitle = toText(subtitle)
  const safeButtonText = toText(buttonText, 'Get Started')
  const safeSecondaryButtonText = toText(secondaryButtonText, 'Learn More')

  const usesGradient = !image && finalShowGradient
  const showOverlay = Boolean(image) || (finalShowGradient && Boolean(customOverlay))

  const rootStyle = blockStyle({
    minHeight,
    padding,
    borderRadius,
    '--puck-hero-direction': finalDirection,
    '--puck-hero-fg': customText,
    '--puck-hero-solid': customBackground,
    '--puck-hero-gradient': customGradient
      ? `linear-gradient(${finalDirection}, ${customGradient
          .split(',')
          .map((c) => c.trim())
          .join(', ')})`
      : undefined,
  })

  const renderAction = (text: string, href: string, style: ButtonStyle) => (
    <Button
      asChild
      size="lg"
      intent={intents[style]}
      className={cn('puck-hero__action', `puck-hero__action--${style}`)}
    >
      <a href={href || '#'}>{text}</a>
    </Button>
  )

  return (
    <section
      className={cn(
        'puck-hero',
        `puck-hero--preset-${preset in presets ? preset : 'default'}`,
        `puck-hero--align-${alignment}`,
        `puck-hero--title-${titleSize}`,
        `puck-hero--subtitle-${subtitleSize}`,
        `puck-hero--shadow-${finalShadow}`,
        animation !== 'none' && `puck-hero--animate-${animation}`,
        usesGradient && 'puck-hero--gradient',
        image && 'puck-hero--image'
      )}
      data-theme={presetConfig.theme}
      style={rootStyle}
      aria-labelledby={titleId}
    >
      <div
        className="puck-hero__backdrop"
        style={image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined}
        aria-hidden="true"
      />
      {!image && <div className="puck-hero__grid" aria-hidden="true" />}
      {showOverlay && (
        <div
          className="puck-hero__overlay"
          style={customOverlay ? { background: customOverlay } : undefined}
          aria-hidden="true"
        />
      )}

      <div className="puck-hero__content">
        <h1 id={titleId} className="puck-hero__title">
          {safeTitle}
        </h1>

        {safeSubtitle && <p className="puck-hero__subtitle">{safeSubtitle}</p>}

        {((showButton && safeButtonText) || (showSecondaryButton && safeSecondaryButtonText)) && (
          <div className="puck-hero__actions">
            {showButton &&
              safeButtonText &&
              renderAction(safeButtonText, buttonLink, finalButtonStyle)}
            {showSecondaryButton &&
              safeSecondaryButtonText &&
              renderAction(safeSecondaryButtonText, secondaryButtonLink, finalSecondaryButtonStyle)}
          </div>
        )}
      </div>
    </section>
  )
}
