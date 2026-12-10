import type { HttpContext } from '@adonisjs/core/http'
import SetupService from '#services/setup_service'

export default class PagesController {
  async home(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    if (await ctx.auth.use('staff').check()) return ctx.response.redirect('/staff')
    return ctx.response.redirect('/login')
  }

  async setup(ctx: HttpContext) {
    if (!(await SetupService.needsSetup())) return ctx.response.redirect('/login')
    return (ctx.inertia.render as Function)('setup/wizard', {})
  }

  async login(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    return (ctx.inertia.render as Function)('auth/login', {})
  }

  async staff(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    const page = ctx.params.page || 'home'
    const allowed = [
      'home',
      'calendar',
      'customers',
      'categories',
      'services',
      'products',
      'inventory',
      'staff',
      'invoices',
      'payments',
      'taxes',
      'settings',
    ]
    if (!allowed.includes(page)) {
      return (ctx.inertia.render as Function)('errors/not_found', {})
    }
    return (ctx.inertia.render as Function)(`staff/${page}`, {})
  }
}
