'use client'

import { cn } from '@/lib/utils'
import { ActionBar, Puck, createUsePuck, usePuck } from '@puckeditor/core'
import {
  Badge,
  Button,
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Spinner,
} from '@nuvui/react'
import {
  AlertTriangle,
  Edit3,
  Eye,
  LayoutTemplate,
  Lock,
  PanelLeft,
  PanelRight,
  Redo2,
  RefreshCw,
  Undo2,
  Unlock,
} from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { config } from './config'
import './puck-editor.css'
import { migratePuckData } from './migrate'
import { ensureValidPuckData } from './utils'

export interface PuckEditorProps {
  data: any
  onChange: (data: any) => void
  onSave?: (data: any) => void
  readOnly?: boolean
  className?: string
}

const usePuckHook = createUsePuck<typeof config>()

// Enhanced Action Bar with better visual design
const ActionBarOverride = ({ 
  children, 
  label, 
  parentAction, 
  lockedComponents, 
  setLockedComponents 
}: { 
  children: React.ReactNode, 
  label?: string, 
  parentAction?: React.ReactNode, 
  lockedComponents: Record<string, boolean>, 
  setLockedComponents: React.Dispatch<React.SetStateAction<Record<string, boolean>>> 
}) => {
  const { selectedItem, getPermissions, refreshPermissions } = usePuck();
  const globalPermissions = getPermissions();
  
  useEffect(() => {
    if (selectedItem?.props?.id) {
      refreshPermissions({ item: selectedItem });
    }
  }, [lockedComponents, selectedItem, refreshPermissions]);

  if (!selectedItem || !selectedItem.props?.id) {
    return (
      <ActionBar>
        <ActionBar.Group>
          {parentAction}
          {label && <ActionBar.Label label={label} />}
        </ActionBar.Group>
        <ActionBar.Group>{children}</ActionBar.Group>
      </ActionBar>
    );
  }

  const itemId = selectedItem.props.id;
  const isLocked = !!lockedComponents[itemId];

  return (
    <ActionBar>
      <ActionBar.Group>
        {parentAction}
        {label && <ActionBar.Label label={label} />}
      </ActionBar.Group>
      <ActionBar.Group>
        {children}
        {globalPermissions.lockable && typeof itemId === 'string' && (
          <ActionBar.Action
            onClick={() => {
              setLockedComponents({
                ...lockedComponents,
                [itemId]: !isLocked,
              });
              refreshPermissions({ item: selectedItem });
            }}
            label={isLocked ? 'Unlock' : 'Lock'}
          >
            {isLocked ? <Unlock size={16} /> : <Lock size={16} />}
          </ActionBar.Action>
        )}
      </ActionBar.Group>
    </ActionBar>
  );
};

/**
 * The editor's top bar, drawn in place of Puck's own (which carries a publish
 * button this app doesn't use): what's on the page, undo and redo, the two
 * panels and the preview switch.
 */
const EditorHeader = ({ lockedCount }: { lockedCount: number }) => {
  const blockCount = usePuckHook((s) => s.appState.data.content?.length ?? 0)
  const ui = usePuckHook((s) => s.appState.ui)
  const dispatch = usePuckHook((s) => s.dispatch)
  const history = usePuckHook((s) => s.history)
  const isPreview = ui.previewMode === 'interactive'

  const toggle = (key: 'leftSideBarVisible' | 'rightSideBarVisible') =>
    dispatch({ type: 'setUi', ui: { [key]: !ui[key] } })

  return (
    <header className="puck-shell__header">
      <div className="puck-shell__title">
        <span className="puck-shell__logo" aria-hidden="true">
          <LayoutTemplate size={18} />
        </span>
        <span className="puck-shell__heading">
          <span className="puck-shell__name">Page builder</span>
          <span className="puck-shell__hint">Changes are kept until you save the page.</span>
        </span>
        <span className="cluster cluster--xs">
          <Badge intent="neutral">
            {blockCount} {blockCount === 1 ? 'block' : 'blocks'}
          </Badge>
          {lockedCount > 0 && (
            <Badge intent="warning" variant="outline">
              <Lock size={12} aria-hidden />
              {lockedCount} locked
            </Badge>
          )}
        </span>
      </div>

      <div className="puck-shell__tools" role="group" aria-label="Editor tools">
        <Button
          intent="ghost"
          size="sm"
          aria-label="Undo"
          disabled={!history.hasPast}
          onClick={() => history.back()}
        >
          <Undo2 size={16} aria-hidden />
        </Button>
        <Button
          intent="ghost"
          size="sm"
          aria-label="Redo"
          disabled={!history.hasFuture}
          onClick={() => history.forward()}
        >
          <Redo2 size={16} aria-hidden />
        </Button>
        <span className="puck-shell__divider" aria-hidden="true" />
        <Button
          intent="ghost"
          size="sm"
          aria-label="Components panel"
          aria-pressed={ui.leftSideBarVisible}
          onClick={() => toggle('leftSideBarVisible')}
        >
          <PanelLeft size={16} aria-hidden />
        </Button>
        <Button
          intent="ghost"
          size="sm"
          aria-label="Fields panel"
          aria-pressed={ui.rightSideBarVisible}
          onClick={() => toggle('rightSideBarVisible')}
        >
          <PanelRight size={16} aria-hidden />
        </Button>
        <Button
          intent={isPreview ? 'primary' : 'secondary'}
          size="sm"
          aria-pressed={isPreview}
          onClick={() =>
            dispatch({ type: 'setUi', ui: { previewMode: isPreview ? 'edit' : 'interactive' } })
          }
        >
          {isPreview ? <Edit3 size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
          {isPreview ? 'Back to editing' : 'Preview'}
        </Button>
      </div>
    </header>
  )
}

export const PuckEditor = ({
  data,
  onChange,
  onSave,
  readOnly = false,
  className = '',
}: PuckEditorProps) => {
  const [isInitialized, setIsInitialized] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [lockedComponents, setLockedComponents] = useState<Record<string, boolean>>({})

  // Process and validate the initial data
  const processedData = useMemo(() => {
    try {
      let processed = data
      
      // Ensure we have valid data
      if (typeof data === 'string') {
        try {
          processed = JSON.parse(data)
        } catch (parseError) {
          processed = null
        }
      }
      
      // Validate the processed data structure
      if (!processed || 
          typeof processed !== 'object' || 
          !processed.content || 
          !Array.isArray(processed.content)) {
        processed = {
          content: [],
          root: { props: { title: 'New Page' } },
          zones: {},
        }
      }
      
      return ensureValidPuckData(migratePuckData(processed)) as any
    } catch (error) {
      console.error('PuckEditor data processing error:', error)
      setHasError(true)
      setErrorMessage('Failed to load page content. Please try refreshing the page.')
      return {
        content: [],
        root: { props: { title: 'New Page' }, id: 'root' },
        zones: {},
      }
    }
  }, [data])

  // Initialize the editor once
  useEffect(() => {
    if (processedData && !isInitialized) {
      setIsInitialized(true)
      setHasError(false)
    }
  }, [processedData, isInitialized])

  const handleChange = useCallback(
    (newData: any) => {
      try {
        if (!newData) return
        const validData = ensureValidPuckData(newData)
        try {
          const dataToSend = JSON.stringify(validData)
          onChange(dataToSend)
        } catch (error) {
          setHasError(true)
          setErrorMessage('Failed to save changes. Please try again.')
        }
      } catch (error) {
        setHasError(true)
        setErrorMessage('Failed to update content. Please try again.')
      }
    },
    [onChange]
  )

  const handleSave = useCallback(
    (data: any) => {
      try {
        if (onSave) {
          onSave(data)
        }
      } catch (error) {
        setHasError(true)
        setErrorMessage('Failed to save. Please try again.')
      }
    },
    [onSave]
  )

  const resetError = useCallback(() => {
    setHasError(false)
    setErrorMessage('')
    setIsInitialized(false)
  }, [])

  const configOverride = useMemo(() => ({
    ...config,
    components: {
      ...Object.keys(config.components).reduce((acc, componentKey) => {
        const originalComponent = config.components[componentKey as keyof typeof config.components]
        return {
          ...acc,
          [componentKey]: {
            ...originalComponent,
            resolvePermissions: (data: any, { permissions }: any) => {
              if (data?.props?.id && lockedComponents[data.props.id]) {
                return {
                  drag: false,
                  edit: false,
                  duplicate: false,
                  delete: false,
                }
              }
              return permissions
            },
          },
        }
      }, {}),
    },
  }), [lockedComponents])

  if (hasError) {
    return (
      <div className={cn('puck-editor', 'puck-shell', 'puck-shell--state', className)}>
        <Empty className="puck-shell__state">
          <EmptyMedia className="puck-shell__state-icon puck-shell__state-icon--danger">
            <AlertTriangle size={22} aria-hidden />
          </EmptyMedia>
          <EmptyTitle>The editor hit a snag</EmptyTitle>
          <EmptyDescription>
            {errorMessage ||
              'The page editor encountered an error. Please try refreshing the page.'}
          </EmptyDescription>
          <EmptyActions>
            <Button onClick={resetError}>
              <RefreshCw size={16} aria-hidden />
              Retry editor
            </Button>
          </EmptyActions>
        </Empty>
      </div>
    )
  }

  if (!isInitialized || !processedData || !Array.isArray(processedData.content)) {
    const starting = !isInitialized || !processedData
    return (
      <div className={cn('puck-editor', 'puck-shell', 'puck-shell--state', className)}>
        <div className="puck-shell__state puck-shell__loading" role="status">
          <span className="puck-shell__state-icon">
            <Spinner size="lg" label="" />
          </span>
          <h3 className="puck-shell__state-title">
            {starting ? 'Loading editor' : 'Initializing editor'}
          </h3>
          <p className="text-muted">
            {starting ? 'Preparing your content editor…' : 'Setting up your workspace…'}
          </p>
        </div>
      </div>
    )
  }

  const lockedCount = Object.values(lockedComponents).filter(Boolean).length

  return (
    <div className={cn('puck-editor', 'puck-shell', className)}>
      <Puck
        config={configOverride}
        data={processedData}
        onChange={handleChange}
        iframe={{ enabled: false }}
        permissions={{ lockable: true, publish: false }} // Disable publish functionality
        overrides={{
          actionBar: (props) => (
            <ActionBarOverride {...props} lockedComponents={lockedComponents} setLockedComponents={setLockedComponents} />
          ),
          // Our own header: no publish button, plus undo, panels and preview.
          header: () => <EditorHeader lockedCount={lockedCount} />,
        }}
      />
    </div>
  )
}
