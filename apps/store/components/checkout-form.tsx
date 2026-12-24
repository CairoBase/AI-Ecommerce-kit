"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { calculateTotals } from "@kit/core";
import { submitOrder } from "@/lib/actions";
import { i18n } from "@/lib/i18n";
import store from "@/store.config";
import { TotalsList } from "./totals";

export function CheckoutForm(props: {
  locale: string;
  checkoutKey: string;
  subtotal: number;
  lines: { id: string; name: string; label: string; quantity: number; total: number }[];
}) {
  const { m, t, money } = i18n(props.locale);
  const { country, payments, shipping } = store;
  // Kept for the life of the form, so a second click cannot create a second order.
  const [checkoutKey] = useState(props.checkoutKey);
  const [state, run, pending] = useActionState(submitOrder, {});
  const [region, setRegion] = useState("");
  const [paymentId, setPaymentId] = useState(payments[0]!.id);

  // The first problem may be off screen, so take the customer to it.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.fields?.length) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  useEffect(() => {
    fetch(`/${props.locale}/checkout/started`, { method: "POST", keepalive: true }).catch(() => {});
  }, [props.locale]);

  const payment = payments.find((p) => p.id === paymentId)!;
  const quote = region ? shipping.quote({ regionCode: region, subtotal: props.subtotal }) : null;
  const totals =
    quote === null
      ? null
      : calculateTotals({
          lines: [{ unitPrice: props.subtotal, quantity: 1 }],
          shipping: quote,
          paymentFee: payment.fee,
          taxRateBps: country.tax.rateBps,
        });
  const tooLarge = (p: typeof payment) => p.maxTotal !== undefined && (totals?.total ?? props.subtotal) > p.maxTotal;

  const invalid = (name: string) => state.fields?.includes(name) || undefined;
  const problem = (name: string) => invalid(name) && <small className="error" id={`${name}-error`}>{m.checkField}</small>;

  return (
    <form
      ref={formRef}
      className="checkout"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => run(form));
      }}
    >
      <input type="hidden" name="locale" value={props.locale} />
      <input type="hidden" name="checkoutKey" value={checkoutKey} />
      <input type="hidden" name="expectedTotal" value={totals?.total ?? 0} />
      <div>
        <fieldset>
          <legend>{m.contact}</legend>
          <label>
            {m.fullName}
            <input name="name" autoComplete="name" required minLength={2} maxLength={100} aria-invalid={invalid("name")} />
            {problem("name")}
          </label>
          <label>
            {t(country.phone.label)}
            <input
              name="phone"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              required
              placeholder={country.phone.placeholder}
              aria-invalid={invalid("phone")}
            />
            {problem("phone")}
          </label>
        </fieldset>
        <fieldset>
          <legend>{m.deliveryAddress}</legend>
          <label>
            {t(country.regionLabel)}
            <select name="region" required value={region} onChange={(e) => setRegion(e.target.value)} aria-invalid={invalid("region")}>
              <option value="">{m.choose}</option>
              {country.regions.map((r) => (
                <option key={r.code} value={r.code}>
                  {t(r.name)}
                </option>
              ))}
            </select>
            {region && quote === null && <small className="error">{m.errors.REGION_NOT_SERVED}</small>}
          </label>
          {country.addressFields.map((field) => {
            const name = `address.${field.key}`;
            return (
              <label key={field.key}>
                {t(field.label)}{!field.required && ` (${m.optional})`}
                <input
                  name={name}
                  required={field.required}
                  maxLength={300}
                  inputMode={field.inputMode}
                  dir={field.pattern ? "ltr" : "auto"}
                  aria-invalid={invalid(name)}
                />
                {field.hint && <small>{t(field.hint)}</small>}
                {problem(name)}
              </label>
            );
          })}
          <label>
            {m.noteForCourier} ({m.optional})
            <textarea name="note" rows={2} maxLength={300} />
          </label>
        </fieldset>
        <fieldset>
          <legend>{m.payment}</legend>
          {payments.map((p) => (
            <label key={p.id} className="choice">
              <input
                type="radio"
                name="payment"
                value={p.id}
                checked={p.id === paymentId}
                disabled={tooLarge(p)}
                onChange={() => setPaymentId(p.id)}
              />
              <span>
                <b>{t(p.name)}</b> {p.fee > 0 && `(+${money(p.fee)})`}
                <small>{tooLarge(p) ? m.notForThisTotal : t(p.description)}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <aside className="summary">
        <h2>{m.orderSummary}</h2>
        <ul className="mini-lines">
          {props.lines.map((l) => (
            <li key={l.id}>
              <span>{l.name}<small>{l.label} · <bdi>× {l.quantity}</bdi></small></span>
              <span className="price">{money(l.total)}</span>
            </li>
          ))}
        </ul>
        {totals ? <TotalsList totals={totals} locale={props.locale} /> : <p>{m.shippingLater}</p>}
        <button className="button" disabled={pending || !totals || tooLarge(payment)}>
          {pending ? m.placingOrder : m.placeOrder}
        </button>
        <p role="alert" className="message error">
          {!pending && state.error}
        </p>
      </aside>
    </form>
  );
}
