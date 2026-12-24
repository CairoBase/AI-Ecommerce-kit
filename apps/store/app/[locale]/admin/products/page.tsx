import Form from "next/form";
import Link from "next/link";
import { LOW_STOCK } from "@kit/core";
import { listProducts } from "@kit/db";
import { pageNumber, Pagination, withQuery } from "@/components/pagination";
import { ProductImage } from "@/components/product-image";
import { Price } from "@/components/price";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

const PAGE_SIZE = 25;

export default async function AdminProductsPage({ params, searchParams }: PageProps<"/[locale]/admin/products">) {
  const { locale, m, t } = await pageI18n(params);
  await requireAdmin(locale);
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) || undefined : undefined;
  const low = query.low === "1" ? "1" : undefined;
  const page = pageNumber(query.page);
  const { products, total } = await listProducts(db(), {
    includeInactive: true,
    search: q,
    lowStock: low === "1",
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  const path = `/${locale}/admin/products`;
  return (
    <>
      <div className="head">
        <h1>{m.admin.products}</h1>
        <Link className="button" href={`${path}/new`}>{m.admin.newProduct}</Link>
      </div>
      <Form action={path} role="search" className="search">
        {low && <input type="hidden" name="low" value="1" />}
        <input key={q} type="search" name="q" defaultValue={q} aria-label={m.search} placeholder={m.searchPlaceholder} maxLength={80} />
        <button className="button quiet">{m.search}</button>
      </Form>
      <nav className="tabs" aria-label={m.admin.stock}>
        <Link href={withQuery(path, { q })} aria-current={low ? undefined : "page"}>{m.admin.all}</Link>
        <Link href={withQuery(path, { q, low: "1" })} aria-current={low ? "page" : undefined}>{m.admin.lowStock}</Link>
      </nav>
      {products.length === 0 && <p className="empty">{m.admin.noMatches}</p>}
      <div className="table" hidden={products.length === 0}>
        <table>
          <thead>
            <tr>
              <th>{m.admin.name}</th>
              <th>SKU</th>
              <th>{m.admin.price}</th>
              <th>{m.admin.stock}</th>
            </tr>
          </thead>
          <tbody>
            {products.flatMap((p) =>
              p.variants.map((v) => (
                <tr key={v.id}>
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
                  <td><Price value={v} locale={locale} /></td>
                  <td className={v.stock <= LOW_STOCK ? "error" : undefined}>{v.stock}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
      <Pagination locale={locale} path={path} query={{ q, low }} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
