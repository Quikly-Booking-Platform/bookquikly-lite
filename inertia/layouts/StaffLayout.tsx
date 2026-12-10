import { useEffect, useState, type ReactNode } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBars,
  faCalendar,
  faGear,
  faRightFromBracket,
  faScissors,
  faUser,
  faUserTie,
} from '@fortawesome/free-solid-svg-icons'
import { api } from '~/lib/api'
import { readCollapsed, saveCollapsed } from '~/lib/collapse'
import QuiklyMarkIcon from '~/ui/components/QuiklyMarkIcon'

const sidebarKey = 'quikly-sidebar'

const links = [
  ['/staff/calendar', 'Calendar', faCalendar],
  ['/staff/customers', 'Customers', faUser],
  ['/staff/services', 'Services', faScissors],
  ['/staff/staff', 'Staff', faUserTie],
  ['/staff/settings', 'Settings', faGear],
] as const

export default function StaffLayout({
  children,
  compact = false,
}: {
  children: ReactNode
  compact?: boolean
}) {
  const page = usePage()
  const [collapsed, setCollapsed] = useState(() => readCollapsed(sidebarKey))

  useEffect(() => {
    setCollapsed(readCollapsed(sidebarKey))
  }, [])

  function toggleSidebar() {
    setCollapsed((current) => {
      const next = !current
      saveCollapsed(sidebarKey, next)
      return next
    })
  }

  return (
    <div className="min-h-screen md:flex">
      <aside
        className={`flex w-full flex-col bg-slate-900 text-white md:min-h-screen ${collapsed ? 'md:w-16' : 'md:w-56'}`}
      >
        <div
          className={`flex items-start gap-2 py-5 ${collapsed ? 'justify-center px-2' : 'px-4'}`}
        >
          {collapsed ? null : (
            <div className="flex items-center gap-2">
              <QuiklyMarkIcon size={32} />
              <div>
                <div className="text-lg font-semibold leading-tight">Quikly Lite</div>
                <div className="mt-0.5 text-xs font-normal text-slate-300">Booking Platform</div>
              </div>
            </div>
          )}
          <button
            type="button"
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-300 hover:bg-slate-800 ${collapsed ? '' : 'ml-auto'}`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            onClick={toggleSidebar}
          >
            <FontAwesomeIcon icon={faBars} className="h-3.5 w-3.5" />
          </button>
        </div>
        <nav className="flex flex-col gap-1 px-2 pb-4">
          {links.map(([href, label, icon]) => {
            const path = page.url.split('?')[0]
            const active = path === href || path.startsWith(`${href}/`)
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${collapsed ? 'justify-center' : ''} ${active ? 'bg-teal-700' : 'hover:bg-slate-800'}`}
              >
                <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />
                {collapsed ? null : label}
              </Link>
            )
          })}
        </nav>
        <div
          className={`mt-auto border-t border-slate-700 py-4 ${collapsed ? 'flex justify-center px-2' : 'px-4'}`}
        >
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex items-center gap-2 text-sm text-slate-300"
            onClick={async () => {
              await api('/api/logout', { method: 'POST', body: '{}' })
              router.visit('/login')
            }}
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="h-3.5 w-3.5" />
            {collapsed ? null : 'Sign out'}
          </button>
        </div>
      </aside>
      <main className={compact ? 'min-w-0 flex-1 p-3' : 'flex-1 p-6'}>{children}</main>
    </div>
  )
}

const manageClass =
  'inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50'

export function ManageButton({
  onClick,
  href,
  label,
}: {
  onClick?: () => void
  href?: string
  label: string
}) {
  if (href) {
    return (
      <Link href={href} title="Manage" aria-label={`Manage ${label}`} className={manageClass}>
        Manage
      </Link>
    )
  }
  return (
    <button
      type="button"
      title="Manage"
      aria-label={`Manage ${label}`}
      className={manageClass}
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
