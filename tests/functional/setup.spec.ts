import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { completeSetup, ownerPayload, resetDatabase } from '../helpers.js'

test.group('Setup', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('GET /api/setup reports that setup is required', async ({ client, assert }) => {
    const response = await client.get('/api/setup')
    response.assertStatus(200)
    assert.isTrue(response.body().data.needsSetup)
    assert.isString(response.body().data.dataDir)
  })

  test('POST /api/setup creates the business defaults', async ({ client, assert }) => {
    const response = await completeSetup(client)
    response.assertStatus(200)
    assert.isString(response.body().data.id)

    const businesses = await db.from('businesses')
    const staff = await db.from('staff')
    const branches = await db.from('branches')
    const hours = await db.from('business_hours')
    const customers = await db.from('customers')
    const services = await db.from('services')

    assert.equal(businesses.length, 1)
    assert.equal(businesses[0].name, ownerPayload.businessName)
    assert.equal(staff.length, 1)
    assert.equal(staff[0].email, ownerPayload.ownerEmail)
    assert.equal(staff[0].role, 'owner')
    assert.equal(branches.length, 1)
    assert.equal(hours.length, 7)
    assert.equal(customers[0].full_name, 'Walk-in')
    assert.equal(services[0].name, 'Service')
  })

  test('POST /api/setup rejects an invalid payload', async ({ client }) => {
    const response = await client.post('/api/setup').withCsrfToken().json({
      businessName: '',
      timezone: 'Pacific/Auckland',
      countryIso2: 'nz',
      currency: 'NZD',
      ownerName: 'Owner One',
      ownerEmail: 'not-an-email',
      ownerPassword: 'short',
    })
    response.assertStatus(422)
  })

  test('POST /api/setup rejects a second completion', async ({ client }) => {
    const first = await completeSetup(client)
    first.assertStatus(200)
    const second = await completeSetup(client)
    second.assertStatus(422)
  })

  test('GET /setup redirects to login after setup is complete', async ({ client }) => {
    await completeSetup(client)
    const response = await client.get('/setup').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })

  test('GET /api/setup reports that setup is complete', async ({ client, assert }) => {
    await completeSetup(client)
    const response = await client.get('/api/setup')
    response.assertStatus(200)
    assert.isFalse(response.body().data.needsSetup)
  })
})
