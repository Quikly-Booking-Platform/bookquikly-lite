import { useEffect, useMemo, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faXmark } from '@fortawesome/free-solid-svg-icons'
import { api } from '~/lib/api'
import { useSaveCustomer } from '~/pages/staff/customers/_hooks'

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

export default function CustomerPicker({ value, customers, onChange }: Props) {
  const save = useSaveCustomer()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [creating, setCreating] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [createdName, setCreatedName] = useState('')

  const selected = customers.find((customer) => customer.id === value)
  const selectedName = selected?.fullName || (value ? createdName : '')

  useEffect(() => {
    if (!open || creating) return
    const handle = window.setTimeout(() => {
      const term = query.trim()
      const params = term ? `?q=${encodeURIComponent(term)}` : ''
      api<Customer[]>(`/staff/api/customers${params}`)
        .then((rows) => {
          const phoneMatches = term
            ? customers.filter((customer) =>
                (customer.phone || '').toLowerCase().includes(term.toLowerCase())
              )
            : []
          const merged = [...rows]
          for (const customer of phoneMatches) {
            if (!merged.some((row) => row.id === customer.id)) merged.push(customer)
          }
          setResults(merged.slice(0, 20))
        })
        .catch(() => setResults([]))
    }, 150)
    return () => window.clearTimeout(handle)
  }, [open, query, creating, customers])

  const empty = useMemo(() => results.length === 0, [results])

  async function createCustomer() {
    setError('')
    if (!fullName.trim()) {
      setError('Enter a customer name.')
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
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create customer.')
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
        {error ? <p className="gcal-customer-error">{error}</p> : null}
        <div className="gcal-customer-create-actions">
          <button
            type="button"
            className="gcal-customer-back"
            onClick={() => {
              setCreating(false)
              setError('')
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="gcal-customer-submit"
            disabled={save.isPending}
            onClick={() => void createCustomer()}
          >
            {save.isPending ? 'Creating...' : 'Create Customer'}
          </button>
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
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            ) : null}
          </div>
          {empty ? (
            <div className="gcal-customer-empty">
              <button
                type="button"
                className="gcal-customer-add"
                onClick={() => {
                  setFullName(query.trim())
                  setPhone('')
                  setEmail('')
                  setError('')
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
