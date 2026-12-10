import { useQuery } from '@tanstack/react-query'
import StaffLayout from '~/layouts/StaffLayout'
import { api } from '~/lib/api'

export default function StaffHome() {
  const appointments = useQuery({ queryKey: ['appointments'], queryFn: () => api<unknown[]>('/staff/api/appointments') })
  const invoices = useQuery({ queryKey: ['invoices'], queryFn: () => api<unknown[]>('/staff/api/invoices') })
  return (
    <StaffLayout>
      <h1 className="text-2xl font-semibold">Home</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Appointments</p>
          <p className="text-3xl font-semibold">{appointments.data?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Invoices</p>
          <p className="text-3xl font-semibold">{invoices.data?.length ?? 0}</p>
        </div>
      </div>
    </StaffLayout>
  )
}
