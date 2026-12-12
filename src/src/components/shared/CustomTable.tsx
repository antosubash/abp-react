'use client'

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
  paginationRange,
  Skeleton,
} from '@nuvui/react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@nuvui/table'
import { flexRender, type Table as TanstackTable } from '@tanstack/react-table'
import { Inbox } from 'lucide-react'
import { useMemo } from 'react'
import './custom-table.css'

export type TableViewProps<T> = {
  table: TanstackTable<T>
  totalCount: number
  pageSize: number
  isLoading?: boolean
  error?: string | null
  emptyStateMessage?: string
  className?: string
  'aria-label'?: string
}

/**
 * A server-paged table for a TanStack table instance, drawn with nuvui's Table parts.
 * Only the leaf header row is shown: column groups are for grouping, not display.
 */
export function CustomTable<T>({
  table,
  totalCount,
  pageSize,
  isLoading = false,
  error = null,
  emptyStateMessage = 'No records found',
  className,
  'aria-label': ariaLabel = 'Data table',
}: TableViewProps<T>) {
  const pageIndex = table.getState().pagination.pageIndex
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize))
  const headerGroups = table.getHeaderGroups()
  const leafHeaders = headerGroups[headerGroups.length - 1]
  const range = useMemo(
    () => paginationRange({ page: pageIndex + 1, count: pageCount }),
    [pageIndex, pageCount]
  )

  if (error) {
    return (
      <Alert intent="danger" className={className}>
        <AlertTitle>Couldn&apos;t load the data</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!isLoading && totalCount === 0) {
    return (
      <Empty className={['data-table__empty', className].filter(Boolean).join(' ')}>
        <EmptyMedia>
          <Inbox size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{emptyStateMessage}</EmptyTitle>
        <EmptyDescription>Try another search, or add the first one.</EmptyDescription>
      </Empty>
    )
  }

  const from = pageIndex * pageSize + 1
  const to = Math.min((pageIndex + 1) * pageSize, totalCount)

  return (
    <section className={['data-table', className].filter(Boolean).join(' ')} aria-busy={isLoading}>
      <TableContainer className="data-table__container">
        <Table aria-label={ariaLabel}>
          <TableHeader>
            <TableRow>
              {leafHeaders?.headers.map((header) => (
                <TableHead
                  key={header.id}
                  aria-sort={
                    header.column.getCanSort()
                      ? header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : header.column.getIsSorted() === 'desc'
                          ? 'descending'
                          : 'none'
                      : undefined
                  }
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {leafHeaders?.headers.map((header) => (
                      <TableCell key={header.id}>
                        <Skeleton shape="text" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} selected={row.getIsSelected()}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} data-cell={cell.column.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>

      <footer className="data-table__footer">
        <p className="data-table__summary">
          Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{totalCount}</strong>
        </p>
        {pageCount > 1 && (
          <Pagination aria-label={`${ariaLabel} pages`}>
            <PaginationList>
              <PaginationItem>
                <PaginationPrevious asChild disabled={!table.getCanPreviousPage()}>
                  <button type="button" onClick={() => table.previousPage()}>
                    Previous
                  </button>
                </PaginationPrevious>
              </PaginationItem>
              {range.map((item) =>
                typeof item === 'number' ? (
                  <PaginationItem key={item}>
                    <PaginationLink asChild active={item === pageIndex + 1}>
                      <button
                        type="button"
                        aria-label={`Page ${item}`}
                        onClick={() => table.setPageIndex(item - 1)}
                      >
                        {item}
                      </button>
                    </PaginationLink>
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationEllipsis />
                  </PaginationItem>
                )
              )}
              <PaginationItem>
                <PaginationNext asChild disabled={!table.getCanNextPage()}>
                  <button type="button" onClick={() => table.nextPage()}>
                    Next
                  </button>
                </PaginationNext>
              </PaginationItem>
            </PaginationList>
          </Pagination>
        )}
      </footer>
    </section>
  )
}
