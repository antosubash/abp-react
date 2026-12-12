'use client'

import { CheckboxCard, ChoiceCardDescription, ChoiceCardTitle } from '@nuvui/react'
import { Eye, Sparkles } from 'lucide-react'

type RoleFlagsProps = {
  isDefault?: boolean
  isPublic?: boolean
  onDefaultChange: (value: boolean) => void
  onPublicChange: (value: boolean) => void
}

/** The two settings of a role, "default" and "public", as cards to tick. */
export function RoleFlags({
  isDefault,
  isPublic,
  onDefaultChange,
  onPublicChange,
}: RoleFlagsProps) {
  return (
    <fieldset className="role-dialog__flags form-grid__full">
      <legend className="role-dialog__legend">Settings</legend>
      <CheckboxCard
        name="isDefault"
        checked={!!isDefault}
        onCheckedChange={(checked) => onDefaultChange(!!checked.valueOf())}
        indicator="end"
      >
        <span className="role-dialog__flag-head">
          <Sparkles size={16} aria-hidden className="role-dialog__flag-icon" />
          <ChoiceCardTitle>Default role</ChoiceCardTitle>
        </span>
        <ChoiceCardDescription>Given to every new user automatically.</ChoiceCardDescription>
      </CheckboxCard>
      <CheckboxCard
        name="isPublic"
        checked={!!isPublic}
        onCheckedChange={(checked) => onPublicChange(!!checked.valueOf())}
        indicator="end"
      >
        <span className="role-dialog__flag-head">
          <Eye size={16} aria-hidden className="role-dialog__flag-icon" />
          <ChoiceCardTitle>Public role</ChoiceCardTitle>
        </span>
        <ChoiceCardDescription>Other users can see who holds it.</ChoiceCardDescription>
      </CheckboxCard>
    </fieldset>
  )
}
