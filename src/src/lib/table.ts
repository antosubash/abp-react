import {
  rowPaginationFeature,
  tableFeatures,
  type ColumnDef,
  type ReactTable,
  type RowData,
} from '@tanstack/react-table'

/**
 * The TanStack Table 9 features the admin lists use. They page on the server, so only
 * pagination is registered: sorting and filtering are done by the ABP API.
 */
export const pagedFeatures = tableFeatures({ rowPaginationFeature })

export type PagedFeatures = typeof pagedFeatures

/** A column of a server-paged admin list. */
export type PagedColumnDef<TData extends RowData> = ColumnDef<PagedFeatures, TData, any>

/** A server-paged admin list's table, as `useTable({ features: pagedFeatures, ... })` makes it. */
export type PagedTable<TData extends RowData> = ReactTable<PagedFeatures, TData>
