'use client'

import { cn } from '@/lib/utils'
import { Puck } from '@puckeditor/core'
import { v4 as uuidv4 } from 'uuid'
import { config } from './config'
import './puck-editor.css'

export interface PuckRendererProps {
  data: any
  className?: string
}

export const PuckRenderer = ({ data, className = '' }: PuckRendererProps) => {
  if (!data || !data.content) {
    return (
      <div className={cn('puck-shell__empty', className)}>
        <p>No content available</p>
      </div>
    )
  }

  // Recursive function to add keys to all components
  const addKeysToComponents = (components: any[]): any[] => {
    return components.map((item: any) => {
      const processedItem = {
        ...item,
        key: item.key || uuidv4(),
      }

      // If the component has children, process them recursively
      if (item.children && Array.isArray(item.children)) {
        processedItem.children = addKeysToComponents(item.children)
      }

      return processedItem
    })
  }

  // Ensure all content items have UUID keys while preserving IDs
  const processedData = {
    ...data,
    content: data.content ? addKeysToComponents(data.content) : [],
  }

  return (
    <div className={cn('puck-editor', 'puck-shell', className)}>
      <Puck config={config} data={processedData} />
    </div>
  )
}
