import type { ReactNode } from 'react'
import { Link, router } from '@inertiajs/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import StaffLayout from '~/layouts/StaffLayout'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'

export function ResourceListHeader({
  title,
  addHref,
  addLabel,
}: {
  title: string
  addHref: string
  addLabel: string
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <Link href={addHref} className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white">
        {addLabel}
      </Link>
    </div>
  )
}

export function ResourceListPanel({
  search,
  onSearch,
  placeholder,
  children,
}: {
  search: string
  onSearch: (value: string) => void
  placeholder: string
  children: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="border-b border-gray-200 p-4">
        <label className="relative block max-w-sm">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
          />
          <input
            className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm"
            placeholder={placeholder}
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>
      </div>
      {children}
    </div>
  )
}

export function ResourceFormCard({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`space-y-4 rounded-xl border border-gray-200 bg-white p-5 ${className}`}>
      {children}
    </div>
  )
}

export function ResourceFormShell({
  title,
  missing,
  missingMessage,
  loading,
  loadingMessage,
  backHref,
  resourceLabel,
  children,
}: {
  title: string
  missing: boolean
  missingMessage: string
  loading: boolean
  loadingMessage: string
  backHref: string
  resourceLabel: string
  children: ReactNode
}) {
  return (
    <StaffLayout>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">{title}</h1>
      </div>
      {missing ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">{missingMessage}</p>
          <FormActionBar
            mode="edit"
            resourceLabel={resourceLabel}
            backHref={backHref}
            onCancel={() => router.visit(backHref)}
            showSubmit={false}
          />
        </div>
      ) : loading ? (
        <p className="text-sm text-gray-600">{loadingMessage}</p>
      ) : (
        children
      )}
    </StaffLayout>
  )
}
