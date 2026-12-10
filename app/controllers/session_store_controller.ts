import type { HttpContext } from '@adonisjs/core/http'
import { loginValidator } from '#validators/auth_validator'
import AuthService from '#services/auth_service'
import SetupService from '#services/setup_service'

export default class SessionStoreController {
  async handle(ctx: HttpContext) {
    if (await SetupService.needsSetup()) {
      return ctx.response.status(422).json({ error: 'Finish setup before signing in.' })
    }
    const payload = await ctx.request.validateUsing(loginValidator)
    const staff = await AuthService.verify(payload.email, payload.password)
    await ctx.auth.use('staff').login(staff)
    return ctx.response.json({ data: { id: staff.id } })
  }
}
