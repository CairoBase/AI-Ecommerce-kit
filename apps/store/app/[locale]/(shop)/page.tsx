import type { Metadata } from "next";
import { HomeSectionView } from "@/components/sections";
import { pageI18n } from "@/lib/i18n";
import { alternates } from "@/lib/site";
import store from "@/store.config";

// Built on the first visit, then served from the cache. Admin changes refresh it at once.
export const revalidate = 300;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  return { alternates: alternates((await pageI18n(params)).locale, "") };
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await pageI18n(params);
  return store.home.map((section, index) => <HomeSectionView key={index} section={section} locale={locale} />);
}
