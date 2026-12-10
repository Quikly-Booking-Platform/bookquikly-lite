import { test } from '@japa/runner'
import { randomUUID } from 'node:crypto'
import { asStaff, asStaffMutation, completeSetup, resetDatabase, sessionFrom } from '../helpers.js'

async function fixtures(client: any, session: string) {
  const customers = await asStaff(client.get('/staff/api/customers'), session)
  const services = await asStaff(client.get('/staff/api/services'), session)
  const staff = await asStaff(client.get('/staff/api/staff'), session)
  return {
    customerId: customers.body().data[0].id as string,
    serviceId: services.body().data[0].id as string,
    staffId: staff.body().data[0].id as string,
  }
}

test.group('Appointments', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('creates, lists, updates, and deletes a booking', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)

    const created = await asStaffMutation(client.post('/staff/api/appointments'), session).json({
      staffId: ids.staffId,
      customerId: ids.customerId,
      serviceId: ids.serviceId,
      startsAt: '2026-12-14T10:00:00.000Z',
      durationMinutes: 30,
      notifyCustomer: false,
    })
    created.assertStatus(200)
    const id = created.body().data.id
    assert.isString(id)

    const listed = await asStaff(
      client.get('/staff/api/appointments').qs({
        from: '2026-12-14T00:00:00.000Z',
        to: '2026-12-15T00:00:00.000Z',
      }),
      session
    )
    listed.assertStatus(200)
    assert.isTrue(listed.body().data.some((row: { id: string }) => row.id === id))

    const updated = await asStaffMutation(client.put(`/staff/api/appointments/${id}`), session).json({
      staffId: ids.staffId,
      customerId: ids.customerId,
      serviceId: ids.serviceId,
      startsAt: '2026-12-14T11:00:00.000Z',
      durationMinutes: 30,
      status: 'arrived',
      notifyCustomer: false,
    })
    updated.assertStatus(200)
    assert.equal(updated.body().data.status, 'arrived')

    const deleted = await asStaffMutation(client.delete(`/staff/api/appointments/${id}`), session)
    deleted.assertStatus(200)

    const afterDelete = await asStaff(client.get('/staff/api/appointments'), session)
    assert.isFalse(afterDelete.body().data.some((row: { id: string }) => row.id === id))
  })

  test('rejects a booking without a customer or service', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)
    const response = await asStaffMutation(client.post('/staff/api/appointments'), session).json({
      staffId: ids.staffId,
      startsAt: '2026-12-14T10:00:00.000Z',
      notifyCustomer: false,
    })
    response.assertStatus(422)
  })

  test('rejects an overlapping booking for the same staff member', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)
    const payload = {
      staffId: ids.staffId,
      customerId: ids.customerId,
      serviceId: ids.serviceId,
      startsAt: '2026-12-14T10:00:00.000Z',
      durationMinutes: 30,
      notifyCustomer: false,
    }
    const first = await asStaffMutation(client.post('/staff/api/appointments'), session).json(payload)
    first.assertStatus(200)

    const overlap = await asStaffMutation(client.post('/staff/api/appointments'), session).json({
      ...payload,
      startsAt: '2026-12-14T10:15:00.000Z',
    })
    overlap.assertStatus(422)
  })

  test('creates and updates a task', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)

    const created = await asStaffMutation(client.post('/staff/api/appointments'), session).json({
      kind: 'task',
      staffId: ids.staffId,
      title: 'Prepare room',
      startsAt: '2026-12-14T09:00:00.000Z',
      endsAt: '2026-12-14T09:30:00.000Z',
    })
    created.assertStatus(200)
    assert.equal(created.body().data.kind, 'task')

    const updated = await asStaffMutation(
      client.put(`/staff/api/appointments/${created.body().data.id}`),
      session
    ).json({
      kind: 'task',
      staffId: ids.staffId,
      title: 'Prepare room and tools',
      startsAt: '2026-12-14T09:00:00.000Z',
      endsAt: '2026-12-14T09:45:00.000Z',
    })
    updated.assertStatus(200)
    assert.equal(updated.body().data.title, 'Prepare room and tools')
  })

  test('rejects a task without a title', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)
    const response = await asStaffMutation(client.post('/staff/api/appointments'), session).json({
      kind: 'task',
      staffId: ids.staffId,
      startsAt: '2026-12-14T09:00:00.000Z',
      endsAt: '2026-12-14T09:30:00.000Z',
    })
    response.assertStatus(422)
  })

  test('creates a multi-day block and deletes the series', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)

    const created = await asStaffMutation(client.post('/staff/api/appointments'), session).json({
      kind: 'block',
      staffId: ids.staffId,
        startsAt: '2026-12-16T00:00:00.000Z',
        endsAt: '2026-12-16T01:00:00.000Z',
        endDate: '2026-12-17',
      blockType: 'lunch',
    })
    created.assertStatus(200)
    const id = created.body().data.id
    const groupId = created.body().data.blockGroupId

    const listed = await asStaff(
      client.get('/staff/api/appointments').qs({
        from: '2026-12-15T00:00:00.000Z',
        to: '2026-12-18T00:00:00.000Z',
      }),
      session
    )
    const series = listed
      .body()
      .data.filter((row: { blockGroupId: string }) => row.blockGroupId === groupId)
    assert.equal(series.length, 2)

    const deleted = await asStaffMutation(client.delete(`/staff/api/appointments/${id}`), session)
    deleted.assertStatus(200)

    const afterDelete = await asStaff(
      client.get('/staff/api/appointments').qs({
        from: '2026-12-15T00:00:00.000Z',
        to: '2026-12-18T00:00:00.000Z',
      }),
      session
    )
    assert.isFalse(
      afterDelete.body().data.some((row: { blockGroupId: string }) => row.blockGroupId === groupId)
    )
  })

  test('returns 404 for an unknown appointment', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const ids = await fixtures(client, session)
    const response = await asStaffMutation(
      client.put(`/staff/api/appointments/${randomUUID()}`),
      session
    ).json({
      staffId: ids.staffId,
      customerId: ids.customerId,
      serviceId: ids.serviceId,
      startsAt: '2026-12-14T10:00:00.000Z',
    })
    response.assertStatus(404)
  })
})
