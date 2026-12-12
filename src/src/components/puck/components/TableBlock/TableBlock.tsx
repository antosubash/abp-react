'use client'

import { blockStyle, customValue } from '@/components/puck/core/blockStyle'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@nuvui/table'
import { TableProperties } from 'lucide-react'
import { TableBlockProps } from './TableBlockProps'
import './table-block.css'

/** Rows stored as CSV text (one row per line) or as an array of rows. */
const parseData = (data: string[][] | string | undefined): string[][] => {
  if (typeof data === 'string') {
    return data
      .trim()
      .split('\n')
      .filter((row) => row.trim().length > 0)
      .map((row) => row.split(',').map((cell) => cell.trim()))
  }
  return Array.isArray(data) ? data.filter(Array.isArray) : []
}

/** Headings stored as comma-separated text or as an array. */
const parseHeaders = (headers: string[] | string | undefined): string[] => {
  if (typeof headers === 'string') {
    return headers
      .split(',')
      .map((header) => header.trim())
      .filter(Boolean)
  }
  return Array.isArray(headers) ? headers : []
}

/** Turns a CSS padding shorthand into the table's vertical and horizontal cell padding. */
const cellPadding = (padding: string | undefined) => {
  const parts = (padding ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return { y: undefined, x: undefined }
  return { y: parts[0], x: parts[1] ?? parts[0] }
}

const aligns = { left: 'start', center: 'center', right: 'end' } as const

/** A table written out by the editor: a price list, a comparison, a schedule. */
export const TableBlock = ({
  data,
  headers,
  style = 'default',
  alignment = 'left',
  fontSize = 'base',
  maxWidth = 'full',
  padding = '12px',
  borderColor = '#e5e7eb',
  headerBackgroundColor = '#f9fafb',
  headerTextColor = '#374151',
  rowBackgroundColor = '#ffffff',
  rowTextColor = '#374151',
  stripedRowColor = '#f9fafb',
}: TableBlockProps) => {
  const tableData = parseData(data)
  const tableHeaders = parseHeaders(headers)
  const align = aligns[alignment] ?? 'start'
  const { y, x } = cellPadding(padding)
  const label = tableHeaders.length ? `Table of ${tableHeaders.join(', ')}` : 'Table'

  if (!tableData.length) {
    return (
      <div className="puck-table">
        <p className="puck-table__empty">
          <TableProperties size={18} aria-hidden />
          No table data yet. Add one row per line, with commas between cells.
        </p>
      </div>
    )
  }

  return (
    <div className="puck-table">
      <TableContainer
        aria-label={label}
        className={cn(
          'puck-table__container',
          `puck-table--${style}`,
          `puck-table--size-${fontSize}`,
          `puck-table--width-${maxWidth}`
        )}
        style={blockStyle({
          '--nuv-table-cell-padding-y': y,
          '--nuv-table-cell-padding-x': x,
          '--nuv-table-border': customValue(borderColor, '#e5e7eb'),
          '--nuv-table-header-bg': customValue(headerBackgroundColor, '#f9fafb'),
          '--nuv-table-header-fg': customValue(headerTextColor, '#374151'),
          '--nuv-table-bg': customValue(rowBackgroundColor, '#ffffff'),
          '--nuv-table-fg': customValue(rowTextColor, '#374151'),
          '--nuv-table-stripe-bg': customValue(stripedRowColor, '#f9fafb'),
        })}
      >
        <Table striped={style === 'striped'} aria-label={label}>
          {tableHeaders.length > 0 && (
            <TableHeader>
              <TableRow>
                {tableHeaders.map((header, index) => (
                  <TableHead key={index} align={align}>
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
          )}
          <TableBody>
            {tableData.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <TableCell key={cellIndex} align={align} rowHeader={cellIndex === 0}>
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  )
}
