'use client'

import { PermissionGrantInfoDto } from '@/client'
import { Search } from '@/components/shared/Search'
import { cn } from '@/lib/utils'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
  Progress,
  Switch,
  VisuallyHidden,
} from '@nuvui/react'
import {
  Building2,
  ChevronsDownUp,
  ChevronsUpDown,
  FileText,
  Lock,
  SearchX,
  Settings,
  ShieldCheck,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import './permission-panel.css'

export type PermissionGroupView = {
  displayName?: string | null
  permissions?: PermissionGrantInfoDto[] | null
}

type Tone = 'primary' | 'accent' | 'accent-2' | 'warning' | 'success'

const groupLook = (name: string): { Icon: LucideIcon; tone: Tone } => {
  const key = name.toLowerCase()
  if (key.includes('tenant')) return { Icon: Building2, tone: 'accent' }
  if (key.includes('setting')) return { Icon: Settings, tone: 'accent-2' }
  if (key.includes('feature')) return { Icon: Zap, tone: 'warning' }
  if (key.includes('cms')) return { Icon: FileText, tone: 'success' }
  if (key.includes('identity') || key.includes('user') || key.includes('role'))
    return { Icon: Users, tone: 'primary' }
  return { Icon: ShieldCheck, tone: 'primary' }
}

const spaced = (text: string) => text.replace(/([a-z])([A-Z])/g, '$1 $2')

/** "AbpIdentity.Roles" reads as "Roles", from "Abp Identity". */
const splitGroupName = (name: string) => {
  const parts = name.split('.')
  if (parts.length < 2) return { title: spaced(name), scope: '' }
  return { title: spaced(parts.slice(1).join(' ')), scope: spaced(parts[0] ?? '') }
}

type PermissionPanelProps = {
  /** The groups to show, already filtered by the search. */
  groups: PermissionGroupView[]
  totalCount: number
  grantedCount: number
  allGranted: boolean
  onToggleAll: () => void
  onToggle: (permission: PermissionGrantInfoDto) => void
  /** Nothing can be changed, such as for the admin role. */
  locked?: boolean
  search: string
  onSearchChange: (value: string) => void
  /** The words shown for a permission. */
  getLabel: (permission: PermissionGrantInfoDto) => string
  /** Whether a permission differs from what's saved. */
  isPending?: (permission: PermissionGrantInfoDto) => boolean
  /** The level of the group headings, to fit the page's outline. */
  headingLevel?: 2 | 3 | 4
  className?: string
}

/**
 * Everything needed to grant and revoke a set of permissions: how many are
 * granted, a switch for all of them, a search, and each group of permissions
 * in an accordion with a switch per permission.
 */
export function PermissionPanel({
  groups,
  totalCount,
  grantedCount,
  allGranted,
  onToggleAll,
  onToggle,
  locked = false,
  search,
  onSearchChange,
  getLabel,
  isPending,
  headingLevel = 2,
  className,
}: PermissionPanelProps) {
  const groupKeys = useMemo(
    () => groups.map((group, index) => group.displayName || `group-${index}`),
    [groups]
  )
  const [open, setOpen] = useState<string[] | null>(null)
  const openValue = open ?? groupKeys.slice(0, 1)
  const keysSignature = groupKeys.join('|')

  // While searching, open every group that still has a match.
  useEffect(() => {
    if (search) setOpen(keysSignature ? keysSignature.split('|') : [])
  }, [search, keysSignature])

  const percent = totalCount > 0 ? Math.round((grantedCount / totalCount) * 100) : 0
  const matchCount = groups.reduce((total, group) => total + (group.permissions?.length ?? 0), 0)

  return (
    <div className={cn('permission-panel', className)}>
      <section className="permission-panel__overview" aria-label="Summary">
        <div className="permission-panel__meter">
          <div className="permission-panel__meter-head">
            <p className="permission-panel__eyebrow">Coverage</p>
            <p className="permission-panel__percent">{percent}%</p>
          </div>
          <p className="permission-panel__headline">
            <strong>{grantedCount}</strong> of <strong>{totalCount}</strong> permissions granted
          </p>
          <Progress
            value={grantedCount}
            max={Math.max(totalCount, 1)}
            aria-label="Permissions granted"
            getValueLabel={() => `${grantedCount} of ${totalCount} granted`}
            className="permission-panel__progress"
          />
          <dl className="permission-panel__legend">
            <div>
              <dt>
                <span className="permission-panel__dot permission-panel__dot--on" aria-hidden />
                Granted
              </dt>
              <dd>{grantedCount}</dd>
            </div>
            <div>
              <dt>
                <span className="permission-panel__dot" aria-hidden />
                Not granted
              </dt>
              <dd>{totalCount - grantedCount}</dd>
            </div>
          </dl>
        </div>

        <div className="permission-panel__master">
          <Field orientation="horizontal" disabled={locked}>
            <FieldControl>
              <Switch checked={allGranted} onCheckedChange={onToggleAll} />
            </FieldControl>
            <FieldLabel className="permission-panel__master-label">
              Grant every permission
            </FieldLabel>
            <FieldDescription>
              {allGranted
                ? 'All permissions are granted. Turn off to revoke them all.'
                : `Some permissions are not granted. Turn on to grant all ${totalCount} at once.`}
            </FieldDescription>
          </Field>
        </div>
      </section>

      {locked && (
        <Alert intent="warning" icon={<Lock size={18} aria-hidden />}>
          <AlertTitle>These permissions are locked</AlertTitle>
          <AlertDescription>
            Admin permissions cannot be modified for security reasons.
          </AlertDescription>
        </Alert>
      )}

      <div className="permission-panel__toolbar">
        <Search
          value={search}
          onUpdate={onSearchChange}
          placeholder="Search permissions…"
          label="Search permissions"
          className="permission-panel__search"
        />
        <div className="cluster cluster--xs">
          <Button intent="ghost" size="sm" onClick={() => setOpen(groupKeys)}>
            <ChevronsUpDown size={14} aria-hidden />
            Expand all
          </Button>
          <Button intent="ghost" size="sm" onClick={() => setOpen([])}>
            <ChevronsDownUp size={14} aria-hidden />
            Collapse all
          </Button>
        </div>
      </div>

      <p className="sr-only" role="status">
        {search ? `${matchCount} permissions match “${search}”` : ''}
      </p>

      {groups.length === 0 ? (
        <Empty className="permission-panel__empty">
          <EmptyMedia>
            <SearchX size={22} aria-hidden />
          </EmptyMedia>
          <EmptyTitle>
            {search ? `No permissions match “${search}”` : 'No permissions to show'}
          </EmptyTitle>
          <EmptyDescription>
            {search
              ? 'Check the spelling, or clear the search to see every permission.'
              : 'There are no permissions defined for this one yet.'}
          </EmptyDescription>
        </Empty>
      ) : (
        <Accordion
          type="multiple"
          value={openValue}
          onValueChange={setOpen}
          className="permission-panel__groups"
        >
          {groups.map((group, index) => {
            const key = groupKeys[index] ?? `group-${index}`
            const name = group.displayName || 'Permissions'
            const { title, scope } = splitGroupName(name)
            const { Icon, tone } = groupLook(name)
            const permissions = group.permissions ?? []
            const granted = permissions.filter((p) => p.isGranted).length
            const pendingCount = isPending ? permissions.filter(isPending).length : 0

            return (
              <AccordionItem key={key} value={key} className="permission-panel__group">
                <AccordionTrigger headingLevel={headingLevel} className="permission-panel__trigger">
                  <span className="permission-panel__trigger-inner">
                    <span
                      className={`permission-panel__group-icon permission-panel__group-icon--${tone}`}
                      aria-hidden
                    >
                      <Icon size={18} />
                    </span>
                    <span className="permission-panel__group-text">
                      <span className="permission-panel__group-name">{title}</span>
                      {scope && <span className="permission-panel__group-scope">{scope}</span>}
                    </span>
                    <span className="permission-panel__group-badges">
                      {pendingCount > 0 && (
                        <Badge intent="warning" variant="outline">
                          {pendingCount} unsaved
                        </Badge>
                      )}
                      <Badge
                        intent={
                          granted === permissions.length && granted > 0
                            ? 'success'
                            : granted === 0
                              ? 'neutral'
                              : 'primary'
                        }
                        variant="outline"
                      >
                        {granted}/{permissions.length}
                        <VisuallyHidden> granted</VisuallyHidden>
                      </Badge>
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="permission-panel__list">
                    {permissions.map((permission, i) => {
                      const label = getLabel(permission)
                      const pending = isPending?.(permission) ?? false
                      return (
                        <li
                          key={permission.name ?? i}
                          className={cn(
                            'permission-panel__row',
                            permission.parentName && 'permission-panel__row--child',
                            pending && 'permission-panel__row--pending'
                          )}
                        >
                          <Field
                            orientation="horizontal"
                            disabled={locked}
                            className="permission-panel__field"
                          >
                            <FieldControl>
                              <Switch
                                checked={!!permission.isGranted}
                                onCheckedChange={() => onToggle(permission)}
                              />
                            </FieldControl>
                            <FieldLabel className="permission-panel__label">{label}</FieldLabel>
                            {permission.name && permission.name !== label && (
                              <FieldDescription className="permission-panel__key">
                                {permission.name}
                              </FieldDescription>
                            )}
                          </Field>
                          <span className="permission-panel__status">
                            {pending && (
                              <Badge intent="warning" variant="outline">
                                Unsaved
                              </Badge>
                            )}
                            <Badge
                              intent={permission.isGranted ? 'success' : 'neutral'}
                              variant="outline"
                            >
                              {permission.isGranted ? 'Granted' : 'Not granted'}
                            </Badge>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      )}
    </div>
  )
}
