import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCartLines } from "@kit/db";
import { CheckoutForm } from "@/components/checkout-form";
import { readCart } from "@/lib/cart";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/checkout">): Promise<Metadata> {
  return { title: (await pageI18n(params)).m.checkout };
}

export default async function CheckoutPage({ params }: PageProps<"/[locale]/checkout">) {
  const { locale, m, t } = await pageI18n(params);
  const lines = await getCartLines(db(), await readCart());
  const ready = lines.length > 0 && lines.every((l) => l.quantity <= l.variant.stock);
  if (!ready) redirect(`/${locale}/cart`);
  const subtotal = lines.reduce((sum, l) => sum + l.variant.price * l.quantity, 0);
  return (
    <>
      <h1>{m.checkout}</h1>
      <CheckoutForm locale={locale} checkoutKey={randomUUID()} subtotal={subtotal}
        lines={lines.map((l) => ({ id: l.variant.id, name: t(l.product.name), label: t(l.variant.label), quantity: l.quantity, total: l.variant.price * l.quantity }))}
      />
    </>
  );
}
