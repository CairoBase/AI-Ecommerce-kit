"use client";

import Form from "next/form";
import type { ReactNode } from "react";

/** Applies its choices as soon as they change. Without JavaScript, the button does it. */
export function Filters({ action, submit, children }: { action: string; submit: string; children: ReactNode }) {
  return (
    <Form action={action} className="filters" scroll={false} onChange={(event) => event.currentTarget.requestSubmit()}>
      {children}
      <noscript>
        <button className="button quiet">{submit}</button>
      </noscript>
    </Form>
  );
}
