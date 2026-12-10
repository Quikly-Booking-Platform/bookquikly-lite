import type { HttpContext } from '@adonisjs/core/http'
import SetupService from '#services/setup_service'

export default class PagesController {
  async home(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    if (await ctx.auth.use('staff').check()) return ctx.response.redirect('/staff/calendar')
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
    const page = ctx.params.page || 'calendar'
    if (!ctx.params.page || page === 'home') return ctx.response.redirect('/staff/calendar')
    const allowed = ['calendar', 'customers', 'services', 'staff', 'settings']
    if (!allowed.includes(page)) {
      return (ctx.inertia.render as Function)('errors/not_found', {})
    }
    return (ctx.inertia.render as Function)(`staff/${page}`, {})
  }

  async newCustomer(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    return (ctx.inertia.render as Function)('staff/customer_form', { customerId: null })
  }

  async editCustomer(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    return (ctx.inertia.render as Function)('staff/customer_form', { customerId: ctx.params.id })
  }

  async newService(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    return (ctx.inertia.render as Function)('staff/service_form', { serviceId: null })
  }

  async editService(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    return (ctx.inertia.render as Function)('staff/service_form', { serviceId: ctx.params.id })
  }

  async newStaff(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    return (ctx.inertia.render as Function)('staff/staff_form', { staffId: null })
  }

  async editStaff(ctx: HttpContext) {
    if (await SetupService.needsSetup()) return ctx.response.redirect('/setup')
    const businessId = ctx.auth.use('staff').user?.businessId
    if (businessId) await SetupService.ensureInitialSetup(businessId)
    return (ctx.inertia.render as Function)('staff/staff_form', { staffId: ctx.params.id })
  }
}
