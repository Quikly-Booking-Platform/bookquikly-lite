import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class GuestMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    if (await ctx.auth.use('staff').check()) {
      return ctx.response.redirect('/staff/calendar')
    }
    return next()
  }
}
