import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { MAX_CART_LINES, MAX_QUANTITY } from "@kit/core";

// The cart holds only ids and quantities. Prices always come from the database.
const schema = z
  .array(z.object({ variantId: z.uuid(), quantity: z.number().int().min(1).max(MAX_QUANTITY) }))
  .max(MAX_CART_LINES);
export type CartItem = z.infer<typeof schema>[number];

export async function readCart(): Promise<CartItem[]> {
  const raw = (await cookies()).get("cart")?.value;
  if (!raw) return [];
  try {
    return schema.parse(raw.split("_").map((item) => {
      const [variantId, quantity] = item.split(".");
      return { variantId, quantity: Number(quantity) };
    }));
  } catch {
    return [];
  }
}

export async function writeCart(items: CartItem[]) {
  const jar = await cookies();
  if (items.length === 0) jar.delete("cart");
  else {
    // Kept short: browsers drop cookies over 4 KB, and a full cart must fit.
    jar.set("cart", items.map((i) => `${i.variantId}.${i.quantity}`).join("_"), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }
}
