"use client";

import { startTransition, useOptimistic, useState } from "react";
import { changeTasks } from "@/lib/admin-actions";
import type { Task } from "@/lib/dashboard";

type Texts = Record<"addTask" | "newTask" | "removeItem" | "clearDone" | "noTasks" | "layoutFailed", string>;

/** Shows each change at once, while it is being saved. */
export function TaskList({ locale, tasks, texts }: { locale: string; tasks: Task[]; texts: Texts }) {
  const [shown, show] = useOptimistic(tasks);
  const [failed, setFailed] = useState(false);

  function change(next: Task[], request: Parameters<typeof changeTasks>[1]) {
    startTransition(async () => {
      show(next);
      try {
        await changeTasks(locale, request);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <>
      {shown.length === 0 && <p className="muted">{texts.noTasks}</p>}
      <ul className="rows">
        {shown.map((task) => (
          <li key={task.id}>
            <label className="check-row">
              <input
                type="checkbox"
                checked={task.done}
                onChange={(event) => {
                  const done = event.target.checked;
                  change(shown.map((t) => (t.id === task.id ? { ...t, done } : t)), { do: "mark", id: task.id, done });
                }}
              />
              <span dir="auto" className={task.done ? "done-item" : undefined}>{task.text}</span>
            </label>
            <button
              type="button"
              className="remove"
              aria-label={texts.removeItem.replace("{name}", task.text)}
              onClick={() => change(shown.filter((t) => t.id !== task.id), { do: "remove", id: task.id })}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <form
        className="add-row"
        onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem("task") as HTMLInputElement;
          const text = input.value.trim();
          input.value = "";
          if (text) change([...shown, { id: `new-${shown.length}`, text, done: false }], { do: "add", text });
        }}
      >
        <input name="task" dir="auto" maxLength={200} aria-label={texts.newTask} placeholder={texts.newTask} autoComplete="off" />
        <button className="button quiet small">{texts.addTask}</button>
      </form>
      {shown.some((t) => t.done) && (
        <button type="button" className="link" onClick={() => change(shown.filter((t) => !t.done), { do: "clear" })}>{texts.clearDone}</button>
      )}
      {failed && <p role="alert" className="error">{texts.layoutFailed}</p>}
    </>
  );
}
