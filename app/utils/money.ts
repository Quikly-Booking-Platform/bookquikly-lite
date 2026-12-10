export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function lineAmounts(quantity: number, unitPrice: number, taxRate: number) {
  const subtotal = roundMoney(quantity * unitPrice)
  const tax = roundMoney(subtotal * (taxRate / 100))
  return { subtotal, tax, total: roundMoney(subtotal + tax) }
}
