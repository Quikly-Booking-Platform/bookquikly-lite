import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import { asStaff, asStaffMutation, completeSetup, resetDatabase, sessionFrom } from '../helpers.js'

test.group('Customers', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('lists, searches, creates, updates, and archives customers', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!

    const created = await asStaffMutation(client.post('/staff/api/customers'), session).json({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '021111111',
      notes: 'Regular',
    })
    created.assertStatus(200)
    const id = created.body().data.id
    assert.isString(id)

    const listed = await asStaff(client.get('/staff/api/customers'), session)
    listed.assertStatus(200)
    assert.isTrue(listed.body().data.some((row: { id: string }) => row.id === id))

    const searched = await asStaff(client.get('/staff/api/customers').qs({ q: 'ada' }), session)
    searched.assertStatus(200)
    assert.equal(searched.body().data.length, 1)
    assert.equal(searched.body().data[0].fullName, 'Ada Lovelace')

    const updated = await asStaffMutation(client.put(`/staff/api/customers/${id}`), session).json({
      fullName: 'Ada Byron',
      email: 'ada@example.com',
      phone: '021111111',
      notes: 'Updated',
    })
    updated.assertStatus(200)
    assert.equal(updated.body().data.fullName, 'Ada Byron')

    const archived = await asStaffMutation(
      client.post(`/staff/api/customers/${id}/archive`),
      session
    ).json({})
    archived.assertStatus(200)

    const afterArchive = await asStaff(client.get('/staff/api/customers'), session)
    assert.isFalse(afterArchive.body().data.some((row: { id: string }) => row.id === id))
  })

  test('rejects an invalid customer payload', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(client.post('/staff/api/customers'), session).json({
      fullName: '',
    })
    response.assertStatus(422)
  })

  test('returns 404 for an unknown customer', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(
      client.put(`/staff/api/customers/${randomUUID()}`),
      session
    ).json({ fullName: 'Missing Customer' })
    response.assertStatus(404)
  })
})
