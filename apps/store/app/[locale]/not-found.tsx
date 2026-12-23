"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { i18n } from "@/lib/i18n";

export default function NotFound() {
  const { locale, m } = i18n(String(useParams().locale));
  return (
    <main className="wrap">
      <h1>{m.notFound}</h1>
      <p>{m.notFoundHint}</p>
      <Link className="button" href={`/${locale}`}>{m.continueShopping}</Link>
    </main>
  );
}
