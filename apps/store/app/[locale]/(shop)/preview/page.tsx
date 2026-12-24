import type { Metadata } from "next";
import { z } from "zod";
import { getHomeVersion } from "@kit/db";
import { HomeSections } from "@/components/sections";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { homeDraft } from "@/lib/home";
import { pageI18n } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

/** Shows staff the home page draft, or the version in ?version=. */
export default async function PreviewPage({ params, searchParams }: PageProps<"/[locale]/preview">) {
  const { locale } = await pageI18n(params);
  await requireAdmin(locale);
  const id = z.uuid().safeParse((await searchParams).version);
  const version = id.success ? await getHomeVersion(db(), id.data) : null;
  return <HomeSections sections={(version ?? (await homeDraft())).sections} locale={locale} />;
}
