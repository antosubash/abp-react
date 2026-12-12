'use client'

import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  ScrollArea,
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@nuvui/react'
import { Check, History, RotateCcw, Undo2, X } from 'lucide-react'
import { useMemo } from 'react'
import './permission-change-history.css'
import { PermissionChange } from './useEnhancedPermissionChanges'

interface PermissionChangeHistoryProps {
  changes: PermissionChange[]
  onUndo: () => void
  onReset: () => void
  canUndo: boolean
  canReset: boolean
  /** Turns a permission's name into the words shown for it. */
  getLabel?: (permissionName: string) => string
  className?: string
}

const formatTime = (timestamp: number) => new Date(timestamp).toLocaleTimeString()

/** The unsaved changes made on a permissions screen, newest first, with undo and reset. */
export const PermissionChangeHistory = ({
  changes,
  onUndo,
  onReset,
  canUndo,
  canReset,
  getLabel,
  className,
}: PermissionChangeHistoryProps) => {
  const stats = useMemo(() => {
    const granted = changes.filter((c) => c.newValue && !c.oldValue).length
    const revoked = changes.filter((c) => !c.newValue && c.oldValue).length

    return { granted, revoked, total: changes.length }
  }, [changes])

  const recent = useMemo(() => changes.slice(-10).reverse(), [changes])

  return (
    <Card className={['change-history', className].filter(Boolean).join(' ')}>
      <CardHeader>
        <CardTitle className="change-history__title">
          <History size={18} aria-hidden /> Change history
        </CardTitle>
        <CardDescription>What you changed since the last save.</CardDescription>
        <CardAction className="change-history__actions">
          <Button intent="secondary" size="sm" onClick={onUndo} disabled={!canUndo}>
            <Undo2 size={14} aria-hidden />
            Undo
          </Button>
          <Button intent="ghost" size="sm" onClick={onReset} disabled={!canReset}>
            <RotateCcw size={14} aria-hidden />
            Reset
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="stack">
        <dl className="change-history__stats">
          <div className="change-history__stat change-history__stat--granted">
            <dt>Granted</dt>
            <dd>{stats.granted}</dd>
          </div>
          <div className="change-history__stat change-history__stat--revoked">
            <dt>Revoked</dt>
            <dd>{stats.revoked}</dd>
          </div>
          <div className="change-history__stat">
            <dt>Total</dt>
            <dd>{stats.total}</dd>
          </div>
        </dl>

        {changes.length === 0 ? (
          <Empty className="change-history__empty">
            <EmptyMedia>
              <History size={20} aria-hidden />
            </EmptyMedia>
            <EmptyTitle asChild>
              <h4>No changes yet</h4>
            </EmptyTitle>
            <EmptyDescription>Flip a permission and it shows up here.</EmptyDescription>
          </Empty>
        ) : (
          <ScrollArea className="change-history__scroll" aria-label="Recent changes">
            <Timeline aria-label="Recent permission changes" className="change-history__timeline">
              {recent.map((change) => (
                <TimelineItem key={`${change.permissionName}-${change.timestamp}`}>
                  <TimelineMarker intent={change.newValue ? 'success' : 'danger'}>
                    {change.newValue ? (
                      <Check size={12} aria-hidden />
                    ) : (
                      <X size={12} aria-hidden />
                    )}
                  </TimelineMarker>
                  <TimelineContent>
                    <TimelineTitle>
                      {getLabel ? getLabel(change.permissionName) : change.permissionName}
                    </TimelineTitle>
                    <TimelineDescription>
                      {change.newValue ? 'Granted' : 'Revoked'}
                    </TimelineDescription>
                    <TimelineTime dateTime={new Date(change.timestamp).toISOString()}>
                      {formatTime(change.timestamp)}
                    </TimelineTime>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
