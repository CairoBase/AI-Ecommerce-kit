import Form from "next/form";
import Link from "next/link";
import { LOW_STOCK, toMajor } from "@kit/core";
import { listCategories, listProducts } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { Filters } from "@/components/filters";
import { pageNumber, Pagination, withQuery } from "@/components/pagination";
import { ProductImage } from "@/components/product-image";
import { changeProducts } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";
import store from "@/store.config";

const PAGE_SIZE = 25;

export default async function AdminProductsPage({ params, searchParams }: PageProps<"/[locale]/admin/products">) {
  const { locale, m, t } = await pageI18n(params);
  await requireAdmin(locale);
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) || undefined : undefined;
  const show = (["low", "hidden"] as const).find((s) => s === query.show);
  const categories = await listCategories(db());
  const category = categories.find((c) => c.slug === query.category)?.slug;
  const page = pageNumber(query.page);
  const { products, total } = await listProducts(db(), {
    includeInactive: true,
    onlyInactive: show === "hidden",
    lowStock: show === "low",
    search: q,
    category,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  const path = `/${locale}/admin/products`;
  const { currency } = store.country;
  return (
    <>
      <div className="head">
        <h1>{m.admin.products}</h1>
        <Link className="button" href={`${path}/new`}>{m.admin.newProduct}</Link>
      </div>
      <div className="bar">
        <Form action={path} role="search" className="search">
          {show && <input type="hidden" name="show" value={show} />}
          {category && <input type="hidden" name="category" value={category} />}
          <input key={q} type="search" name="q" defaultValue={q} aria-label={m.search} placeholder={m.searchPlaceholder} maxLength={80} />
          <button className="button quiet">{m.search}</button>
        </Form>
        <Filters key={category} action={path} submit={m.apply}>
          {show && <input type="hidden" name="show" value={show} />}
          {q && <input type="hidden" name="q" value={q} />}
          <select name="category" defaultValue={category ?? ""} aria-label={m.admin.category}>
            <option value="">{m.admin.allCategories}</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{t(c.name)}</option>)}
          </select>
        </Filters>
      </div>
      <nav className="tabs" aria-label={m.admin.stock}>
        <Link href={withQuery(path, { q, category })} aria-current={show ? undefined : "page"}>{m.admin.all}</Link>
        <Link href={withQuery(path, { q, category, show: "low" })} aria-current={show === "low" ? "page" : undefined}>{m.admin.lowStock}</Link>
        <Link href={withQuery(path, { q, category, show: "hidden" })} aria-current={show === "hidden" ? "page" : undefined}>{m.admin.hidden}</Link>
      </nav>
      {products.length === 0 ? (
        <p className="empty">{m.admin.noMatches}</p>
      ) : (
        <ActionForm action={changeProducts.bind(null, locale)} success={m.admin.saved}>
          <div className="bar">
            {/* First, so pressing Enter in a price saves. */}
            <button name="do" value="save" className="button small">{m.admin.saveTable}</button>
            <span className="muted">{m.admin.selected}</span>
            <button name="do" value="show" className="button quiet small">{m.admin.show}</button>
            <button name="do" value="hide" className="button quiet small">{m.admin.hide}</button>
          </div>
          <div className="table">
            <table>
              <thead>
                <tr><th /><th>{m.admin.name}</th><th>SKU</th><th>{m.admin.price} ({currency.code})</th><th>{m.admin.stock}</th></tr>
              </thead>
              <tbody>
                {products.flatMap((p) =>
                  p.variants.map((v, i) => (
                    <tr key={v.id}>
                      <td>{i === 0 && <input type="checkbox" name="pick" value={p.id} aria-label={fill(m.admin.selectProduct, { name: t(p.name) })} />}</td>
                      <td>
                        <div className="named">
                          <span className="tile"><ProductImage src={p.imageUrl} sizes="3rem" /></span>
                          <div>
                            <Link href={`${path}/${p.id}`}>{t(p.name)}</Link>
                            <small>{t(v.label)}{!p.active && ` · ${m.admin.hidden}`}</small>
                          </div>
                        </div>
                      </td>
                      <td><bdi>{v.sku}</bdi></td>
                      <td>
                        <input type="hidden" name={`sku.${v.id}`} value={v.sku} />
                        <input type="hidden" name={`shownPrice.${v.id}`} value={v.price} />
                        <input type="hidden" name={`shownStock.${v.id}`} value={v.stock} />
                        {/* The keys show new values after saving. */}
                        <input key={v.price} name={`price.${v.id}`} dir="ltr" inputMode="decimal" defaultValue={toMajor(v.price, currency)} aria-label={`${m.admin.price} ${v.sku}`} />
                        {v.compareAtPrice !== null && <small>{m.priceBefore} <s>{toMajor(v.compareAtPrice, currency)}</s></small>}
                      </td>
                      <td>
                        <input key={v.stock} name={`stock.${v.id}`} className={v.stock <= LOW_STOCK ? "count-input error" : "count-input"} dir="ltr" inputMode="numeric" defaultValue={v.stock} aria-label={`${m.admin.stock} ${v.sku}`} />
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </ActionForm>
      )}
      <Pagination locale={locale} path={path} query={{ q, category, show }} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
