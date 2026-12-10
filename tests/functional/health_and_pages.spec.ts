import { test } from '@japa/runner'
import { resetDatabase } from '../helpers.js'

test.group('Health and public pages', (group) => {
  group.each.setup(async () => {
    await resetDatabase()
  })

  test('GET /health returns ok', async ({ client, assert }) => {
    const response = await client.get('/health')
    response.assertStatus(200)
    assert.deepEqual(response.body(), { data: { ok: true } })
  })

  test('home redirects to setup before the owner exists', async ({ client }) => {
    const response = await client.get('/').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/setup')
  })

  test('login redirects to setup before the owner exists', async ({ client }) => {
    const response = await client.get('/login').redirects(0)
    response.assertStatus(302)
    response.assertHeader('location', '/setup')
  })

  test('setup page renders before the owner exists', async ({ client }) => {
    const response = await client.get('/setup')
    response.assertStatus(200)
  })
})
