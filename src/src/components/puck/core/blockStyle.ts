import type { CSSProperties } from 'react'

/**
 * Helpers shared by the Puck blocks for turning stored props into styles.
 *
 * Saved pages keep every prop a block had when it was added, including the
 * colors the old blocks used as defaults (`#374151`, `#ffffff`, ...). Those
 * were never chosen by an editor, so a value equal to one of them is read as
 * "use the theme", and the block falls back to its token-based look, which
 * follows light and dark mode. Anything else an editor typed is content and
 * is applied as is.
 */

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, '')

/**
 * Returns the value an editor chose, or `undefined` when it is empty or equals
 * one of the block's old built-in defaults.
 *
 * @param value - The stored prop.
 * @param legacyDefaults - The values the block used to ship as defaults.
 */
export function customValue(
  value: unknown,
  ...legacyDefaults: string[]
): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const normalized = normalize(trimmed)
  return legacyDefaults.some((legacy) => normalize(legacy) === normalized) ? undefined : trimmed
}

/** A style object that may hold CSS custom properties. */
export type BlockStyle = CSSProperties & Record<`--${string}`, string | number | undefined>

/**
 * Builds an inline style, leaving out every entry whose value is `undefined`,
 * so CSS defaults stay in charge of what the editor didn't set.
 */
export function blockStyle(entries: Record<string, string | number | undefined>): BlockStyle {
  const style: Record<string, string | number> = {}
  for (const [key, value] of Object.entries(entries)) {
    if (value !== undefined && value !== '') style[key] = value
  }
  return style as BlockStyle
}

/**
 * Turns stored text into a string, whatever shape older pages saved it in.
 */
export function toText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  if (value && typeof value === 'object') return JSON.stringify(value)
  return fallback
}
