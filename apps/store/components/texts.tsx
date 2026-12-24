"use client";

import { createContext, use, type ReactNode } from "react";

/** The few texts the error pages need, so browsers do not download every translation. */
export interface Texts {
  locale: string;
  notFound: string;
  notFoundHint: string;
  continueShopping: string;
  somethingWrong: string;
  tryAgain: string;
}

const Context = createContext<Texts | null>(null);

export function TextsProvider({ value, children }: { value: Texts; children: ReactNode }) {
  return <Context value={value}>{children}</Context>;
}

export function useTexts(): Texts {
  return use(Context)!;
}
