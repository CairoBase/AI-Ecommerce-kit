import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listCategories } from "@kit/db";
import { Catalog } from "@/components/catalog";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";
import { alternates } from "@/lib/site";

// Built on the first visit, then served from the cache. Admin changes refresh it at once.
export const revalidate = 300;
export const generateStaticParams = () => [];

async function load(slug: string) {
  const category = (await listCategories(db())).find((c) => c.slug === slug);
  if (!category) notFound();
  return category;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/c/[category]">): Promise<Metadata> {
  const { locale, t } = await pageI18n(params);
  const { slug, name } = await load((await params).category);
  return { title: t(name), alternates: alternates(locale, `/c/${slug}`) };
}

export default async function CategoryPage({ params }: PageProps<"/[locale]/c/[category]">) {
  const { locale, t } = await pageI18n(params);
  const { slug, name } = await load((await params).category);
  return <Catalog locale={locale} title={t(name)} query={{ category: slug }} />;
}
