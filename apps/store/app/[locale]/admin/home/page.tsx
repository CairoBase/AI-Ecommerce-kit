import { isDeepStrictEqual } from "node:util";
import { toLocalTime } from "@kit/core";
import { getHome, listCategories, listHomeVersions } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { HomeEditor } from "@/components/home-editor";
import { cancelScheduledHome, restoreHome } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { homeDraft, liveSections } from "@/lib/home";
import { direction, fill, pageI18n } from "@/lib/i18n";
import store from "@/store.config";

export default async function HomeEditorPage({ params }: PageProps<"/[locale]/admin/home">) {
  const { locale, m, t, date } = await pageI18n(params);
  await requireAdmin(locale);
  const [draft, live, current, versions, categories] = await Promise.all([homeDraft(), liveSections(), getHome(db()), listHomeVersions(db()), listCategories(db())]);
  const texts = m.admin.home;
  const { timeZone } = store.country;
  const restore = (id: string | null) => (
    <ActionForm action={restoreHome.bind(null, locale, id)} submit={texts.restore} buttonClass="button quiet small" confirm={texts.restoreConfirm} />
  );
  return (
    <>
      <h1>{m.admin.homePage}</h1>
      <p>{texts.intro}</p>
      <HomeEditor
        key={draft.origin}
        locale={locale}
        texts={{ ...texts, scheduleHint: fill(texts.scheduleHint, { zone: timeZone }) }}
        languages={store.locales.map((code) => ({ code, dir: direction(code), name: new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code }))}
        categories={categories.map((c) => ({ slug: c.slug, name: t(c.name) }))}
        draft={draft}
        isLive={isDeepStrictEqual(draft.sections, live)}
        earliest={toLocalTime(new Date(), timeZone)}
      />
      <section className="box" style={{ marginBlockStart: "1rem" }}>
        <h2>{texts.history}</h2>
        <ul className="rows">
          {versions.map((v) => (
            <li key={v.id}>
              <span>
                {date(v.publishAt)}{" "}
                {v.scheduled && <span className="status pending">{texts.scheduled}</span>}
                {v.id === current?.id && <span className="status delivered">{texts.live}</span>}
              </span>
              <span className="bar" style={{ margin: 0 }}>
                <a className="button quiet small" href={`/${locale}/preview?version=${v.id}`} target="_blank">{texts.preview}</a>
                {restore(v.id)}
                {v.scheduled && <ActionForm action={cancelScheduledHome.bind(null, locale, v.id)} submit={texts.cancel} buttonClass="button quiet small" />}
              </span>
            </li>
          ))}
          <li>
            <span>{texts.original} {!current && <span className="status delivered">{texts.live}</span>}</span>
            {restore(null)}
          </li>
        </ul>
      </section>
    </>
  );
}
