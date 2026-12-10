import { useEffect, useMemo, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { api } from '~/lib/api'

type Service = {
  id: string
  name: string
  durationMinutes?: number | string | null
  isActive?: boolean | number | null
}

type Props = {
  value: string
  services: Service[]
  onChange: (value: string) => void
}

function visibleServices(services: Service[], value: string, term: string) {
  const needle = term.toLowerCase()
  return services
    .filter(
      (service) => (service.isActive !== false && service.isActive !== 0) || service.id === value
    )
    .filter((service) => !needle || service.name.toLowerCase().includes(needle))
    .sort((left, right) => left.name.localeCompare(right.name))
}

export default function ServicePicker({ value, services, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState<Service[]>([])
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedName, setSelectedName] = useState('')
  const servicesRef = useRef(services)
  const requestRef = useRef(0)
  const readyRef = useRef(ready)
  const queryRef = useRef(query)
  const valueRef = useRef(value)
  servicesRef.current = services
  readyRef.current = ready
  queryRef.current = query
  valueRef.current = value

  const selected = services.find((service) => service.id === value)
  const label = selected?.name || (value ? selectedName : '')

  useEffect(() => {
    if (!open) return
    const term = query.trim()
    if (term.length >= 3) setLoading(true)
    const handle = window.setTimeout(() => setDebouncedQuery(term), term.length >= 3 ? 300 : 0)
    return () => window.clearTimeout(handle)
  }, [open, query])

  useEffect(() => {
    if (!open) return
    const term = debouncedQuery
    const searching = term.length >= 3
    if (term.length > 0 && term.length < 3 && readyRef.current) {
      setResults(visibleServices(servicesRef.current, valueRef.current, ''))
      setLoading(false)
      return
    }
    const requestId = ++requestRef.current
    setLoading(true)
    api<Service[]>('/staff/api/services')
      .then((rows) => {
        if (requestId !== requestRef.current) return
        setResults(visibleServices(rows, valueRef.current, searching ? term : ''))
        setReady(true)
        const latest = queryRef.current.trim()
        setLoading(latest.length >= 3 && latest !== term)
      })
      .catch(() => {
        if (requestId !== requestRef.current) return
        setResults(visibleServices(servicesRef.current, valueRef.current, searching ? term : ''))
        setReady(true)
        const latest = queryRef.current.trim()
        setLoading(latest.length >= 3 && latest !== term)
      })
  }, [open, debouncedQuery, services])

  useEffect(() => {
    if (open) return
    setReady(false)
    setLoading(false)
    setResults([])
    setDebouncedQuery('')
  }, [open])

  const empty = useMemo(() => ready && results.length === 0, [ready, results])

  return (
    <div className="gcal-customer">
      <div className="gcal-customer-value">
        <button
          type="button"
          className="gcal-customer-toggle"
          aria-label="Service"
          onClick={() => setOpen((current) => !current)}
        >
          {label || 'Add service'}
        </button>
        {value ? (
          <button
            type="button"
            className="gcal-customer-clear"
            aria-label="Clear service"
            onClick={() => {
              onChange('')
              setSelectedName('')
            }}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        ) : null}
      </div>
      {open ? (
        <div className="gcal-customer-menu">
          <div className="gcal-customer-search">
            <input
              value={query}
              placeholder="Search services"
              onChange={(event) => {
                const next = event.target.value
                setQuery(next)
                if (next.trim().length >= 3) setLoading(true)
              }}
              autoFocus
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            ) : null}
          </div>
          <div
            className={`gcal-customer-progress${loading || !ready ? ' is-active' : ''}`}
            role="progressbar"
            aria-label="Loading services"
            aria-hidden={loading || !ready ? undefined : true}
          >
            <span />
          </div>
          {!ready ? null : empty ? (
            <div className="gcal-customer-empty">
              <p className="gcal-customer-status">No services found</p>
            </div>
          ) : (
            <div className="gcal-customer-list">
              {results.map((service) => (
                <button
                  type="button"
                  key={service.id}
                  className={service.id === value ? 'is-selected' : undefined}
                  onClick={() => {
                    onChange(service.id)
                    setSelectedName(service.name)
                    setOpen(false)
                    setQuery('')
                  }}
                >
                  <span>{service.name}</span>
                  {service.durationMinutes ? <small>{service.durationMinutes} mins</small> : null}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
