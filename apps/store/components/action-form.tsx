"use client";

import { startTransition, useActionState, useEffect, type ReactNode } from "react";
import type { FormState } from "@/lib/actions";

/** A form that keeps what was typed when the server reports an error. */
export function ActionForm(props: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  /** Leave out when the form has its own buttons. Their name and value are sent too. */
  submit?: string;
  success?: ReactNode;
  disabled?: boolean;
  className?: string;
  buttonClass?: string;
  /** Asks this question before sending, for steps that cannot be undone. */
  confirm?: string;
  children?: ReactNode;
}) {
  const [state, run, pending] = useActionState(props.action, {});
  // For browsers that do not report cookie changes to CartCount.
  useEffect(() => void window.dispatchEvent(new Event("cart")), [state]);
  return (
    <form
      className={props.className}
      onSubmit={(event) => {
        event.preventDefault();
        if (props.confirm && !window.confirm(props.confirm)) return;
        const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        startTransition(() => run(form));
      }}
    >
      {props.children}
      {props.submit && (
        <button className={props.buttonClass ?? "button"} disabled={pending || props.disabled}>
          {props.submit}
        </button>
      )}
      <p role="status" className={state.error ? "message error" : "message"}>
        {!pending && (state.error ?? state.message ?? (state.ok ? props.success : null))}
      </p>
    </form>
  );
}
