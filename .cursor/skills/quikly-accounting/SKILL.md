---
name: quikly-accounting
description: >-
  Accounting and bookkeeping principles for Quikly Lite, the local desktop booking
  app. Covers business currency, service list prices, tax rates, introductory
  pricing, and appointment status versus money. Use whenever building, modifying,
  or reviewing prices, tax, currency, service catalog totals, or bookings that
  show money in this repository, even if the user does not explicitly mention
  accounting.
---

# Quikly Lite Accounting

Quikly Lite is a **local desktop booking app** for one business and one location. Data lives in SQLite. This edition stores catalog prices, tax rates, introductory prices, and the business currency.

The business is the principal. Statutory books, if any, live in external software. Lite should keep clean, auditable local records rather than a General Ledger.

## 1. What exists today

| Concern | Where it lives | Meaning |
|---|---|---|
| Currency and country | `businesses.currency` (ISO 4217, 3 letters), `businesses.country_iso2` | Display currency. Changing currency **relabels** amounts. It does not convert stored prices. |
| Service list price | `services.price` `decimal(12, 2)` | Catalog amount in the business currency. Server requires `>= 0`. |
| Service tax rate | `services.tax_rate` `decimal(8, 2)`, default `0` | Per-service rate. Setup seeds the default service at `taxRate: 0`. |
| Introductory price | `services.intro_price_enabled`, `services.intro_price` | Catalog rule: first booking of that service may use the intro amount. |
| Appointment | `appointments.service_id`, `status`, `kind` | Operational booking, task, or block. **No price, tax, or currency is stored on the appointment.** |

Appointment statuses are `booked`, `arrived`, `completed`, `cancelled`, and `no-show`. `completed` is an operational status. It is not proof that a sale was recorded.

`AppointmentService` does not apply introductory price, tax, or any charge. Calendar create and edit do not send a price. Treat the catalog as list prices.

## 2. Core principles

| Principle | Quikly Lite rule |
|---|---|
| **Catalog is not a sale** | A service price, intro price, or appointment count is not recorded revenue. Home KPI cards count appointments and customers, not sales. |
| **Status is operational** | Do not treat a booking as sold or earned because its status is `completed`, `arrived`, or `booked`. |
| **Server owns money** | Validate `price`, `introPrice`, and `taxRate` with Vine (`min(0)`). Recalculate totals on the server. Never trust a client total. |
| **Currency is a label** | Read currency from the logged-in business. Format list prices with `formatCountryPrice`. Do not hard-code `$` or a country tax rate. |
| **Tax stays configurable** | `taxRate` is stored per service. Keep rates in data. Do not bake NZ GST 15%, AU GST 10%, or any other statutory rate into business logic. |
| **Current catalog values** | `price`, `introPrice`, and `taxRate` use `decimal(12, 2)` / `decimal(8, 2)`. Keep that unit. Round displayed money to 2 decimal places at the end of the calculation. |
| **Business scope** | Scope every catalog and appointment query by `auth.user.businessId`. Take that id from the staff session, never from the request body. |
| **Archive** | Services and customers archive with `archived_at` and drop out of default lists. Archiving a service must not rewrite appointments that still reference `service_id`. |

## 3. Service catalog money

Service create and update go through `serviceValidator` → `ServicesStoreController` / `ServicesUpdateController` → `CatalogService` → `CatalogRepository`.

- Price and intro price must be finite numbers `>= 0`. Duration must be `> 0`.
- `CatalogService.createService` defaults omitted `taxRate` to `0`. `updateService` keeps the existing `taxRate` when the payload omits it.
- The current service form (`inertia/pages/staff/service_form.tsx`) saves name, duration, price, intro price, active, public, and description. It does **not** send `taxRate`. Keep omitted-tax-rate behavior stable unless the form is updated to edit tax.
- Intro price is saved only when `introPriceEnabled` is true. Disabling intro price clears `introPrice` to `null`.
- The form summary (`Service Price`, `Service Total`, `Total`) currently shows the regular list price. If tax or intro price is shown in that summary, label tax-inclusive versus exclusive amounts, and treat the preview as a catalog total.
- Format staff list prices with `formatCountryPrice(amount, countryIso2, currency)` in `inertia/lib/countries.ts`.
- Default lists hide archived services (`whereNull('archived_at')`).
- Setup creates a starter service named `Service` at price `0` and tax `0`. That is a catalog placeholder, not a sale.

### Introductory price

The staff tooltip says the first booking of a service uses the intro amount and later bookings use the regular price. Booking code does not apply that rule today.

- Do not assume appointments were charged the intro amount.
- If intro pricing is applied to bookings, decide eligibility on the server from this business's prior bookings of that service for that customer, then persist the charged amount on the booking. Do not trust the client to send the discounted price.
- Walk-in and repeat-customer rules belong in `AppointmentService`, not only in the form.

### Tax math (when a rate is applied)

Lite stores a per-service `taxRate`. It does not yet define whether catalog prices are tax-inclusive.

When tax is calculated:

- Keep the rate on the line. Do not collapse mixed-rate work into one flat rate.
- If prices are tax-inclusive: `net = gross / (1 + r)`, `tax = gross - net`. Round at the end of the line or document, not in intermediate steps.
- If prices are tax-exclusive: `tax = net * r`, `gross = net + tax`.
- Document which convention the screen uses. Statutory tax points vary by country; keep them configurable.

## 4. Appointments

Bookings, tasks, and blocks share the `appointments` table.

- Bookings require a customer, service, and staff member in the same business.
- Tasks and blocks are not sales. Do not invent a price for them.
- `AppointmentService.cancel` currently **deletes** the appointment (and a cancelled block series).
- Changing a service price today does not rewrite appointments, because appointments store no amount.

## 5. Review checklist

Before shipping a change to prices, tax, currency, or bookings that show money:

- [ ] Are catalog prices still treated as list prices?
- [ ] Is appointment status kept operational, separate from any sale?
- [ ] Are `price`, `introPrice`, and `taxRate` validated on the server and scoped to `businessId`?
- [ ] Does omitted `taxRate` still preserve the stored rate on update?
- [ ] Does intro pricing, if applied, run on the server and persist the charged amount?
- [ ] Does a currency change avoid silently converting stored amounts?
- [ ] Are displayed amounts formatted with the business currency?

## 6. Key codebase anchors

| Concern | Locations |
|---|---|
| Service price, tax, intro price | `app/models/service.ts`, `app/validators/catalog_validator.ts`, `app/services/catalog_service.ts`, `app/repositories/catalog_repository.ts` |
| Service catalog UI | `inertia/pages/staff/service_form.tsx`, `inertia/pages/staff/services.tsx`, `inertia/pages/staff/services/_types.ts` |
| Business currency | `app/models/business.ts`, `app/validators/settings_validator.ts`, `app/services/business_service.ts`, `inertia/pages/staff/settings.tsx`, `inertia/lib/countries.ts` |
| Appointments | `app/models/appointment.ts`, `app/services/appointment_service.ts`, `app/validators/appointment_validator.ts` |
| Setup seed prices | `app/services/setup_service.ts` |
| Schema | `database/migrations/1733870000000_create_standalone_schema.ts` |
| Service tests | `tests/functional/services.spec.ts` |
