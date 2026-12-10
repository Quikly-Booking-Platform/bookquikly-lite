import type { HttpContext } from '@adonisjs/core/http'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs/promises'

export default class UploadsStoreController {
  async handle({ request, response }: HttpContext) {
    const file = request.file('file', { size: '5mb', extnames: ['jpg', 'jpeg', 'png', 'webp'] })
    if (!file) {
      return response.status(422).json({ error: 'Choose an image to upload.' })
    }
    const name = `${randomUUID()}.${file.extname}`
    const dest = path.join(process.env.QUIKLY_DATA_DIR || '', 'uploads')
    await file.move(dest, { name })
    if (!file.isValid) {
      return response.status(422).json({ error: file.errors[0]?.message || 'Upload failed.' })
    }
    await fs.access(path.join(dest, name))
    return response.json({ data: { path: `/uploads/${name}` } })
  }
}
