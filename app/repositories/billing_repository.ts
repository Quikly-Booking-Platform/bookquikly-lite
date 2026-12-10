import Invoice from '#models/invoice'
import InvoiceLine from '#models/invoice_line'
import Payment from '#models/payment'

export default class BillingRepository {
  static invoices(businessId: string) {
    return Invoice.query().where('business_id', businessId).orderBy('created_at', 'desc')
  }

  static findInvoice(id: string, businessId: string) {
    return Invoice.query().where('id', id).where('business_id', businessId).first()
  }

  static createInvoice(payload: Partial<Invoice>) {
    return Invoice.create(payload)
  }

  static createLine(payload: Partial<InvoiceLine>) {
    return InvoiceLine.create(payload)
  }

  static lines(invoiceId: string) {
    return InvoiceLine.query().where('invoice_id', invoiceId)
  }

  static countInvoices(businessId: string) {
    return Invoice.query().where('business_id', businessId).count('* as total')
  }

  static payments(businessId: string) {
    return Payment.query().where('business_id', businessId).orderBy('created_at', 'desc')
  }

  static createPayment(payload: Partial<Payment>) {
    return Payment.create(payload)
  }

  static findPaymentByIntent(businessId: string, intentId: string) {
    return Payment.query().where('business_id', businessId).where('stripe_payment_intent_id', intentId).first()
  }
}
