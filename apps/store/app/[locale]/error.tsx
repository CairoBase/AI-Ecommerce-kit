"use client";

import { useParams } from "next/navigation";
import { i18n } from "@/lib/i18n";

export default function ErrorPage() {
  const { m } = i18n(String(useParams().locale));
  return (
    <main className="wrap">
      <h1>{m.somethingWrong}</h1>
      <button className="button" onClick={() => location.reload()}>{m.tryAgain}</button>
    </main>
  );
}
