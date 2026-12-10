import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import { asStaff, asStaffMutation, completeSetup, resetDatabase, sessionFrom } from '../helpers.js'

test.group('Services', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('lists, creates, updates, and archives services', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!

    const created = await asStaffMutation(client.post('/staff/api/services'), session).json({
      name: 'Cut',
      durationMinutes: 45,
      price: 50,
      taxRate: 0,
      isActive: true,
    })
    created.assertStatus(200)
    const id = created.body().data.id
    assert.isString(id)

    const listed = await asStaff(client.get('/staff/api/services'), session)
    listed.assertStatus(200)
    assert.isTrue(listed.body().data.some((row: { id: string }) => row.id === id))

    const updated = await asStaffMutation(client.put(`/staff/api/services/${id}`), session).json({
      name: 'Cut and finish',
      durationMinutes: 60,
      price: 70,
      taxRate: 0,
      isActive: true,
    })
    updated.assertStatus(200)
    assert.equal(updated.body().data.name, 'Cut and finish')

    const archived = await asStaffMutation(
      client.post(`/staff/api/services/${id}/archive`),
      session
    ).json({})
    archived.assertStatus(200)

    const afterArchive = await asStaff(client.get('/staff/api/services'), session)
    assert.isFalse(afterArchive.body().data.some((row: { id: string }) => row.id === id))
  })

  test('rejects an invalid service payload', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(client.post('/staff/api/services'), session).json({
      name: '',
      durationMinutes: 0,
      price: -1,
    })
    response.assertStatus(422)
  })

  test('returns 404 for an unknown service', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(
      client.put(`/staff/api/services/${randomUUID()}`),
      session
    ).json({ name: 'Missing', durationMinutes: 30, price: 10 })
    response.assertStatus(404)
  })
})
