"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { latinDigits, OrderError, orderStatuses, toMinor, validateFields, type Field, type Text } from "@kit/core";
import {
  addVariant,
  changeOrderStatus,
  createCategory,
  createProduct,
  deleteCategory,
  updateCategory,
  updateProduct,
  updateVariant,
} from "@kit/db";
import store from "@/store.config";
import type { FormState } from "./actions";
import { requireAdmin, signIn, signOut } from "./auth";
import { db } from "./db";
import { fill, i18n } from "./i18n";
import { readImage } from "./upload";

// Actions can be called directly over HTTP, so each one checks the session itself.

export async function login(locale: string, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  if (!(await signIn(String(form.get("password") ?? "")))) return { error: m.admin.wrongPassword };
  redirect(`/${known}/admin`);
}

export async function logout(locale: string) {
  await signOut();
  redirect(`/${i18n(locale).locale}/admin/login`);
}

export async function moveOrder(locale: string, id: string, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  try {
    await changeOrderStatus(db(), store, z.uuid().parse(id), z.enum(orderStatuses).parse(form.get("to")), {
      trackingNumber: String(form.get("trackingNumber") ?? "").trim().slice(0, 100),
    });
  } catch (error) {
    if (error instanceof OrderError) return { error: m.errors[error.code] };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Looks for a PostgreSQL error code, which the query library wraps in its own error. */
function hasCode(error: unknown, expected: string): boolean {
  const { code, cause } = (error ?? {}) as { code?: string; cause?: unknown };
  return code === expected || (cause !== undefined && hasCode(cause, expected));
}
const isDuplicate = (error: unknown) => hasCode(error, "23505");
const isInUse = (error: unknown) => hasCode(error, "23503");

/** Collects form problems by label, so the message can name them. */
function reader(form: FormData, locale: string) {
  const { m, t } = i18n(locale);
  const problems: string[] = [];
  const get = (key: string) => String(form.get(key) ?? "").trim();
  return {
    problems,
    get,
    require(key: string, label: string, valid: (value: string) => boolean) {
      const value = get(key);
      if (!valid(value)) problems.push(label);
      return value;
    },
    text(key: string, label: string, max: number): Text {
      const value = Object.fromEntries(store.locales.map((l) => [l, get(`${key}.${l}`)]));
      if (Object.values(value).some((v) => v === "" || v.length > max)) problems.push(label);
      return value;
    },
    number(key: string, label: string, parse: (value: string) => number | null) {
      const value = parse(latinDigits(get(key)));
      if (value === null) problems.push(label);
      return value ?? 0;
    },
    fields(fields: Field[]) {
      const { values, errors } = validateFields(fields, Object.fromEntries(form));
      problems.push(...fields.filter((f) => errors.includes(f.key)).map((f) => t(f.label)));
      return values;
    },
    error: (): FormState => ({ error: fill(m.admin.check, { fields: problems.join(", ") }) }),
  };
}

const wholeNumber = (value: string) => (/^\d{1,7}$/.test(value) ? Number(value) : null);
// Rejects typing mistakes and amounts too large for an integer column.
const price = (value: string) => {
  const amount = toMinor(value, store.country.currency);
  return amount !== null && amount <= 100_000_000 ? amount : null;
};
const isSlug = (value: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) && value.length <= 100;
const isSku = (value: string) => /^[A-Za-z0-9._-]{1,64}$/.test(value);

function readProduct(read: ReturnType<typeof reader>, form: FormData, locale: string) {
  const { m } = i18n(locale);
  return {
    name: read.text("name", m.admin.name, 200),
    description: read.text("description", m.admin.description, 5000),
    slug: read.require("slug", m.admin.slug, isSlug),
    categoryId: read.require("categoryId", m.admin.category, (v) => z.uuid().safeParse(v).success),
    imageUrl: read.require("imageUrl", m.admin.image, (v) => v === "" || /^(https:\/\/|\/(?!\/))\S+$/.test(v)) || null,
    attributes: read.fields(
      store.business.attributes.map((f) => ({ ...f, key: `attr.${f.key}` })),
    ),
    active: form.get("active") === "on",
  };
}

function withoutPrefix(values: Record<string, string>) {
  return Object.fromEntries(Object.entries(values).map(([k, v]) => [k.slice("attr.".length), v]));
}

function readVariant(read: ReturnType<typeof reader>, locale: string) {
  const { m } = i18n(locale);
  const current = read.number("price", m.admin.price, price);
  const before = read.get("compareAtPrice") === "" ? null : read.number("compareAtPrice", m.admin.comparePrice, price);
  if (before !== null && before > 0 && before <= current) read.problems.push(m.admin.comparePrice);
  return {
    label: read.text("label", m.admin.label, 100),
    sku: read.require("sku", "SKU", isSku),
    price: current,
    compareAtPrice: before,
    stock: read.number("stock", m.admin.stock, wholeNumber),
  };
}

/** Pass a null id to create a product with its first variant. */
export async function saveProduct(locale: string, id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const read = reader(form, known);
  const product = readProduct(read, form, known);
  const input = { ...product, attributes: withoutPrefix(product.attributes) };
  const variant = id === null ? readVariant(read, known) : null;
  const image = await readImage(form.get("upload"));
  if (image === null) read.problems.push(m.admin.upload);
  if (read.problems.length > 0) return read.error();
  let created: string | null = null;
  try {
    if (id !== null) await updateProduct(db(), z.uuid().parse(id), input, image ?? undefined);
    else created = (await createProduct(db(), input, variant!, image ?? undefined)).id;
  } catch (error) {
    if (isDuplicate(error)) return { error: m.admin.duplicate };
    throw error;
  }
  revalidatePath("/", "layout");
  if (created) redirect(`/${known}/admin/products/${created}`);
  return { ok: true };
}

/** Pass a null id to add a category. */
export async function saveCategory(locale: string, id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const read = reader(form, known);
  const input = { name: read.text("name", m.admin.name, 100), slug: read.require("slug", m.admin.slug, isSlug) };
  if (read.problems.length > 0) return read.error();
  try {
    if (id === null) await createCategory(db(), input);
    else await updateCategory(db(), z.uuid().parse(id), input);
  } catch (error) {
    if (isDuplicate(error)) return { error: m.admin.duplicate };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeCategory(locale: string, id: string): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  try {
    await deleteCategory(db(), z.uuid().parse(id));
  } catch (error) {
    if (isInUse(error)) return { error: m.admin.categoryInUse };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Pass a null id to add a variant. */
export async function saveVariant(
  locale: string,
  productId: string,
  id: string | null,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const read = reader(form, known);
  const { stock, ...variant } = readVariant(read, known);
  const shownStock = id === null ? 0 : read.number("shownStock", m.admin.stock, wholeNumber);
  if (read.problems.length > 0) return read.error();
  try {
    if (id === null) await addVariant(db(), z.uuid().parse(productId), { ...variant, stock });
    else if (!(await updateVariant(db(), z.uuid().parse(id), { ...variant, stockChange: stock - shownStock })))
      return { error: m.admin.stockConflict };
  } catch (error) {
    if (isDuplicate(error)) return { error: m.admin.duplicate };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
