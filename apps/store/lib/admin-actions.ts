"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fromLocalTime, latinDigits, OrderError, orderStatuses, toMinor, validateFields, type Field, type Text } from "@kit/core";
import {
  addImage,
  addVariant,
  cancelHome,
  changeSetting,
  changeOrderStatus,
  createCategory,
  createProduct,
  deleteCategory,
  duplicateProduct,
  getHomeVersion,
  listCustomers,
  listOrders,
  listProducts,
  publishHome,
  saveCustomerNote,
  saveOrderNote,
  saveSetting,
  setProductsActive,
  updateCategory,
  updateProduct,
  updateVariant,
  updateVariants,
} from "@kit/db";
import store from "@/store.config";
import type { FormState } from "./actions";
import { requireAdmin, signIn, signOut } from "./auth";
import { DASHBOARD, LINKS, MAX_WIDGETS, NOTE, periods, sizes, TASKS, widgets, type Placed, type SavedLink, type Task } from "./dashboard";
import { db } from "./db";
import { DRAFT, isComplete, parseSections, type HomeDraft } from "./home";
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
const breaksCheck = (error: unknown) => hasCode(error, "23514");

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

const picked = (form: FormData) => z.array(z.uuid()).max(200).parse(form.getAll("pick"));

/** Moves the selected orders one step. Orders at another step are left alone and counted. */
export async function moveOrders(locale: string, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const ids = picked(form);
  if (ids.length === 0) return { error: m.admin.pickFirst };
  const to = z.enum(["confirmed", "shipped", "delivered"]).parse(form.get("to"));
  let moved = 0;
  for (const id of ids) {
    try {
      await changeOrderStatus(db(), store, id, to);
      moved++;
    } catch (error) {
      if (!(error instanceof OrderError)) throw error;
    }
  }
  revalidatePath("/", "layout");
  const skipped = ids.length - moved;
  const message = [moved > 0 && fill(m.admin.moved, { n: moved }), skipped > 0 && fill(m.admin.notMoved, { n: skipped })].filter(Boolean).join(" ");
  return moved > 0 ? { ok: true, message } : { error: message };
}

/** The products table: saves edited prices and stock, or shows or hides the selected products. */
export async function changeProducts(locale: string, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const task = z.enum(["save", "show", "hide"]).parse(form.get("do"));
  if (task !== "save") {
    const ids = picked(form);
    if (ids.length === 0) return { error: m.admin.pickFirst };
    await setProductsActive(db(), ids, task === "show");
  } else {
    const read = reader(form, known);
    const changes = [];
    for (const key of form.keys()) {
      if (!key.startsWith("stock.")) continue;
      const id = z.uuid().parse(key.slice("stock.".length));
      const sku = read.get(`sku.${id}`);
      const now = { price: read.number(`price.${id}`, `${m.admin.price} ${sku}`, price), stock: read.number(key, `${m.admin.stock} ${sku}`, wholeNumber) };
      const shown = { price: Number(read.get(`shownPrice.${id}`)), stock: Number(read.get(`shownStock.${id}`)) };
      if (now.price !== shown.price || now.stock !== shown.stock)
        changes.push({ id, price: now.price === shown.price ? undefined : now.price, stockChange: now.stock - shown.stock });
    }
    if (read.problems.length > 0) return read.error();
    try {
      if (!(await updateVariants(db(), changes))) return { error: m.admin.stockConflict };
    } catch (error) {
      if (breaksCheck(error)) return { error: fill(m.admin.check, { fields: m.admin.comparePrice }) };
      throw error;
    }
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function copyProduct(locale: string, id: string): Promise<FormState> {
  const { locale: known } = i18n(locale);
  await requireAdmin(known);
  const copy = await duplicateProduct(db(), z.uuid().parse(id), randomBytes(3).toString("hex"));
  revalidatePath("/", "layout");
  redirect(`/${known}/admin/products/${copy?.id ?? ""}`);
}

const readNote = (form: FormData) => String(form.get("note") ?? "").trim().slice(0, 2000) || null;

export async function noteOrder(locale: string, id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin(i18n(locale).locale);
  await saveOrderNote(db(), z.uuid().parse(id), readNote(form));
  return { ok: true };
}

export async function noteCustomer(locale: string, id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin(i18n(locale).locale);
  await saveCustomerNote(db(), z.uuid().parse(id), readNote(form));
  return { ok: true };
}

export async function noteDashboard(locale: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin(i18n(locale).locale);
  await saveSetting(db(), NOTE, readNote(form) ?? "");
  return { ok: true };
}

const layout = z
  .array(z.object({ id: z.string().min(1).max(50), type: z.enum(widgets), size: z.enum(sizes), days: z.literal(periods).optional() }))
  .max(MAX_WIDGETS);

/** Saves the dashboard's widgets, in order. Null brings back the standard ones. */
export async function saveDashboard(locale: string, input: Placed[] | null) {
  const { locale: known } = i18n(locale);
  await requireAdmin(known);
  await saveSetting(db(), DASHBOARD, input === null ? "standard" : layout.parse(input));
  revalidatePath(`/${known}/admin`);
}

const MAX_ITEMS = 100;
const taskChange = z.discriminatedUnion("do", [
  z.object({ do: z.literal("add"), text: z.string().trim().min(1).max(200) }),
  z.object({ do: z.literal("mark"), id: z.string(), done: z.boolean() }),
  z.object({ do: z.literal("remove"), id: z.string() }),
  z.object({ do: z.literal("clear") }),
]);

export async function changeTasks(locale: string, input: z.infer<typeof taskChange>) {
  const { locale: known } = i18n(locale);
  await requireAdmin(known);
  const change = taskChange.parse(input);
  const id = randomUUID();
  await changeSetting<Task[]>(db(), TASKS, [], (tasks) => {
    if (change.do === "add") return tasks.length < MAX_ITEMS ? [...tasks, { id, text: change.text, done: false }] : tasks;
    if (change.do === "mark") return tasks.map((task) => (task.id === change.id ? { ...task, done: change.done } : task));
    return tasks.filter((task) => (change.do === "clear" ? !task.done : task.id !== change.id));
  });
  revalidatePath(`/${known}/admin`);
}

export async function addLink(locale: string, _: FormState, form: FormData): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const read = reader(form, known);
  const link = {
    id: randomUUID(),
    label: read.require("label", m.admin.linkName, (v) => v !== "" && v.length <= 60),
    href: read.require("href", m.admin.linkAddress, (v) => v.length <= 500 && /^(https:\/\/|\/(?![/\\]))\S*$/.test(v)),
  };
  if (read.problems.length > 0) return read.error();
  await changeSetting<SavedLink[]>(db(), LINKS, [], (links) => (links.length < MAX_ITEMS ? [...links, link] : links));
  revalidatePath(`/${known}/admin`);
  return { ok: true };
}

export async function removeLink(locale: string, id: string) {
  const { locale: known } = i18n(locale);
  await requireAdmin(known);
  await changeSetting<SavedLink[]>(db(), LINKS, [], (links) => links.filter((link) => link.id !== id));
  revalidatePath(`/${known}/admin`);
}

export async function setAdminTheme(locale: string, form: FormData) {
  await requireAdmin(i18n(locale).locale);
  (await cookies()).set("admin-theme", form.get("theme") === "dark" ? "dark" : "light", { sameSite: "strict", maxAge: 31_536_000, path: "/" });
}

export interface FoundItem {
  kind: "orders" | "customers" | "products";
  href: string;
  title: string;
  detail: string;
}

/** Results for the search box that opens with Ctrl+K. */
export async function findAnything(locale: string, query: string): Promise<FoundItem[]> {
  const { m, t, money, locale: known } = i18n(locale);
  await requireAdmin(known);
  const search = z.string().parse(query).trim().slice(0, 80);
  if (search === "") return [];
  const path = `/${known}/admin`;
  const [{ orders }, { customers }, { products }] = await Promise.all([
    listOrders(db(), { search, limit: 5 }),
    listCustomers(db(), { search, limit: 5 }),
    listProducts(db(), { search, includeInactive: true, limit: 5 }),
  ]);
  return [
    // The invisible marks around the phone number keep its "+" in place in Arabic text.
    ...orders.map((o) => ({ kind: "orders" as const, href: `${path}/orders/${o.id}`, title: `${o.number} · ${o.customerName}`, detail: `${m.status[o.status]} · ${money(o.total)}` })),
    ...customers.map((c) => ({ kind: "customers" as const, href: `${path}/customers/${c.id}`, title: c.name, detail: `\u2066${c.phone}\u2069` })),
    ...products.map((p) => ({ kind: "products" as const, href: `${path}/products/${p.id}`, title: t(p.name), detail: p.active ? "" : m.admin.hidden })),
  ];
}

export type HomeResult = { revision: number } | { error: string };

export async function saveHomeDraft(locale: string, input: unknown, origin: string, revision: number): Promise<HomeResult> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const draft: HomeDraft = { sections: parseSections(input), origin: z.string().max(100).parse(origin) };
  const saved = await saveSetting(db(), DRAFT, draft, z.number().int().min(0).parse(revision));
  return saved === null ? { error: m.admin.home.conflict } : { revision: saved };
}

/** Publishes the draft now, or at a time written in the store's time zone. */
export async function publishDraft(locale: string, input: unknown, origin: string, revision: number, at: string | null): Promise<HomeResult> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const sections = parseSections(input);
  if (!isComplete(sections)) return { error: m.admin.home.incomplete };
  const time = at === null ? undefined : fromLocalTime(z.string().parse(at), store.country.timeZone);
  if (time === null || (time && time <= new Date())) return { error: m.admin.home.badTime };
  const saved = await saveHomeDraft(known, sections, origin, revision);
  if ("error" in saved) return saved;
  await publishHome(db(), sections, time);
  revalidatePath("/", "layout");
  return saved;
}

export async function cancelScheduledHome(locale: string, id: string): Promise<FormState> {
  const { m, locale: known } = i18n(locale);
  await requireAdmin(known);
  const cancelled = await cancelHome(db(), z.uuid().parse(id));
  revalidatePath(`/${known}/admin/home`);
  return cancelled ? { ok: true } : { error: m.errors.INVALID_TRANSITION };
}

/** Copies an earlier version into the draft. A null id brings back the page from store.config.ts. */
export async function restoreHome(locale: string, id: string | null): Promise<FormState> {
  const { locale: known } = i18n(locale);
  await requireAdmin(known);
  const sections = id === null ? store.home : (await getHomeVersion(db(), z.uuid().parse(id)))?.sections;
  if (sections) await saveSetting(db(), DRAFT, { sections, origin: randomUUID() } satisfies HomeDraft);
  revalidatePath(`/${known}/admin/home`);
  return { ok: true };
}

/** Saves a picture for the home page. Returns its link, or null when the file is not acceptable. */
export async function uploadPicture(locale: string, form: FormData): Promise<string | null> {
  await requireAdmin(i18n(locale).locale);
  const image = await readImage(form.get("upload"));
  return image ? addImage(db(), image) : null;
}
