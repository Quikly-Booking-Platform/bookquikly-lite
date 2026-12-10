import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import {
  asStaff,
  asStaffMutation,
  completeSetup,
  resetDatabase,
  sessionFrom,
  staffPayload,
} from '../helpers.js'

test.group('Staff records', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('lists, creates, and updates staff', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!

    const created = await asStaffMutation(client.post('/staff/api/staff'), session).json(staffPayload)
    created.assertStatus(200)
    const id = created.body().data.id
    assert.isString(id)

    const listed = await asStaff(client.get('/staff/api/staff'), session)
    listed.assertStatus(200)
    assert.isTrue(listed.body().data.some((row: { id: string }) => row.id === id))

    const updated = await asStaffMutation(client.put(`/staff/api/staff/${id}`), session).json({
      ...staffPayload,
      fullName: 'Team Lead',
      password: undefined,
    })
    updated.assertStatus(200)

    const afterUpdate = await asStaff(client.get('/staff/api/staff'), session)
    const row = afterUpdate.body().data.find((item: { id: string }) => item.id === id)
    assert.equal(row.fullName, 'Team Lead')
  })

  test('rejects a duplicate staff email', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    await asStaffMutation(client.post('/staff/api/staff'), session).json(staffPayload)

    const response = await asStaffMutation(client.post('/staff/api/staff'), session).json({
      ...staffPayload,
      fullName: 'Another Member',
    })
    response.assertStatus(422)
  })

  test('requires a password when creating staff', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const { password, ...withoutPassword } = staffPayload
    const response = await asStaffMutation(client.post('/staff/api/staff'), session).json(
      withoutPassword
    )
    response.assertStatus(422)
  })

  test('returns 404 for unknown staff', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(
      client.put(`/staff/api/staff/${randomUUID()}`),
      session
    ).json(staffPayload)
    response.assertStatus(404)
  })
})
