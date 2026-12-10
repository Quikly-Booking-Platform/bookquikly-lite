import type { HttpContext } from '@adonisjs/core/http'

export default class SessionDeleteController {
  async handle(ctx: HttpContext) {
    await ctx.auth.use('staff').logout()
    return ctx.response.json({ data: { ok: true } })
  }
}
