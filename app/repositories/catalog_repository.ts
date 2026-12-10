import Category from '#models/category'
import Service from '#models/service'
import Product from '#models/product'
import StockMovement from '#models/stock_movement'

export default class CatalogRepository {
  static categories(businessId: string, includeArchived = false) {
    const query = Category.query().where('business_id', businessId).orderBy('name', 'asc')
    if (!includeArchived) query.whereNull('archived_at')
    return query
  }

  static findCategory(id: string, businessId: string) {
    return Category.query().where('id', id).where('business_id', businessId).first()
  }

  static createCategory(payload: Partial<Category>) {
    return Category.create(payload)
  }

  static countCategories(businessId: string) {
    return Category.query().where('business_id', businessId).count('* as total')
  }

  static services(businessId: string, includeArchived = false) {
    const query = Service.query().where('business_id', businessId).orderBy('name', 'asc')
    if (!includeArchived) query.whereNull('archived_at')
    return query
  }

  static findService(id: string, businessId: string) {
    return Service.query().where('id', id).where('business_id', businessId).first()
  }

  static createService(payload: Partial<Service>) {
    return Service.create(payload)
  }

  static products(businessId: string, includeArchived = false) {
    const query = Product.query().where('business_id', businessId).orderBy('name', 'asc')
    if (!includeArchived) query.whereNull('archived_at')
    return query
  }

  static findProduct(id: string, businessId: string) {
    return Product.query().where('id', id).where('business_id', businessId).first()
  }

  static createProduct(payload: Partial<Product>) {
    return Product.create(payload)
  }

  static createMovement(payload: Partial<StockMovement>) {
    return StockMovement.create(payload)
  }

  static movements(businessId: string, productId?: string) {
    const query = StockMovement.query().where('business_id', businessId).orderBy('created_at', 'desc')
    if (productId) query.where('product_id', productId)
    return query.limit(100)
  }

  static searchCategories(businessId: string, term: string) {
    return Category.query()
      .where('business_id', businessId)
      .whereNull('archived_at')
      .whereRaw('LOWER(name) LIKE ?', [`%${term.toLowerCase()}%`])
  }
}
