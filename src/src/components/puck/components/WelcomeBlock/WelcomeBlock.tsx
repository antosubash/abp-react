'use client'

import { blockStyle, customValue, toText } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import { Badge, Kbd, TextReveal } from '@nuvui/react'
import { Lock, MousePointerClick, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useId } from 'react'
import { WelcomeBlockProps } from './WelcomeBlockProps'
import './welcome-block.css'

const steps = [
  {
    icon: MousePointerClick,
    title: 'Drop in a block',
    text: 'Drag a hero, text, image or table from the Components list on the left onto the page.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Make it yours',
    text: 'Select any block to edit its words, colors and spacing in the panel on the right.',
  },
  {
    icon: Lock,
    title: 'Lock what’s done',
    text: 'Use the lock in a block’s toolbar so finished sections can’t be moved or changed by accident.',
  },
]

/** What a new, empty page shows: a friendly start with the three steps to build it. */
export const WelcomeBlock = ({
  title,
  description,
  showTips = true,
  alignment = 'center',
  backgroundColor = '#f8fafc',
  textColor = '#1f2937',
  padding = '48px 24px',
  borderRadius = '8px',
}: WelcomeBlockProps) => {
  const titleId = useId()
  const safeTitle = toText(title, 'Welcome to Your New Page')
  const safeDescription = toText(description)
  const customBackground = customValue(backgroundColor, '#f8fafc')

  return (
    <section
      className={cn(
        'puck-welcome',
        `puck-welcome--align-${alignment}`,
        customBackground && 'puck-welcome--custom-bg'
      )}
      style={blockStyle({
        padding,
        borderRadius: customValue(borderRadius, '8px'),
        '--puck-welcome-bg': customBackground,
        '--puck-welcome-fg': customValue(textColor, '#1f2937'),
      })}
      aria-labelledby={titleId}
    >
      <div className="puck-welcome__glow" aria-hidden="true" />
      <div className="puck-welcome__grid" aria-hidden="true" />

      <div className="puck-welcome__body">
        <div className="puck-welcome__eyebrow">
          <span className="puck-welcome__icon" aria-hidden="true">
            <Sparkles size={22} />
          </span>
          <Badge intent="primary" variant="outline">
            Fresh canvas
          </Badge>
        </div>

        <h1 id={titleId} className="puck-welcome__title">
          <TextReveal lines={[safeTitle]} />
        </h1>

        {safeDescription && <p className="puck-welcome__description">{safeDescription}</p>}

        {showTips && (
          <>
            <ol className="puck-welcome__steps" role="list">
              {steps.map(({ icon: Icon, title: stepTitle, text }, index) => (
                <li key={stepTitle} className="puck-welcome__step">
                  <span className="puck-welcome__step-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="puck-welcome__step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 className="puck-welcome__step-title">{stepTitle}</h2>
                  <p className="puck-welcome__step-text">{text}</p>
                </li>
              ))}
            </ol>
            <p className="puck-welcome__hint">
              <Sparkles size={14} aria-hidden />
              <span>
                Tip: drag components from the left sidebar to build your page. Undo with{' '}
                <Kbd>Ctrl</Kbd> <Kbd>Z</Kbd>, and delete this welcome block once your page has content.
              </span>
            </p>
          </>
        )}
      </div>
    </section>
  )
}
