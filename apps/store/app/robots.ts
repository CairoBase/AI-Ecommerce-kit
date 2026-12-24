import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import store from "@/store.config";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: store.locales.flatMap((l) => ["admin", "cart", "checkout", "preview"].map((page) => `/${l}/${page}`)) },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
