import type { PaymentProvider } from "@kit/core";

export function cod(options: { fee?: number; maxTotal?: number } = {}): PaymentProvider {
  return {
    id: "cod",
    name: { ar: "الدفع عند الاستلام", en: "Cash on delivery" },
    description: { ar: "ادفع للمندوب عند استلام طلبك.", en: "Pay the courier when your order arrives." },
    fee: options.fee ?? 0,
    maxTotal: options.maxTotal,
    settlesOn: "delivery",
  };
}
