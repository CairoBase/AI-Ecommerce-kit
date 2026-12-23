"use client";

import { setQuantity } from "@/lib/actions";

export function QuantityForm({ variantId, quantity, max, label }: { variantId: string; quantity: number; max: number; label: string }) {
  return (
    <form action={setQuantity}>
      <input type="hidden" name="variantId" value={variantId} />
      {/* The key resets the menu when the saved quantity changes. */}
      <select
        key={quantity}
        name="quantity"
        aria-label={label}
        defaultValue={quantity}
        onChange={(e) => e.currentTarget.form!.requestSubmit()}
      >
        {Array.from({ length: Math.max(max, quantity) }, (_, i) => (
          <option key={i + 1}>{i + 1}</option>
        ))}
      </select>
    </form>
  );
}
