"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_CART_LINES, MAX_QUANTITY, OrderError, validateFields, latinDigits } from "@kit/core";
import { findOrder, getCartLines, placeOrder } from "@kit/db";
import store from "@/store.config";
import { readCart, writeCart } from "./cart";
import { db } from "./db";
import { reachStep } from "./funnel";
import { i18n } from "./i18n";

export interface FormState {
  error?: string;
  /** Names of the fields that need attention. */
  fields?: string[];
  ok?: boolean;
  /** Shown instead of the form's usual success text. */
  message?: string;
}

const quantity = z.coerce.number().int().min(0).max(MAX_QUANTITY);

export async function addToCart(_: FormState, form: FormData): Promise<FormState> {
  const variantId = z.uuid().parse(form.get("variantId"));
  const add = quantity.parse(form.get("quantity"));
  const cart = await readCart();
  const wasEmpty = cart.length === 0;
  const line = cart.find((i) => i.variantId === variantId);
  if (line) line.quantity = Math.min(MAX_QUANTITY, line.quantity + add);
  else if (cart.length < MAX_CART_LINES && add > 0) cart.push({ variantId, quantity: add });
  await writeCart(cart);
  if (wasEmpty && cart.length > 0) await reachStep("cart");
  return { ok: true };
}

export async function setQuantity(form: FormData) {
  const variantId = z.uuid().parse(form.get("variantId"));
  const next = quantity.parse(form.get("quantity"));
  const cart = await readCart();
  await writeCart(
    cart.flatMap((i) => (i.variantId !== variantId ? [i] : next === 0 ? [] : [{ variantId, quantity: next }])),
  );
}

/** Cached product pages show stock and prices, so refresh the ones in this order. */
function refreshProducts(slugs: string[]) {
  for (const locale of store.locales) for (const slug of new Set(slugs)) revalidatePath(`/${locale}/product/${slug}`);
}

export async function submitOrder(_: FormState, form: FormData): Promise<FormState> {
  const { m, locale } = i18n(String(form.get("locale")));
  const { country } = store;
  const input = Object.fromEntries(form);
  const address = validateFields(
    country.addressFields.map((f) => ({ ...f, key: `address.${f.key}` })),
    Object.fromEntries(Object.entries(input).map(([k, v]) => [k, latinDigits(String(v))])),
  );
  const fields = [...address.errors];
  const customerName = String(input.name ?? "").trim();
  if (customerName.length < 2 || customerName.length > 100) fields.push("name");
  const phone = country.phone.normalize(String(input.phone ?? ""));
  if (!phone) fields.push("phone");
  if (!country.regions.some((r) => r.code === input.region)) fields.push("region");
  if (fields.length > 0 || !phone) return { error: m.errors.INVALID, fields };

  let orderId: string;
  let slugs: string[] = [];
  try {
    // Leaves out products no longer sold, as the cart page does. If that changes
    // the total the customer saw, placeOrder refuses the order.
    const lines = await getCartLines(db(), await readCart());
    slugs = lines.map((l) => l.product.slug);
    const order = await placeOrder(db(), store, {
      checkoutKey: z.uuid().parse(input.checkoutKey),
      items: lines.map((l) => ({ variantId: l.variant.id, quantity: l.quantity })),
      customerName,
      phone,
      regionCode: String(input.region),
      address: Object.fromEntries(Object.entries(address.values).map(([k, v]) => [k.slice("address.".length), v])),
      note: String(input.note ?? "").trim().slice(0, 300) || null,
      paymentProvider: String(input.payment),
      expectedTotal: z.coerce.number().int().parse(input.expectedTotal),
    });
    orderId = order.id;
  } catch (error) {
    if (!(error instanceof OrderError)) throw error;
    refreshProducts(slugs);
    revalidatePath(`/${locale}/checkout`);
    return { error: m.errors[error.code] };
  }
  refreshProducts(slugs);
  await writeCart([]);
  await reachStep("order");
  redirect(`/${locale}/order/${orderId}`);
}

export async function trackOrder(locale: string, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  const number = latinDigits(String(form.get("number") ?? "")).trim();
  const phone = store.country.phone.normalize(String(form.get("phone") ?? ""));
  const order = phone && /^\d{1,9}$/.test(number) ? await findOrder(db(), Number(number), phone) : null;
  if (!order) return { error: m.orderNotFound };
  redirect(`/${known}/order/${order.id}`);
}
