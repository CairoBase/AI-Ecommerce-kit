"use client";

import { useSyncExternalStore } from "react";

const read = () => Number(/(?:^|; )cart-count=(\d+)/.exec(document.cookie)?.[1] ?? 0);

function subscribe(update: () => void) {
  // Returning to a page kept by the browser, or changing the cart in another tab.
  const events = ["cart", "pageshow", "focus"];
  events.forEach((name) => window.addEventListener(name, update));
  const store = (window as { cookieStore?: EventTarget }).cookieStore;
  store?.addEventListener("change", update);
  return () => {
    events.forEach((name) => window.removeEventListener(name, update));
    store?.removeEventListener("change", update);
  };
}

export function CartCount() {
  return <span className="count">{useSyncExternalStore(subscribe, read, () => 0)}</span>;
}
