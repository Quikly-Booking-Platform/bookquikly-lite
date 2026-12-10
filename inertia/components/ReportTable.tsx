import type { ReactNode } from 'react'

export type ReportTableColumn<T> = {
  key: string
  label: string
  align?: 'left' | 'right'
  render: (row: T) => ReactNode
}

type Props<T> = {
  columns: ReportTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyTitle?: string
  emptyDescription?: string
  isLoading?: boolean
}

export default function ReportTable<T>({ columns, rows, rowKey, emptyTitle = 'No results found', emptyDescription, isLoading }: Props<T>) {
  if (isLoading) {
    return <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">Loading...</div>
  }
  if (!rows.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <p className="font-medium">{emptyTitle}</p>
        {emptyDescription ? <p className="text-sm text-gray-500">{emptyDescription}</p> : null}
      </div>
    )
  }
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={`px-4 py-3 font-medium ${column.align === 'right' ? 'text-right' : ''}`}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-t border-gray-100">
              {columns.map((column) => (
                <td key={column.key} className={`px-4 py-3 ${column.align === 'right' ? 'text-right' : ''}`}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
