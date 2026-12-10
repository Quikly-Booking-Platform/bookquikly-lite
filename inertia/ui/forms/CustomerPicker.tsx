import { useEffect, useMemo, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faXmark } from '@fortawesome/free-solid-svg-icons'
import { api } from '~/lib/api'
import { useSaveCustomer } from '~/pages/staff/customers/_hooks'
import { FormCancelButton, FormSubmitButton } from '~/ui/components/ThemedFormActionButtons'
import { toast, toastError } from '~/ui/components/Toast'

type Customer = {
  id: string
  fullName: string
  email?: string | null
  phone?: string | null
}

type Props = {
  value: string
  customers: Customer[]
  onChange: (value: string) => void
}

function previewCustomers(customers: Customer[], term: string) {
  const needle = term.toLowerCase()
  const filtered = term
    ? customers.filter((customer) => {
        const name = customer.fullName.toLowerCase()
        const email = (customer.email || '').toLowerCase()
        const phone = (customer.phone || '').toLowerCase()
        return name.includes(needle) || email.includes(needle) || phone.includes(needle)
      })
    : customers
  return [...filtered]
    .sort((left, right) => left.fullName.localeCompare(right.fullName))
    .slice(0, 20)
}

export default function CustomerPicker({ value, customers, onChange }: Props) {
  const save = useSaveCustomer()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [createdName, setCreatedName] = useState('')
  const customersRef = useRef(customers)
  const requestRef = useRef(0)
  const readyRef = useRef(ready)
  const queryRef = useRef(query)
  customersRef.current = customers
  readyRef.current = ready
  queryRef.current = query

  const selected = customers.find((customer) => customer.id === value)
  const selectedName = selected?.fullName || (value ? createdName : '')

  useEffect(() => {
    if (!open || creating) return
    const term = query.trim()
    if (term.length >= 3) setLoading(true)
    const handle = window.setTimeout(() => setDebouncedQuery(term), term.length >= 3 ? 300 : 0)
    return () => window.clearTimeout(handle)
  }, [open, query, creating])

  useEffect(() => {
    if (!open || creating) return
    const term = debouncedQuery
    const searching = term.length >= 3
    if (term.length > 0 && term.length < 3 && readyRef.current) {
      setResults(previewCustomers(customersRef.current, ''))
      setLoading(false)
      return
    }
    const requestId = ++requestRef.current
    setLoading(true)
    const params = searching ? `?q=${encodeURIComponent(term)}` : ''
    api<Customer[]>(`/staff/api/customers${params}`)
      .then((rows) => {
        if (requestId !== requestRef.current) return
        const list = customersRef.current
        const phoneMatches = searching
          ? list.filter((customer) =>
              (customer.phone || '').toLowerCase().includes(term.toLowerCase())
            )
          : []
        const merged = [...rows]
        for (const customer of phoneMatches) {
          if (!merged.some((row) => row.id === customer.id)) merged.push(customer)
        }
        setResults(merged.slice(0, 20))
        setReady(true)
        const latest = queryRef.current.trim()
        setLoading(latest.length >= 3 && latest !== term)
      })
      .catch(() => {
        if (requestId !== requestRef.current) return
        setResults(previewCustomers(customersRef.current, searching ? term : ''))
        setReady(true)
        const latest = queryRef.current.trim()
        setLoading(latest.length >= 3 && latest !== term)
      })
  }, [open, debouncedQuery, creating, customers])

  useEffect(() => {
    if (open) return
    setReady(false)
    setLoading(false)
    setResults([])
    setDebouncedQuery('')
  }, [open])

  const empty = useMemo(() => ready && results.length === 0, [ready, results])

  async function createCustomer() {
    if (!fullName.trim()) {
      toast.error('Enter a customer name.')
      return
    }
    try {
      const created = await save.mutateAsync({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
      })
      const customer = created as Customer
      setCreatedName(customer.fullName)
      onChange(customer.id)
      setCreating(false)
      setOpen(false)
      setQuery('')
      toast.success('Customer created.')
    } catch (caught) {
      toastError(caught, 'Could not create customer.')
    }
  }

  if (creating) {
    return (
      <div className="gcal-customer-create">
        <label>
          <span>Customer Name</span>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </label>
        <label>
          <span>Mobile Number (Optional)</span>
          <input value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label>
          <span>Email (Optional)</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <div className="gcal-customer-create-actions">
          <FormCancelButton
            onClick={() => {
              setCreating(false)
            }}
          />
          <FormSubmitButton
            mode="create"
            resourceLabel="customer"
            isPending={save.isPending}
            type="button"
            onClick={() => void createCustomer()}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="gcal-customer">
      <div className="gcal-customer-value">
        <button
          type="button"
          className="gcal-customer-toggle"
          aria-label="Customer"
          onClick={() => setOpen((current) => !current)}
        >
          {selectedName || 'Add customer'}
        </button>
        {value ? (
          <button
            type="button"
            className="gcal-customer-clear"
            aria-label="Clear customer"
            onClick={() => {
              onChange('')
              setCreatedName('')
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
              placeholder="Search customers"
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
            aria-label="Loading customers"
            aria-hidden={loading || !ready ? undefined : true}
          >
            <span />
          </div>
          {!ready ? null : empty ? (
            <div className="gcal-customer-empty">
              <button
                type="button"
                className="gcal-customer-add"
                onClick={() => {
                  setFullName(query.trim())
                  setPhone('')
                  setEmail('')
                  setCreating(true)
                }}
              >
                <FontAwesomeIcon icon={faPlus} />
                Add New Customer
              </button>
            </div>
          ) : (
            <div className="gcal-customer-list">
              {results.map((customer) => (
                <button
                  type="button"
                  key={customer.id}
                  className={customer.id === value ? 'is-selected' : undefined}
                  onClick={() => {
                    onChange(customer.id)
                    setCreatedName(customer.fullName)
                    setOpen(false)
                    setQuery('')
                  }}
                >
                  <span>{customer.fullName}</span>
                  {customer.phone ? <small>{customer.phone}</small> : null}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
