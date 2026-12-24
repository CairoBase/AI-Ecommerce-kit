"use client";

import { useEffect, useRef, useState } from "react";
import type { HomeSection, Text } from "@kit/core";
import { publishDraft, saveHomeDraft, uploadPicture, type HomeResult } from "@/lib/admin-actions";
import type { Messages } from "@kit/locales/en";

type Texts = Messages["admin"]["home"];
interface Language {
  code: string;
  dir: string;
  name: string;
}
interface Item {
  id: number;
  section: HomeSection;
}

const DESKTOP_WIDTH = 1280;
const types = ["hero", "categories", "products", "banner"] as const;

function TextFields({ label, hint, value, languages, long, onChange }: {
  label: string;
  hint?: string;
  value: Text | undefined;
  languages: Language[];
  long?: boolean;
  onChange: (value: Text) => void;
}) {
  return languages.map(({ code, dir, name }) => {
    const Input = long ? "textarea" : "input";
    return (
      <label key={code}>
        {label} ({name})
        <Input dir={dir} maxLength={long ? 500 : 100} value={value?.[code] ?? ""} onChange={(event) => onChange({ ...value, [code]: event.target.value })} />
        {hint && <small>{hint}</small>}
      </label>
    );
  });
}

function PictureField({ locale, value, texts, onChange }: { locale: string; value?: string; texts: Texts; onChange: (value?: string) => void }) {
  const [state, setState] = useState<"" | "busy" | "failed">("");
  async function upload(file: File | undefined) {
    if (!file) return;
    setState("busy");
    const form = new FormData();
    form.set("upload", file);
    const link = await uploadPicture(locale, form).catch(() => null);
    setState(link ? "" : "failed");
    if (link) onChange(link);
  }
  return (
    <div>
      <label>
        {texts.picture}
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={state === "busy"} onChange={(event) => upload(event.target.files?.[0])} />
      </label>
      <small role="status" className={state === "failed" ? "error" : undefined}>{state === "failed" ? texts.uploadFailed : state === "busy" ? texts.saving : ""}</small>
      {value && (
        <>
          <img src={value} alt="" />
          <button type="button" className="link" onClick={() => onChange(undefined)}>{texts.removePicture}</button>
        </>
      )}
    </div>
  );
}

function Fields({ section, onChange, ...props }: {
  section: HomeSection;
  onChange: (section: HomeSection) => void;
  locale: string;
  texts: Texts;
  languages: Language[];
  categories: { slug: string; name: string }[];
}) {
  const { texts, languages, locale } = props;
  if (section.type === "categories") return null;
  const title = (
    <TextFields
      label={texts.title}
      hint={section.type === "banner" ? undefined : texts.automatic}
      languages={languages}
      value={section.title}
      onChange={(value) => onChange({ ...section, title: value })}
    />
  );
  if (section.type === "products")
    return (
      <>
        {title}
        <label>
          {texts.category}
          <select value={section.category ?? ""} onChange={(event) => onChange({ ...section, category: event.target.value || undefined })}>
            <option value="">{texts.any}</option>
            {props.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label>
          {texts.limit}
          <select value={section.limit ?? 8} onChange={(event) => onChange({ ...section, limit: Number(event.target.value) })}>
            {[...new Set([4, 8, 12, 16, 24, section.limit ?? 8])].sort((a, b) => a - b).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={section.sale ?? false} onChange={(event) => onChange({ ...section, sale: event.target.checked || undefined })} />
          {texts.saleOnly}
        </label>
      </>
    );
  const link = section.type === "banner" ? (section.link ?? { href: "", label: {} }) : null;
  return (
    <>
      {title}
      <TextFields label={texts.text} long languages={languages} value={section.text} onChange={(value) => onChange({ ...section, text: value })} />
      <PictureField locale={locale} texts={texts} value={section.image} onChange={(image) => onChange({ ...section, image })} />
      {section.type === "banner" && link && (
        <>
          <label>
            {texts.link}
            <input dir="ltr" maxLength={500} value={link.href} onChange={(event) => onChange({ ...section, link: { ...link, href: event.target.value } })} />
            <small>{texts.linkHint}</small>
          </label>
          {link.href && (
            <TextFields label={texts.linkLabel} languages={languages} value={link.label} onChange={(label) => onChange({ ...section, link: { ...link, label } })} />
          )}
        </>
      )}
    </>
  );
}

function Preview({ locale, languages, texts, version }: { locale: string; languages: Language[]; texts: Texts; version: number }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [phone, setPhone] = useState(false);
  const [language, setLanguage] = useState(locale);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const src = `/${language}/preview`;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => entry && setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // Reloading keeps the scroll position.
    if (version > 0) frame.current?.contentWindow?.location.reload();
  }, [version]);

  const scale = Math.min(1, size.width / DESKTOP_WIDTH) || 1;
  return (
    <div className="editor-preview">
      <div className="bar">
        <div className="segments" role="group" aria-label={texts.preview}>
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>{texts.computer}</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>{texts.phone}</button>
        </div>
        {languages.length > 1 && (
          <div className="segments" role="group">
            {languages.map((l) => <button key={l.code} type="button" aria-pressed={l.code === language} onClick={() => setLanguage(l.code)}>{l.name}</button>)}
          </div>
        )}
      </div>
      {/* Left to right, so the shrunken page always starts at the same corner. */}
      <div className="preview-frame" dir="ltr" ref={box}>
        <iframe
          key={src}
          ref={frame}
          src={src}
          title={texts.preview}
          className={phone ? "phone" : undefined}
          style={phone ? undefined : { width: size.width / scale, height: size.height / scale, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}

/** Edits the home page draft. Every change is saved after a short pause, then shown in the preview. */
export function HomeEditor(props: {
  locale: string;
  texts: Texts;
  languages: Language[];
  categories: { slug: string; name: string }[];
  draft: { sections: HomeSection[]; origin: string; revision: number };
  isLive: boolean;
  /** The current store time, in the form datetime-local inputs use. */
  earliest: string;
}) {
  const { locale, texts, draft } = props;
  const [items, setItems] = useState<Item[]>(() => draft.sections.map((section, id) => ({ id, section })));
  const [open, setOpen] = useState<number | null>(null);
  const [status, setStatus] = useState({ text: props.isLive ? texts.sameAsLive : texts.saved, failed: false });
  const [version, setVersion] = useState(0);
  const [at, setAt] = useState("");
  const [busy, setBusy] = useState(false);
  const latest = useRef(items);
  const nextId = useRef(items.length);
  const revision = useRef(draft.revision);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const queue = useRef(Promise.resolve());

  useEffect(() => () => clearTimeout(timer.current), []);

  /** Runs one request at a time, because each needs the revision returned by the one before. */
  function send(request: (sections: HomeSection[], revision: number) => Promise<HomeResult>, done: string) {
    clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      try {
        const result = await request(latest.current.map((i) => i.section), revision.current);
        if ("error" in result) return setStatus({ text: result.error, failed: true });
        revision.current = result.revision;
        setStatus({ text: done, failed: false });
        setVersion((v) => v + 1);
      } catch {
        setStatus({ text: texts.failed, failed: true });
      }
    });
    return queue.current;
  }

  function change(next: Item[]) {
    latest.current = next;
    setItems(next);
    setStatus({ text: texts.saving, failed: false });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => send((sections, rev) => saveHomeDraft(locale, sections, draft.origin, rev), texts.saved), 600);
  }

  async function publish(time: string | null) {
    setBusy(true);
    setStatus({ text: texts.saving, failed: false });
    await send((sections, rev) => publishDraft(locale, sections, draft.origin, rev, time), time ? texts.scheduled : texts.published);
    setBusy(false);
  }

  function insert(section: HomeSection, index: number) {
    const id = nextId.current++;
    change(items.toSpliced(index, 0, { id, section }));
    setOpen(id);
  }

  function move(index: number, by: number) {
    const next = [...items];
    next.splice(index + by, 0, ...next.splice(index, 1));
    change(next);
  }

  return (
    <div className="editor">
      <div className="editor-side">
        <div className="box">
          <p role="status" className={status.failed ? "error" : "muted"} style={{ marginBlockStart: 0 }}>{status.text}</p>
          <button type="button" className="button" disabled={busy} onClick={() => publish(null)}>{texts.publish}</button>
          <details>
            <summary>{texts.schedule}</summary>
            <label>
              {texts.scheduleFor}
              <input type="datetime-local" min={props.earliest} value={at} onChange={(event) => setAt(event.target.value)} />
              <small>{texts.scheduleHint}</small>
            </label>
            <button type="button" className="button quiet" disabled={busy || !at} onClick={() => publish(at)}>{texts.schedule}</button>
          </details>
        </div>
        <h2>{texts.sections}</h2>
        <div className="bar">
          <select
            aria-label={texts.add}
            value=""
            onChange={(event) => {
              const type = types.find((name) => name === event.target.value);
              if (type) insert(type === "banner" ? { type, title: {} } : { type }, items.length);
            }}
          >
            <option value="">+ {texts.add}</option>
            {types.map((type) => <option key={type} value={type}>{texts[type]}</option>)}
          </select>
        </div>
        {items.length === 0 && <p className="muted">{texts.empty}</p>}
        {items.map(({ id, section }, index) => {
          const update = (next: HomeSection) => change(items.with(index, { id, section: next }));
          const title = "title" in section && section.title ? section.title[locale] : "";
          return (
            <details
              key={id}
              className={section.hidden ? "section-item off" : "section-item"}
              open={open === id}
              onToggle={(event) => {
                // Read now: React clears the event before the state update runs.
                const isOpen = event.currentTarget.open;
                setOpen((now) => (isOpen ? id : now === id ? null : now));
              }}
            >
              <summary>{texts[section.type]}{title && <small>{title}</small>}</summary>
              <div className="section-body">
                <Fields section={section} onChange={update} locale={locale} texts={texts} languages={props.languages} categories={props.categories} />
                <div className="section-tools">
                  {index > 0 && <button type="button" className="link" onClick={() => move(index, -1)}>{texts.up}</button>}
                  {index < items.length - 1 && <button type="button" className="link" onClick={() => move(index, 1)}>{texts.down}</button>}
                  <button type="button" className="link" onClick={() => insert(structuredClone(section), index + 1)}>{texts.duplicate}</button>
                  <button type="button" className="link" onClick={() => update({ ...section, hidden: section.hidden ? undefined : true })}>{section.hidden ? texts.show : texts.hide}</button>
                  <button type="button" className="link" onClick={() => change(items.toSpliced(index, 1))}>{texts.remove}</button>
                </div>
              </div>
            </details>
          );
        })}
      </div>
      <Preview locale={locale} languages={props.languages} texts={texts} version={version} />
    </div>
  );
}
