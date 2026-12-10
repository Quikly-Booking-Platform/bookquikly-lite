import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'
import CatalogRepository from '#repositories/catalog_repository'
import BusinessRepository from '#repositories/business_repository'

export default class CatalogService {
  static listCategories(businessId: string) {
    return CatalogRepository.categories(businessId)
  }

  static async createCategory(businessId: string, payload: { name: string; isActive?: boolean }) {
    return CatalogRepository.createCategory({
      businessId,
      name: payload.name,
      isActive: payload.isActive ?? true,
    })
  }

  static async updateCategory(id: string, businessId: string, payload: { name: string; isActive?: boolean }) {
    const category = await CatalogRepository.findCategory(id, businessId)
    if (!category) throw new Exception('Category not found', { status: 404 })
    category.merge({ name: payload.name, isActive: payload.isActive ?? category.isActive })
    await category.save()
    return category
  }

  static async archiveCategory(id: string, businessId: string) {
    const category = await CatalogRepository.findCategory(id, businessId)
    if (!category) throw new Exception('Category not found', { status: 404 })
    category.archivedAt = DateTime.now().toISO()
    category.isActive = false
    await category.save()
    return category
  }

  static listServices(businessId: string) {
    return CatalogRepository.services(businessId)
  }

  static async createService(
    businessId: string,
    payload: {
      name: string
      categoryId?: string | null
      durationMinutes: number
      price: number
      taxRate?: number
      isActive?: boolean
    }
  ) {
    if (payload.categoryId) {
      const category = await CatalogRepository.findCategory(payload.categoryId, businessId)
      if (!category) throw new Exception('Category not found', { status: 404 })
    }
    const taxes = await BusinessRepository.taxes(businessId)
    const defaultTax = taxes.find((tax) => tax.isDefault)
    return CatalogRepository.createService({
      businessId,
      name: payload.name,
      categoryId: payload.categoryId || null,
      durationMinutes: payload.durationMinutes,
      price: payload.price,
      taxRate: payload.taxRate ?? Number(defaultTax?.rate || 0),
      isActive: payload.isActive ?? true,
    })
  }

  static async updateService(
    id: string,
    businessId: string,
    payload: {
      name: string
      categoryId?: string | null
      durationMinutes: number
      price: number
      taxRate?: number
      isActive?: boolean
    }
  ) {
    const service = await CatalogRepository.findService(id, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    if (payload.categoryId) {
      const category = await CatalogRepository.findCategory(payload.categoryId, businessId)
      if (!category) throw new Exception('Category not found', { status: 404 })
    }
    service.merge({
      name: payload.name,
      categoryId: payload.categoryId || null,
      durationMinutes: payload.durationMinutes,
      price: payload.price,
      taxRate: payload.taxRate ?? service.taxRate,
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

  static listProducts(businessId: string) {
    return CatalogRepository.products(businessId)
  }

  static async createProduct(
    businessId: string,
    payload: {
      name: string
      sku?: string | null
      price: number
      taxRate?: number
      stockQuantity?: number
      imagePath?: string | null
      isActive?: boolean
    }
  ) {
    return CatalogRepository.createProduct({
      businessId,
      name: payload.name,
      sku: payload.sku || null,
      price: payload.price,
      taxRate: payload.taxRate ?? 0,
      stockQuantity: payload.stockQuantity ?? 0,
      imagePath: payload.imagePath || null,
      isActive: payload.isActive ?? true,
    })
  }

  static async updateProduct(
    id: string,
    businessId: string,
    payload: {
      name: string
      sku?: string | null
      price: number
      taxRate?: number
      stockQuantity?: number
      imagePath?: string | null
      isActive?: boolean
    }
  ) {
    const product = await CatalogRepository.findProduct(id, businessId)
    if (!product) throw new Exception('Product not found', { status: 404 })
    product.merge({
      name: payload.name,
      sku: payload.sku || null,
      price: payload.price,
      taxRate: payload.taxRate ?? product.taxRate,
      imagePath: payload.imagePath === undefined ? product.imagePath : payload.imagePath,
      isActive: payload.isActive ?? product.isActive,
    })
    await product.save()
    return product
  }

  static async archiveProduct(id: string, businessId: string) {
    const product = await CatalogRepository.findProduct(id, businessId)
    if (!product) throw new Exception('Product not found', { status: 404 })
    product.archivedAt = DateTime.now().toISO()
    product.isActive = false
    await product.save()
    return product
  }

  static async adjustStock(businessId: string, productId: string, quantityDelta: number, reason: string) {
    const product = await CatalogRepository.findProduct(productId, businessId)
    if (!product) throw new Exception('Product not found', { status: 404 })
    product.stockQuantity = Number(product.stockQuantity) + quantityDelta
    await product.save()
    await CatalogRepository.createMovement({
      businessId,
      productId,
      quantityDelta,
      reason,
    })
    return product
  }

  static movements(businessId: string) {
    return CatalogRepository.movements(businessId)
  }
}
