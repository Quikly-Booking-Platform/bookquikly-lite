import db from '@adonisjs/lucid/services/db'
import Staff from '#models/staff'
import type { ApiClient } from '@japa/api-client'

export const ownerPayload = {
  businessName: 'Test Salon',
  timezone: 'Pacific/Auckland',
  countryIso2: 'nz',
  currency: 'NZD',
  ownerName: 'Owner One',
  ownerEmail: 'owner@example.com',
  ownerPassword: 'password1',
}

export async function resetDatabase() {
  await db.from('correspondences').delete()
  await db.from('settings').delete()
  await db.from('appointments').delete()
  await db.from('customers').delete()
  await db.from('services').delete()
  await db.from('staff').delete()
  await db.from('business_hours').delete()
  await db.from('branches').delete()
  await db.from('businesses').delete()
}

export async function completeSetup(client: ApiClient) {
  return client.post('/api/setup').withCsrfToken().json(ownerPayload)
}

export async function loginAsOwner(client: ApiClient) {
  return client.post('/api/login').withCsrfToken().json({
    email: ownerPayload.ownerEmail,
    password: ownerPayload.ownerPassword,
  })
}

export function sessionFrom(response: { cookie: (name: string) => { value: string } | undefined }) {
  const value = response.cookie('quikly-session')?.value
  if (!value) return undefined
  return decodeURIComponent(value)
}

function chain(request: any, mutate: boolean) {
  const wrapper: any = {
    json(body: unknown) {
      request.json(body)
      return wrapper
    },
    redirects(count: number) {
      request.redirects(count)
      return wrapper
    },
    then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
      return Staff.query()
        .where('email', ownerPayload.ownerEmail)
        .firstOrFail()
        .then((owner) => {
          const authenticated = request.withGuard('staff').loginAs(owner)
          return mutate ? authenticated.withCsrfToken() : authenticated
        })
        .then(resolve, reject)
    },
  }
  return wrapper
}

export function asStaff(request: any, _session?: string) {
  return chain(request, false)
}

export function asStaffMutation(request: any, _session?: string) {
  return chain(request, true)
}

export const staffPayload = {
  fullName: 'Team Member',
  email: 'team@example.com',
  password: 'password1',
  role: 'team' as const,
  isActive: true,
  jobTitle: 'Hair Stylist',
  bio: '',
  phone: '021000000',
  phoneCode: '+64',
  color: '111827',
}
