"use client";

import { useTexts } from "@/components/texts";

export default function ErrorPage() {
  const texts = useTexts();
  return (
    <main className="wrap">
      <h1>{texts.somethingWrong}</h1>
      <button className="button" onClick={() => location.reload()}>{texts.tryAgain}</button>
    </main>
  );
}
