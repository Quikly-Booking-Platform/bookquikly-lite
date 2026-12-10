import { Exception } from '@adonisjs/core/exceptions'
import Stripe from 'stripe'
import BillingRepository from '#repositories/billing_repository'
import CustomerRepository from '#repositories/customer_repository'
import AppointmentRepository from '#repositories/appointment_repository'
import CatalogRepository from '#repositories/catalog_repository'
import BusinessRepository from '#repositories/business_repository'
import SettingsService from '#services/settings_service'
import { lineAmounts, roundMoney } from '#utils/money'

export default class BillingService {
  static listInvoices(businessId: string) {
    return BillingRepository.invoices(businessId)
  }

  static listPayments(businessId: string) {
    return BillingRepository.payments(businessId)
  }

  static async showInvoice(id: string, businessId: string) {
    const invoice = await BillingRepository.findInvoice(id, businessId)
    if (!invoice) throw new Exception('Invoice not found', { status: 404 })
    const lines = await BillingRepository.lines(invoice.id)
    return { invoice, lines }
  }

  static async createInvoice(
    businessId: string,
    payload: {
      customerId?: string | null
      appointmentId?: string | null
      lines: { description: string; quantity: number; unitPrice: number; taxRate?: number }[]
    }
  ) {
    if (payload.customerId) {
      const customer = await CustomerRepository.find(payload.customerId, businessId)
      if (!customer) throw new Exception('Customer not found', { status: 404 })
    }
    if (payload.appointmentId) {
      const appointment = await AppointmentRepository.find(payload.appointmentId, businessId)
      if (!appointment) throw new Exception('Appointment not found', { status: 404 })
    }

    let subtotal = 0
    let taxTotal = 0
    const computed = payload.lines.map((line) => {
      const amounts = lineAmounts(line.quantity, line.unitPrice, line.taxRate ?? 0)
      subtotal += amounts.subtotal
      taxTotal += amounts.tax
      return { ...line, taxRate: line.taxRate ?? 0, lineTotal: amounts.total }
    })

    const countRows = await BillingRepository.countInvoices(businessId)
    const next = Number(countRows[0].$extras.total || 0) + 1
    const invoice = await BillingRepository.createInvoice({
      businessId,
      customerId: payload.customerId || null,
      appointmentId: payload.appointmentId || null,
      number: `INV-${String(next).padStart(4, '0')}`,
      status: 'unpaid',
      subtotal: roundMoney(subtotal),
      taxTotal: roundMoney(taxTotal),
      total: roundMoney(subtotal + taxTotal),
    })

    for (const line of computed) {
      await BillingRepository.createLine({
        invoiceId: invoice.id,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
        lineTotal: line.lineTotal,
      })
    }

    return this.showInvoice(invoice.id, businessId)
  }

  static async invoiceFromAppointment(businessId: string, appointmentId: string) {
    const appointment = await AppointmentRepository.find(appointmentId, businessId)
    if (!appointment) throw new Exception('Appointment not found', { status: 404 })
    const service = await CatalogRepository.findService(appointment.serviceId, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    return this.createInvoice(businessId, {
      customerId: appointment.customerId,
      appointmentId: appointment.id,
      lines: [
        {
          description: service.name,
          quantity: 1,
          unitPrice: Number(service.price),
          taxRate: Number(service.taxRate),
        },
      ],
    })
  }

  static async recordPayment(
    businessId: string,
    payload: { invoiceId: string; method: 'cash' | 'bank_transfer' | 'stripe'; amount: number; stripePaymentIntentId?: string }
  ) {
    const invoice = await BillingRepository.findInvoice(payload.invoiceId, businessId)
    if (!invoice) throw new Exception('Invoice not found', { status: 404 })
    const business = await BusinessRepository.find(businessId)
    if (payload.method === 'stripe' && !business?.stripeEnabled) {
      throw new Exception('Card payments are disabled until Stripe is enabled.', { status: 422 })
    }
    const payment = await BillingRepository.createPayment({
      businessId,
      invoiceId: invoice.id,
      method: payload.method,
      amount: payload.amount,
      status: 'paid',
      stripePaymentIntentId: payload.stripePaymentIntentId || null,
    })
    if (Number(payload.amount) >= Number(invoice.total)) {
      invoice.status = 'paid'
      await invoice.save()
    }
    return payment
  }

  static async markPaid(id: string, businessId: string, method: 'cash' | 'bank_transfer' = 'cash') {
    const invoice = await BillingRepository.findInvoice(id, businessId)
    if (!invoice) throw new Exception('Invoice not found', { status: 404 })
    return this.recordPayment(businessId, {
      invoiceId: invoice.id,
      method,
      amount: Number(invoice.total),
    })
  }

  static async createStripeIntent(businessId: string, invoiceId: string) {
    const business = await BusinessRepository.find(businessId)
    if (!business?.stripeEnabled) {
      throw new Exception('Card payments are disabled until Stripe is enabled.', { status: 422 })
    }
    const invoice = await BillingRepository.findInvoice(invoiceId, businessId)
    if (!invoice) throw new Exception('Invoice not found', { status: 404 })
    const secrets = await SettingsService.getSecrets(businessId)
    if (!secrets.stripeSecretKey || !secrets.stripePublishableKey) {
      throw new Exception('Stripe keys are not saved.', { status: 422 })
    }
    const stripe = new Stripe(secrets.stripeSecretKey)
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(Number(invoice.total) * 100),
      currency: business.currency.toLowerCase(),
      metadata: { invoiceId: invoice.id, businessId },
      automatic_payment_methods: { enabled: true },
    })
    return {
      clientSecret: intent.client_secret,
      publishableKey: secrets.stripePublishableKey,
      paymentIntentId: intent.id,
    }
  }

  static listTaxes(businessId: string) {
    return BusinessRepository.taxes(businessId)
  }

  static async createTax(businessId: string, payload: { name: string; rate: number; isDefault?: boolean }) {
    if (payload.isDefault) {
      const taxes = await BusinessRepository.taxes(businessId)
      for (const tax of taxes) {
        if (tax.isDefault) {
          tax.isDefault = false
          await tax.save()
        }
      }
    }
    return BusinessRepository.createTax({
      businessId,
      name: payload.name,
      rate: payload.rate,
      isDefault: payload.isDefault ?? false,
    })
  }
}
