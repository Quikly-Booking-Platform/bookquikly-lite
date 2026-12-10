import type { HttpContext } from '@adonisjs/core/http'
import path from 'node:path'

export default class UploadsShowController {
  async handle({ params, response }: HttpContext) {
    const name = path.basename(params.name || '')
    if (!name) return response.status(404).json({ error: 'File not found' })
    return response.download(path.join(process.env.QUIKLY_DATA_DIR || '', 'uploads', name))
  }
}
