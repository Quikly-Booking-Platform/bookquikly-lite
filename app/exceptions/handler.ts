import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction

  async handle(error: unknown, ctx: HttpContext) {
    const err = error as { status?: number; code?: string; messages?: unknown; message?: string }
    if (
      ctx.request.url().includes('/api/') ||
      ctx.request.header('accept')?.includes('application/json')
    ) {
      if (err.code === 'E_VALIDATION_ERROR') {
        return ctx.response
          .status(422)
          .json({ error: 'Please check the form and try again.', messages: err.messages })
      }
      const status = err.status || 500
      const message =
        status >= 500 ? 'Something went wrong. Please try again.' : err.message || 'Request failed.'
      return ctx.response.status(status).json({ error: message })
    }
    return super.handle(error, ctx)
  }
}
