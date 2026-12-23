import Link from "next/link";
import { fill, i18n } from "@/lib/i18n";

/** Reads ?page= from the address. Anything unexpected becomes page 1. */
export function pageNumber(value: unknown): number {
  return typeof value === "string" && /^[1-9]\d{0,4}$/.test(value) ? Number(value) : 1;
}

/** An address with these search parameters, leaving out empty ones. */
export function withQuery(path: string, query: Record<string, string | number | undefined>) {
  const entries = Object.entries(query).filter(([, value]) => value !== undefined && value !== "");
  const search = new URLSearchParams(entries.map(([key, value]) => [key, String(value)])).toString();
  return search ? `${path}?${search}` : path;
}

export function Pagination(props: {
  locale: string;
  path: string;
  query: Record<string, string | undefined>;
  page: number;
  pageSize: number;
  total: number;
}) {
  const { m } = i18n(props.locale);
  const pages = Math.ceil(props.total / props.pageSize);
  if (pages <= 1) return null;
  const href = (page: number) => withQuery(props.path, { ...props.query, page: page > 1 ? page : undefined });
  return (
    <nav className="pagination" aria-label={m.pages}>
      {props.page > 1 && <Link className="button quiet" href={href(Math.min(props.page - 1, pages))}>{m.previous}</Link>}
      <span>{fill(m.pageOf, { n: props.page, total: pages })}</span>
      {props.page < pages && <Link className="button quiet" href={href(props.page + 1)}>{m.next}</Link>}
    </nav>
  );
}
