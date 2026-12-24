"use client";

import { useState } from "react";

/** Checkboxes with buttons to reorder them. The checked ones are sent as "widget", in order. */
export function DashboardEditor({ items, up, down }: { items: { id: string; label: string; shown: boolean }[]; up: string; down: string }) {
  const [order, setOrder] = useState(items);
  function move(index: number, by: number) {
    const next = [...order];
    next.splice(index + by, 0, ...next.splice(index, 1));
    setOrder(next);
  }
  return (
    <ul className="rows">
      {order.map((item, index) => (
        <li key={item.id}>
          <label className="check-row">
            <input type="checkbox" name="widget" value={item.id} defaultChecked={item.shown} />
            {item.label}
          </label>
          <span>
            <button type="button" className="button quiet small" disabled={index === 0} aria-label={`${up}: ${item.label}`} onClick={() => move(index, -1)}>↑</button>{" "}
            <button type="button" className="button quiet small" disabled={index === order.length - 1} aria-label={`${down}: ${item.label}`} onClick={() => move(index, 1)}>↓</button>
          </span>
        </li>
      ))}
    </ul>
  );
}
