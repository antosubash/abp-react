'use client'

import { Policy, useGrantedPolicies } from '@/lib/hooks/useGrantedPolicies'
import { cn } from '@/lib/utils'
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@nuvui/react'
import { PencilLine, Settings2, ShieldCheck, Trash2, type LucideIcon } from 'lucide-react'
import './permission-actions.css'

type PermissionActionsProps = {
  actions: Array<{
    icon: 'permission' | 'trash' | 'pencil' | 'features'
    callback: () => void
    policy: Policy
    visible?: boolean
  }>
}

const ACTION_META: Record<
  PermissionActionsProps['actions'][number]['icon'],
  { label: string; Icon: LucideIcon; danger?: boolean }
> = {
  permission: { label: 'Permissions', Icon: ShieldCheck },
  pencil: { label: 'Edit', Icon: PencilLine },
  features: { label: 'Features', Icon: Settings2 },
  trash: { label: 'Delete', Icon: Trash2, danger: true },
}

/**
 * The row actions of a table: one icon button per action, each named by its
 * `aria-label` and a tooltip. An action is only shown when the user has its
 * policy and it isn't hidden with `visible: false`.
 */
export const PermissionActions = ({ actions }: PermissionActionsProps) => {
  const { can } = useGrantedPolicies()
  const allowed = actions.filter((action) => can(action.policy) && action.visible !== false)

  if (allowed.length === 0) return null

  return (
    <TooltipProvider delayDuration={250}>
      <div className="permission-actions" role="group" aria-label="Actions">
        {allowed.map((action, index) => {
          const { label, Icon, danger } = ACTION_META[action.icon]
          return (
            <Tooltip key={`${action.icon}-${index}`}>
              <TooltipTrigger asChild>
                <Button
                  intent="ghost"
                  size="sm"
                  aria-label={label}
                  onClick={action.callback}
                  className={cn(
                    'permission-actions__button',
                    danger && 'permission-actions__button--danger'
                  )}
                >
                  <Icon size={16} aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </TooltipProvider>
  )
}
