import { test } from '@japa/runner'
import { asStaff, completeSetup, resetDatabase, sessionFrom } from '../helpers.js'

test.group('Staff pages', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('authenticated staff pages render', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!

    const customers = await asStaff(client.get('/staff/api/customers'), session)
    const services = await asStaff(client.get('/staff/api/services'), session)
    const staff = await asStaff(client.get('/staff/api/staff'), session)
    const customerId = customers.body().data[0].id
    const serviceId = services.body().data[0].id
    const staffId = staff.body().data[0].id

    const paths = [
      '/staff',
      '/staff/calendar',
      '/staff/customers',
      '/staff/services',
      '/staff/staff',
      '/staff/settings',
      '/staff/customers/new',
      `/staff/customers/${customerId}`,
      '/staff/services/new',
      `/staff/services/${serviceId}`,
      '/staff/staff/new',
      `/staff/staff/${staffId}`,
    ]

    for (const path of paths) {
      const response = await asStaff(client.get(path), session).redirects(0)
      if (path === '/staff') {
        response.assertStatus(302)
        response.assertHeader('location', '/staff/calendar')
        continue
      }
      assert.equal(response.status(), 200, path)
    }
  })

  test('unknown staff page renders not found', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaff(client.get('/staff/unknown-page'), session)
    response.assertStatus(200)
  })
})
