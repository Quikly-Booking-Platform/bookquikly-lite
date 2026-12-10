import { Link, usePage } from '@inertiajs/react'
import type { ReactNode } from 'react'
import { api } from '~/lib/api'

const links = [
  ['/staff', 'Home'],
  ['/staff/calendar', 'Calendar'],
  ['/staff/customers', 'Customers'],
  ['/staff/categories', 'Categories'],
  ['/staff/services', 'Services'],
  ['/staff/products', 'Products'],
  ['/staff/inventory', 'Inventory'],
  ['/staff/staff', 'Staff'],
  ['/staff/invoices', 'Billing'],
  ['/staff/payments', 'Payments'],
  ['/staff/taxes', 'Taxes'],
  ['/staff/settings', 'Settings'],
]

export default function StaffLayout({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const page = usePage()
  return (
    <div className="min-h-screen md:flex">
      <aside className="w-full bg-slate-900 text-white md:min-h-screen md:w-56">
        <div className="px-4 py-5 text-lg font-semibold">Quikly</div>
        <nav className="flex flex-col gap-1 px-2 pb-4">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={`rounded-md px-3 py-2 text-sm ${page.url === href ? 'bg-teal-700' : 'hover:bg-slate-800'}`}>
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="mx-4 mb-4 text-sm text-slate-300"
          onClick={async () => {
            await api('/api/logout', { method: 'POST', body: '{}' })
            window.location.href = '/login'
          }}
        >
          Sign out
        </button>
      </aside>
      <main className={compact ? 'min-w-0 flex-1 p-3' : 'flex-1 p-6'}>{children}</main>
    </div>
  )
}

export function ManageButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      title="Manage"
      aria-label={`Manage ${label}`}
      className="inline-flex h-9 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
      onClick={onClick}
    >
      Manage
    </button>
  )
}

export function ArchiveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      title="Archive"
      aria-label={`Archive ${label}`}
      className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-red-600"
      onClick={onClick}
    >
      Archive
    </button>
  )
}
