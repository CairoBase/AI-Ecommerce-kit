/** The tax contained in a tax-inclusive amount, rounded half up. */
export function includedTax(gross: number, rateBps: number): number {
  return Math.floor((2 * gross * rateBps + 10_000 + rateBps) / (2 * (10_000 + rateBps)));
}

export interface Totals {
  subtotal: number;
  shipping: number;
  paymentFee: number;
  total: number;
  /** Already part of total; shown for information and invoicing. */
  taxIncluded: number;
}

export function calculateTotals(input: {
  lines: { unitPrice: number; quantity: number }[];
  shipping: number;
  paymentFee: number;
  taxRateBps: number;
}): Totals {
  const subtotal = input.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const total = subtotal + input.shipping + input.paymentFee;
  return {
    subtotal,
    shipping: input.shipping,
    paymentFee: input.paymentFee,
    total,
    taxIncluded: includedTax(total, input.taxRateBps),
  };
}
