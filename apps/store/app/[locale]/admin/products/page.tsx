import Link from "next/link";
import { listProducts } from "@kit/db";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

export default async function AdminProductsPage({ params }: PageProps<"/[locale]/admin/products">) {
  const { locale, m, t, money } = await pageI18n(params);
  await requireAdmin(locale);
  const products = await listProducts(db(), { includeInactive: true });
  return (
    <>
      <div className="head">
        <h1>{m.admin.products}</h1>
        <Link className="button" href={`/${locale}/admin/products/new`}>{m.admin.newProduct}</Link>
      </div>
      <div className="table">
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
                    <Link href={`/${locale}/admin/products/${p.id}`}>{t(p.name)}</Link>
                    <small>{t(v.label)}{!p.active && ` · ${m.admin.hidden}`}</small>
                  </td>
                  <td><bdi>{v.sku}</bdi></td>
                  <td className="price">{money(v.price)}</td>
                  <td className={v.stock === 0 ? "error" : undefined}>{v.stock}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
