import { Link, usePage } from '@inertiajs/react'
import type { ReactNode } from 'react'
import { api } from '~/lib/api'

const links = [
  ['/staff', 'Home'],
  ['/staff/calendar', 'Calendar'],
  ['/staff/customers', 'Customers'],
  ['/staff/services', 'Services'],
  ['/staff/staff', 'Staff'],
  ['/staff/settings', 'Settings'],
]

export default function StaffLayout({
  children,
  compact = false,
}: {
  children: ReactNode
  compact?: boolean
}) {
  const page = usePage()
  return (
    <div className="min-h-screen md:flex">
      <aside className="w-full bg-slate-900 text-white md:min-h-screen md:w-56">
        <div className="px-4 py-5 text-lg font-semibold">Quikly</div>
        <nav className="flex flex-col gap-1 px-2 pb-4">
          {links.map(([href, label]) => {
            const path = page.url.split('?')[0]
            const active =
              href === '/staff' ? path === '/staff' : path === href || path.startsWith(`${href}/`)
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-md px-3 py-2 text-sm ${active ? 'bg-teal-700' : 'hover:bg-slate-800'}`}
              >
                {label}
              </Link>
            )
          })}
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
      className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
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
      className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
      onClick={onClick}
    >
      Archive
    </button>
  )
}
