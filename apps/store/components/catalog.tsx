import { listProducts, productSorts, type ProductSort } from "@kit/db";
import { db } from "@/lib/db";
import { fill, i18n } from "@/lib/i18n";
import { CategoryTabs } from "./category-tabs";
import { Filters } from "./filters";
import { Pagination } from "./pagination";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 12;

export interface CatalogQuery {
  category?: string;
  q?: string;
  sort?: ProductSort;
  stock?: "1";
  page?: number;
}

/** A list of products with sorting, filters and pages. All of these lead to the search page. */
export async function Catalog({ locale, title, query, onTotal }: {
  locale: string;
  title: string;
  query: CatalogQuery;
  /** Told how many products match. */
  onTotal?: (total: number) => void;
}) {
  const { m } = i18n(locale);
  const { category, q, sort = "newest", stock, page = 1 } = query;
  const { products, total } = await listProducts(db(), {
    category,
    search: q,
    sort,
    inStock: stock === "1",
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  onTotal?.(total);
  const path = `/${locale}/search`;
  return (
    <>
      <CategoryTabs locale={locale} current={category ?? (q ? undefined : "all")} />
      <h1>{title}</h1>
      <div className="toolbar">
        <span className="muted">{fill(m.productCount, { n: total })}</span>
        <Filters key={`${category}|${q}|${sort}|${stock}`} action={path} submit={m.apply}>
          {category && <input type="hidden" name="category" value={category} />}
          {q && <input type="hidden" name="q" value={q} />}
          <label className="check">
            <input type="checkbox" name="stock" value="1" defaultChecked={stock === "1"} /> {m.inStockOnly}
          </label>
          <label>
            <span>{m.sortBy}</span>
            <select name="sort" defaultValue={sort}>
              {productSorts.map((s) => <option key={s} value={s}>{m.sort[s]}</option>)}
            </select>
          </label>
        </Filters>
      </div>
      {products.length === 0 ? (
        <p className="empty">{m.noProducts}</p>
      ) : (
        <div className="grid">
          {products.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
        </div>
      )}
      <Pagination
        locale={locale}
        path={path}
        query={{ category, q, stock, sort: sort === "newest" ? undefined : sort }}
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
      />
    </>
  );
}
