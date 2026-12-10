import { test } from '@japa/runner'
import Staff from '#models/staff'
import {
  asStaff,
  asStaffMutation,
  completeSetup,
  loginAsOwner,
  ownerPayload,
  resetDatabase,
  sessionFrom,
  staffPayload,
} from '../helpers.js'

test.group('Authentication', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('POST /api/login is rejected before setup', async ({ client }) => {
    const response = await client.post('/api/login').withCsrfToken().json({
      email: ownerPayload.ownerEmail,
      password: ownerPayload.ownerPassword,
    })
    response.assertStatus(422)
  })

  test('POST /api/login signs in the owner', async ({ client, assert }) => {
    await completeSetup(client)
    const response = await loginAsOwner(client)
    response.assertStatus(200)
    assert.isString(response.body().data.id)
    assert.exists(sessionFrom(response))
  })

  test('POST /api/login rejects a wrong password', async ({ client }) => {
    await completeSetup(client)
    const response = await client.post('/api/login').withCsrfToken().json({
      email: ownerPayload.ownerEmail,
      password: 'wrong-password',
    })
    response.assertStatus(422)
  })

  test('POST /api/login rejects inactive staff', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    await asStaffMutation(client.post('/staff/api/staff'), session).json(staffPayload)

    const member = await Staff.findByOrFail('email', staffPayload.email)
    member.isActive = false
    await member.save()

    const response = await client.post('/api/login').withCsrfToken().json({
      email: staffPayload.email,
      password: staffPayload.password,
    })
    response.assertStatus(422)
  })

  test('staff pages redirect guests to login', async ({ client }) => {
    await completeSetup(client)
    const response = await client.get('/staff/calendar').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })

  test('staff APIs reject guests', async ({ client }) => {
    await completeSetup(client)
    const response = await client.get('/staff/api/customers').redirects(0)
    response.assertStatus(401)
  })

  test('POST /api/logout ends the session', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const logout = await asStaffMutation(client.post('/api/logout'), session).json({})
    logout.assertStatus(200)

    const response = await client.get('/staff/api/customers').redirects(0)
    response.assertStatus(401)
  })

  test('GET /login redirects a signed-in user to the calendar', async ({ client }) => {
    await completeSetup(client)
    const login = await loginAsOwner(client)
    const session = sessionFrom(login)!
    const response = await asStaff(client.get('/login'), session).redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/staff/calendar')
  })

  test('GET / redirects a signed-in user to the calendar', async ({ client }) => {
    await completeSetup(client)
    const login = await loginAsOwner(client)
    const session = sessionFrom(login)!
    const response = await asStaff(client.get('/'), session).redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/staff/calendar')
  })

  test('GET / redirects a guest to login after setup', async ({ client }) => {
    await completeSetup(client)
    const response = await client.get('/').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })
})
