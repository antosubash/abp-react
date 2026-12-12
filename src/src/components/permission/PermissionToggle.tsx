'use client'

import { cn } from '@/lib/utils'
import { Badge, Field, FieldControl, FieldDescription, FieldLabel, Switch } from '@nuvui/react'
import { CircleCheck, CircleDashed } from 'lucide-react'
import { memo, useCallback } from 'react'
import './permission-toggle.css'

export type Management = 'identity' | 'tenant' | 'setting' | 'feature'
export type PermissionTracker = {
  name: string
  isGranted: boolean
}

type PermissionProps = {
  name: string
  id: string
  isGranted: boolean
  onUpdate?: () => void
  className?: string
  disabled?: boolean
  description?: string
  showIcon?: boolean
  variant?: 'default' | 'compact' | 'detailed'
}

/**
 * A switch that grants or revokes one permission, with its label and, in the
 * detailed variant, a description and a status badge.
 *
 * @param {PermissionProps} props - The properties for the PermissionToggle component.
 * @param {string} props.name - The name of the permission.
 * @param {string} props.id - The unique identifier for the permission.
 * @param {function} props.onUpdate - The callback function to be called when the permission is updated.
 * @param {string} [props.className] - Additional CSS classes to apply to the component.
 * @param {boolean} props.isGranted - Indicates whether the permission is granted.
 * @param {boolean} props.disabled - Indicates whether the toggle is disabled.
 * @param {string} [props.description] - Optional description for the permission.
 * @param {boolean} [props.showIcon] - Whether to show status icons.
 * @param {string} [props.variant] - The visual variant of the toggle.
 *
 * @returns {React.ReactElement} The rendered PermissionToggle component.
 */
function PermissionToggle({
  name,
  id,
  onUpdate,
  className,
  isGranted,
  disabled,
  description,
  showIcon = true,
  variant = 'default',
}: PermissionProps) {
  const onChangeEvent = useCallback(() => {
    onUpdate?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const statusIcon = showIcon ? (
    <span
      className={cn('permission-toggle__icon', isGranted && 'permission-toggle__icon--granted')}
      aria-hidden="true"
    >
      {isGranted ? <CircleCheck size={14} /> : <CircleDashed size={14} />}
    </span>
  ) : null

  return (
    <div
      className={cn(
        'permission-toggle',
        `permission-toggle--${variant}`,
        isGranted && 'permission-toggle--granted',
        className
      )}
    >
      <Field
        orientation="horizontal"
        controlId={id}
        disabled={disabled}
        className="permission-toggle__field"
      >
        <FieldControl>
          <Switch checked={isGranted} onCheckedChange={onChangeEvent} />
        </FieldControl>
        <FieldLabel className="permission-toggle__label">
          {variant !== 'detailed' && statusIcon}
          {name}
        </FieldLabel>
        {variant === 'detailed' && description && (
          <FieldDescription>{description}</FieldDescription>
        )}
      </Field>
      {variant === 'detailed' && (
        <Badge intent={isGranted ? 'success' : 'neutral'} variant="outline">
          {isGranted ? 'Granted' : 'Not granted'}
        </Badge>
      )}
    </div>
  )
}

export const Permission = memo(PermissionToggle)
