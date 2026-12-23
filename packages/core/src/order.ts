export const orderStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled", "returned"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  // "returned" covers parcels refused at the door, which is common with cash on delivery.
  shipped: ["delivered", "returned"],
  delivered: [],
  cancelled: [],
  returned: [],
};

export function nextStatuses(from: OrderStatus): OrderStatus[] {
  return transitions[from];
}

/** Statuses that put the ordered items back in stock. */
export function restocks(status: OrderStatus): boolean {
  return status === "cancelled" || status === "returned";
}

export const MAX_QUANTITY = 10;
/** Stock at or below this counts as low. */
export const LOW_STOCK = 5;
export const MAX_CART_LINES = 50;

export type OrderErrorCode =
  | "EMPTY_CART"
  | "OUT_OF_STOCK"
  | "PRICE_CHANGED"
  | "REGION_NOT_SERVED"
  | "PAYMENT_UNAVAILABLE"
  | "INVALID_TRANSITION"
  | "NOT_FOUND";

export class OrderError extends Error {
  constructor(readonly code: OrderErrorCode) {
    super(code);
  }
}
