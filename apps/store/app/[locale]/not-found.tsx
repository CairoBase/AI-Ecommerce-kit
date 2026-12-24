"use client";

import Link from "next/link";
import { useTexts } from "@/components/texts";

export default function NotFound() {
  const texts = useTexts();
  return (
    <main className="wrap">
      <h1>{texts.notFound}</h1>
      <p>{texts.notFoundHint}</p>
      <Link className="button" href={`/${texts.locale}`}>{texts.continueShopping}</Link>
    </main>
  );
}
