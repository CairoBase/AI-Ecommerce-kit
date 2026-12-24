"use client";

import { startTransition, useOptimistic, useRef, useState, type ReactNode } from "react";
import { saveDashboard } from "@/lib/admin-actions";
import { groups, MAX_WIDGETS, periods, sizes, widgetInfo, widgets, type Days, type Placed, type Size, type Widget } from "@/lib/dashboard";
import type { Messages } from "@kit/locales/en";

type Admin = Messages["admin"];
type Texts = Pick<
  Admin,
  | "customize" | "done" | "addWidget" | "standardLayout" | "standardConfirm" | "noWidgets" | "emptyDashboard" | "drag" | "size" | "removeWidget"
  | "duplicateWidget" | "pagePeriod" | "period" | "layoutFailed" | "moveUp" | "moveDown" | "all" | "quickSearch" | "sizes" | "groups" | "hints"
>;

/** The widgets, and the tools to add, move, resize and remove them. The server draws what is inside each one. */
export function DashboardGrid(props: {
  locale: string;
  layout: Placed[];
  /** Content by widget id. */
  views: Record<string, ReactNode>;
  names: Record<Widget, string>;
  dayNames: Record<Days, string>;
  texts: Texts;
  title: ReactNode;
}) {
  const { locale, views, names, texts } = props;
  const [items, showItems] = useOptimistic(props.layout);
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dragged, setDragged] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<(typeof groups)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  function save(next: Placed[] | null) {
    startTransition(async () => {
      if (next) showItems(next);
      try {
        await saveDashboard(locale, next);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    });
  }

  function move(from: number, to: number) {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    save(next);
  }

  const update = (id: string, change: Partial<Placed>) => save(items.map((item) => (item.id === id ? { ...item, ...change } : item)));
  const full = items.length >= MAX_WIDGETS;
  const words = query.trim().toLowerCase();
  const offered = widgets.filter(
    (type) => (!group || widgetInfo[type].group === group) && `${names[type]} ${texts.hints[type]}`.toLowerCase().includes(words),
  );

  return (
    <>
      <div className="head">
        {props.title}
        <div className="bar">
          {editing && (
            <button type="button" className="button quiet small" onClick={() => window.confirm(texts.standardConfirm) && save(null)}>{texts.standardLayout}</button>
          )}
          <button type="button" className="button quiet small" aria-pressed={editing} onClick={() => setEditing(!editing)}>{editing ? texts.done : texts.customize}</button>
          <button type="button" className="button small" disabled={full} onClick={() => dialog.current?.showModal()}>+ {texts.addWidget}</button>
        </div>
      </div>
      {failed && <p role="alert" className="error">{texts.layoutFailed}</p>}
      {items.length === 0 && <p className="empty">{texts.emptyDashboard}</p>}
      <div className={`dashboard${editing ? " editing" : ""}${dragged ? " dragging" : ""}`}>
        {items.map((item, index) => (
          <div
            key={item.id}
            className={`widget ${item.size}${item.id === dragged ? " dragged" : ""}${item.id === target && item.id !== dragged ? " target" : ""}`}
            onDragOver={(event) => {
              if (dragged === null) return;
              event.preventDefault();
              setTarget(item.id);
            }}
            onDrop={(event) => {
              const from = items.findIndex((i) => i.id === dragged);
              if (from === -1) return;
              event.preventDefault();
              if (from !== index) move(from, index);
            }}
          >
            {editing && (
              <div className="widget-tools" role="group" aria-label={names[item.type]}>
                <span
                  className="handle"
                  draggable
                  title={texts.drag}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", names[item.type]);
                    event.dataTransfer.setDragImage(event.currentTarget.closest(".widget")!, 20, 20);
                    setDragged(item.id);
                  }}
                  onDragEnd={() => {
                    setDragged(null);
                    setTarget(null);
                  }}
                >
                  <span aria-hidden="true">⠿</span> {names[item.type]}
                </span>
                <button type="button" disabled={index === 0} aria-label={`${texts.moveUp}: ${names[item.type]}`} onClick={() => move(index, index - 1)}>↑</button>
                <button type="button" disabled={index === items.length - 1} aria-label={`${texts.moveDown}: ${names[item.type]}`} onClick={() => move(index, index + 1)}>↓</button>
                <select aria-label={texts.size} value={item.size} onChange={(event) => update(item.id, { size: event.target.value as Size })}>
                  {sizes.map((size) => <option key={size} value={size}>{texts.sizes[size]}</option>)}
                </select>
                {widgetInfo[item.type].period && (
                  <select
                    aria-label={texts.period}
                    value={item.days ?? ""}
                    onChange={(event) => update(item.id, { days: periods.find((days) => String(days) === event.target.value) })}
                  >
                    <option value="">{texts.pagePeriod}</option>
                    {periods.map((days) => <option key={days} value={days}>{props.dayNames[days]}</option>)}
                  </select>
                )}
                {widgetInfo[item.type].period && (
                  <button type="button" disabled={full} onClick={() => save(items.toSpliced(index + 1, 0, { ...item, id: crypto.randomUUID() }))}>{texts.duplicateWidget}</button>
                )}
                <button type="button" onClick={() => save(items.toSpliced(index, 1))}>{texts.removeWidget}</button>
              </div>
            )}
            {views[item.id] ?? <section className="box" aria-busy="true"><h2>{names[item.type]}</h2></section>}
          </div>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="command picker"
        aria-label={texts.addWidget}
        onClose={() => setQuery("")}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        <div className="head">
          <h2>{texts.addWidget}</h2>
          <button type="button" className="link" onClick={() => dialog.current?.close()}>{texts.done}</button>
        </div>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={texts.quickSearch} placeholder={texts.quickSearch} autoComplete="off" />
        <div className="chips">
          <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)}>{texts.all}</button>
          {groups.map((name) => <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)}>{texts.groups[name]}</button>)}
        </div>
        <div className="offers">
          {offered.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                // First, where it can be seen at once.
                save([{ id: crypto.randomUUID(), type, size: widgetInfo[type].size }, ...items]);
                dialog.current?.close();
              }}
            >
              <b>{names[type]}</b>
              <small>{texts.hints[type]}</small>
            </button>
          ))}
        </div>
        {offered.length === 0 && <p className="empty">{texts.noWidgets}</p>}
      </dialog>
    </>
  );
}
