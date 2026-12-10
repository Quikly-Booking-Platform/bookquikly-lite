import { test } from '@japa/runner'
import { asStaff, asStaffMutation, completeSetup, resetDatabase, sessionFrom } from '../helpers.js'

test.group('Settings and messages', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('shows and updates business details', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!

    const shown = await asStaff(client.get('/staff/api/business'), session)
    shown.assertStatus(200)
    assert.equal(shown.body().data.business.name, 'Test Salon')
    assert.equal(shown.body().data.hours.length, 7)

    const updated = await asStaffMutation(client.put('/staff/api/business'), session).json({
      name: 'Updated Salon',
      timezone: 'Pacific/Auckland',
      countryIso2: 'nz',
      currency: 'NZD',
    })
    updated.assertStatus(200)
    assert.equal(updated.body().data.name, 'Updated Salon')
  })

  test('updates business hours', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const hours = Array.from({ length: 7 }, (_, weekday) => ({
      weekday,
      opensAt: '08:00',
      closesAt: '16:00',
      isClosed: weekday === 0,
    }))

    const response = await asStaffMutation(client.put('/staff/api/hours'), session).json({ hours })
    response.assertStatus(200)

    const shown = await asStaff(client.get('/staff/api/business'), session)
    const monday = shown.body().data.hours.find((row: { weekday: number }) => Number(row.weekday) === 1)
    assert.equal(monday.opensAt, '08:00')
  })

  test('updates calendar settings', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(client.put('/staff/api/calendar-settings'), session).json({
      slotMinutes: 15,
      weekStartsOn: 1,
      defaultView: 'week',
      bookingGapMinutes: 5,
    })
    response.assertStatus(200)
    assert.equal(response.body().data.defaultView, 'week')
    assert.equal(response.body().data.bookingGapMinutes, 5)
  })

  test('shows integrations', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaff(client.get('/staff/api/integrations'), session)
    response.assertStatus(200)
    assert.isFalse(response.body().data.emailEnabled)
    assert.isFalse(response.body().data.smsEnabled)
  })

  test('rejects enabling email without SMTP credentials', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(client.put('/staff/api/integrations'), session).json({
      emailEnabled: true,
      smsEnabled: false,
    })
    response.assertStatus(422)
  })

  test('rejects enabling SMS without Twilio credentials', async ({ client }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(client.put('/staff/api/integrations'), session).json({
      emailEnabled: false,
      smsEnabled: true,
    })
    response.assertStatus(422)
  })

  test('enables email after SMTP details are saved', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!
    const response = await asStaffMutation(client.put('/staff/api/integrations'), session).json({
      emailEnabled: true,
      smsEnabled: false,
      smtpHost: 'smtp.example.com',
      smtpPort: '587',
      smtpFrom: 'bookings@example.com',
    })
    response.assertStatus(200)
    assert.isTrue(response.body().data.emailEnabled)
    assert.equal(response.body().data.smtpHost, 'smtp.example.com')
  })

  test('skips email and SMS while those channels are disabled', async ({ client, assert }) => {
    const setup = await completeSetup(client)
    const session = sessionFrom(setup)!

    const email = await asStaffMutation(client.post('/staff/api/messages'), session).json({
      channel: 'email',
      recipient: 'guest@example.com',
      subject: 'Hello',
      body: 'See you soon.',
    })
    email.assertStatus(200)
    assert.isTrue(email.body().data.skipped)

    const sms = await asStaffMutation(client.post('/staff/api/messages'), session).json({
      channel: 'sms',
      recipient: '021000000',
      body: 'See you soon.',
    })
    sms.assertStatus(200)
    assert.isTrue(sms.body().data.skipped)
  })
})
