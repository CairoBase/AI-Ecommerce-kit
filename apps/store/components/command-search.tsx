"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { findAnything, type FoundItem } from "@/lib/admin-actions";

interface Item {
  href: string;
  title: string;
  detail: string;
}

/** A search box over orders, customers, products and admin pages. Opens with Ctrl+K or Command+K. */
export function CommandSearch(props: {
  locale: string;
  label: string;
  hint: string;
  nothing: string;
  pages: { href: string; title: string }[];
  kinds: Record<FoundItem["kind"], string>;
  children: ReactNode;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = useRef("");
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; items: FoundItem[] }>({ query: "", items: [] });
  const [active, setActive] = useState(0);

  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.code !== "KeyK") return;
      event.preventDefault();
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener("keydown", open);
    return () => window.removeEventListener("keydown", open);
  }, []);

  useEffect(() => {
    const text = query.trim();
    latest.current = text;
    if (text === "") return;
    const timer = setTimeout(async () => {
      const items = await findAnything(props.locale, text).catch(() => []);
      // Answers can arrive late, after more was typed.
      if (latest.current === text) setFound({ query: text, items });
    }, 200);
    return () => clearTimeout(timer);
  }, [query, props.locale]);

  const text = query.trim();
  const pages: Item[] = props.pages.filter((p) => p.title.toLowerCase().includes(text.toLowerCase())).map((p) => ({ ...p, detail: "" }));
  const results: Item[] = text ? found.items.map((i) => ({ ...i, detail: [props.kinds[i.kind], i.detail].filter(Boolean).join(" · ") })) : [];
  const items = [...pages, ...results];
  const current = Math.min(active, items.length - 1);

  function go(item: Item | undefined) {
    if (!item) return;
    dialog.current?.close();
    router.push(item.href);
  }

  return (
    <>
      <button type="button" className="search-button" onClick={() => dialog.current?.showModal()}>
        {props.children}
        <span>{props.label}</span>
        <kbd dir="ltr">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="command"
        aria-label={props.label}
        onClose={() => setQuery("")}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        <input
          type="search"
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls="command-results"
          aria-activedescendant={items[current] && `command-${current}`}
          aria-label={props.hint}
          placeholder={props.hint}
          autoComplete="off"
          maxLength={80}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            // Enter also ends a word typed with an input method.
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown") setActive(Math.min(current + 1, items.length - 1));
            else if (event.key === "ArrowUp") setActive(Math.max(current - 1, 0));
            else if (event.key === "Enter") go(items[current]);
            else return;
            event.preventDefault();
          }}
        />
        <ul id="command-results" role="listbox" aria-label={props.label}>
          {items.map((item, index) => (
            <li
              key={item.href}
              id={`command-${index}`}
              role="option"
              aria-selected={index === current}
              onMouseMove={() => setActive(index)}
              onClick={() => go(item)}
            >
              <bdi>{item.title}</bdi>
              {item.detail && <small><bdi>{item.detail}</bdi></small>}
            </li>
          ))}
        </ul>
        {text && found.query === text && items.length === 0 && <p className="empty">{props.nothing}</p>}
      </dialog>
    </>
  );
}
