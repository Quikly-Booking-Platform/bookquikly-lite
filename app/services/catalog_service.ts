import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'
import CatalogRepository from '#repositories/catalog_repository'

type ServicePayload = {
  name: string
  durationMinutes: number
  price: number
  taxRate?: number
  description?: string | null
  imagePath?: string | null
  isPublic?: boolean
  introPriceEnabled?: boolean
  introPrice?: number | null
  isActive?: boolean
}

export default class CatalogService {
  static listServices(businessId: string) {
    return CatalogRepository.services(businessId)
  }

  static async createService(businessId: string, payload: ServicePayload) {
    return CatalogRepository.createService({
      businessId,
      name: payload.name,
      categoryId: null,
      durationMinutes: payload.durationMinutes,
      price: payload.price,
      taxRate: payload.taxRate ?? 0,
      description: payload.description || null,
      imagePath: payload.imagePath || null,
      isPublic: payload.isPublic ?? true,
      introPriceEnabled: payload.introPriceEnabled ?? false,
      introPrice: payload.introPriceEnabled ? (payload.introPrice ?? 0) : null,
      isActive: payload.isActive ?? true,
    })
  }

  static async updateService(id: string, businessId: string, payload: ServicePayload) {
    const service = await CatalogRepository.findService(id, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    service.merge({
      name: payload.name,
      categoryId: null,
      durationMinutes: payload.durationMinutes,
      price: payload.price,
      taxRate: payload.taxRate ?? service.taxRate,
      description: payload.description ?? service.description,
      imagePath: payload.imagePath === undefined ? service.imagePath : payload.imagePath,
      isPublic: payload.isPublic ?? service.isPublic,
      introPriceEnabled: payload.introPriceEnabled ?? service.introPriceEnabled,
      introPrice:
        payload.introPriceEnabled === false ? null : (payload.introPrice ?? service.introPrice),
      isActive: payload.isActive ?? service.isActive,
    })
    await service.save()
    return service
  }

  static async archiveService(id: string, businessId: string) {
    const service = await CatalogRepository.findService(id, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    service.archivedAt = DateTime.now().toISO()
    service.isActive = false
    await service.save()
    return service
  }
}
