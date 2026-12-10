import type { HttpContext } from '@adonisjs/core/http'

export default class HealthController {
  async handle({ response }: HttpContext) {
    return response.json({ data: { ok: true } })
  }
}
