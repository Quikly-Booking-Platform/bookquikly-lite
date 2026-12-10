import type { HttpContext } from '@adonisjs/core/http'
import { setupValidator } from '#validators/setup_validator'
import SetupService from '#services/setup_service'

export default class SetupStoreController {
  async handle(ctx: HttpContext) {
    const payload = await ctx.request.validateUsing(setupValidator)
    const result = await SetupService.complete(payload)
    await ctx.auth.use('staff').login(result.owner)
    return ctx.response.json({ data: { id: result.owner.id } })
  }
}
