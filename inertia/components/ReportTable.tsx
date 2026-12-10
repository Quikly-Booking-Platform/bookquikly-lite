import { useMemo, useState, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons'

export type ReportTableColumn<T> = {
  key: string
  label: ReactNode
  align?: 'left' | 'right' | 'center'
  sortValue?: (row: T) => string | number | null | undefined
  render: (row: T) => ReactNode
}

type SortDirection = 'asc' | 'desc'

type Props<T> = {
  columns: ReportTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyTitle?: string
  emptyDescription?: string
  isLoading?: boolean
  renderMobileCard?: (row: T) => ReactNode
}

const ALIGN = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
} as const

function compareValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
  direction: SortDirection
) {
  const multiplier = direction === 'asc' ? 1 : -1
  if (a === null || a === undefined || a === '') {
    if (b === null || b === undefined || b === '') return 0
    return multiplier
  }
  if (b === null || b === undefined || b === '') return -multiplier
  if (typeof a === 'number' && typeof b === 'number') return (a - b) * multiplier
  return (
    String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }) *
    multiplier
  )
}

export default function ReportTable<T>({
  columns,
  rows,
  rowKey,
  emptyTitle = 'No results found',
  emptyDescription,
  isLoading,
  renderMobileCard,
}: Props<T>) {
  const [sort, setSort] = useState<{ key: string; direction: SortDirection } | null>(null)

  const sortedRows = useMemo(() => {
    if (!sort) return rows
    const column = columns.find((item) => item.key === sort.key)
    if (!column?.sortValue) return rows
    return [...rows].sort((left, right) =>
      compareValues(column.sortValue!(left), column.sortValue!(right), sort.direction)
    )
  }, [rows, columns, sort])

  function toggleSort(column: ReportTableColumn<T>) {
    if (!column.sortValue) return
    setSort((current) => ({
      key: column.key,
      direction: current?.key === column.key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  if (isLoading) {
    return (
      <div className="report-table animate-pulse overflow-hidden rounded-lg bg-white shadow">
        <div className="flex gap-4 border-b border-gray-200 bg-gray-50 px-4 py-3 sm:px-6">
          {columns.map((column) => (
            <div key={column.key} className="h-4 flex-1 rounded bg-gray-200" />
          ))}
        </div>
        {Array.from({ length: 5 }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex gap-4 border-b border-gray-200 px-4 py-3 last:border-b-0 sm:px-6"
          >
            {columns.map((column) => (
              <div key={column.key} className="h-4 flex-1 rounded bg-gray-200" />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (!sortedRows.length) {
    return (
      <div className="report-table rounded-lg bg-white py-8 text-center text-gray-500 shadow">
        <p className="report-table-title mb-2 text-lg font-medium text-gray-900">{emptyTitle}</p>
        {emptyDescription ? <p className="text-sm text-gray-500">{emptyDescription}</p> : null}
      </div>
    )
  }

  return (
    <div className="report-table-wrap">
      {renderMobileCard ? (
        <div className="space-y-3 md:hidden">
          {sortedRows.map((row) => (
            <div
              key={rowKey(row)}
              className="report-table rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
            >
              {renderMobileCard(row)}
            </div>
          ))}
        </div>
      ) : null}
      <div
        className={`report-table overflow-hidden rounded-lg bg-white shadow ${renderMobileCard ? 'hidden md:block' : ''}`}
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((column) => {
                  const align = column.align ?? 'left'
                  const active = sort?.key === column.key
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-600 sm:px-6 ${ALIGN[align]}`}
                    >
                      {column.sortValue ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column)}
                          className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap hover:text-gray-700 ${align === 'right' ? 'ml-auto' : ''} ${align === 'center' ? 'mx-auto' : ''}`}
                        >
                          <span>{column.label}</span>
                          <FontAwesomeIcon
                            icon={
                              active ? (sort?.direction === 'asc' ? faSortUp : faSortDown) : faSort
                            }
                            className={`h-3 w-3 ${active ? 'text-gray-700' : 'text-gray-400'}`}
                          />
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {sortedRows.map((row) => (
                <tr key={rowKey(row)} className="hover:bg-gray-50">
                  {columns.map((column) => {
                    const align = column.align ?? 'left'
                    return (
                      <td
                        key={column.key}
                        className={`whitespace-nowrap px-4 py-3 text-sm text-gray-900 sm:px-6 ${ALIGN[align]}`}
                      >
                        {column.render(row)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
