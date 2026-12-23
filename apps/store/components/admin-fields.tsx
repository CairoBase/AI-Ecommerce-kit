import { toMajor } from "@kit/core";
import type { CategoryInput, Product, Variant } from "@kit/db";
import { direction, fill, i18n } from "@/lib/i18n";
import store from "@/store.config";

function languageName(code: string, locale: string) {
  return new Intl.DisplayNames([locale], { type: "language" }).of(code);
}

export function CategoryFields({ locale, category }: { locale: string; category?: CategoryInput }) {
  const { m } = i18n(locale);
  return (
    <div className="fields">
      {store.locales.map((l) => (
        <label key={l}>
          {m.admin.name} ({languageName(l, locale)})
          <input name={`name.${l}`} dir={direction(l)} required maxLength={100} defaultValue={category?.name[l]} />
        </label>
      ))}
      <label>
        {m.admin.slug}
        <input name="slug" dir="ltr" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} defaultValue={category?.slug} />
        <small>{m.admin.slugHint}</small>
      </label>
    </div>
  );
}

export function ProductFields({ locale, categories, product }: {
  locale: string;
  categories: { id: string; slug: string; name: Record<string, string> }[];
  product?: Product;
}) {
  const { m, t } = i18n(locale);
  return (
    <>
      <div className="fields">
        {store.locales.map((l) => (
          <label key={l}>
            {m.admin.name} ({languageName(l, locale)})
            <input name={`name.${l}`} dir={direction(l)} required maxLength={200} defaultValue={product?.name[l]} />
          </label>
        ))}
        {store.locales.map((l) => (
          <label key={l}>
            {m.admin.description} ({languageName(l, locale)})
            <textarea name={`description.${l}`} dir={direction(l)} required maxLength={5000} defaultValue={product?.description[l]} />
          </label>
        ))}
        <label>
          {m.admin.slug}
          <input name="slug" dir="ltr" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} defaultValue={product?.slug} />
          <small>{m.admin.slugHint}</small>
        </label>
        <label>
          {m.admin.category}
          <select name="categoryId" required defaultValue={product?.categoryId}>
            {categories.map((c) => <option key={c.id} value={c.id}>{t(c.name)}</option>)}
          </select>
        </label>
        <label>
          {m.admin.image}
          {/* The keys show the new link, and forget the chosen file, after an upload is saved. */}
          <input key={product?.imageUrl} name="imageUrl" dir="ltr" defaultValue={product?.imageUrl ?? ""} />
          <small>{m.admin.imageHint}</small>
        </label>
        <label>
          {m.admin.upload}
          <input key={product?.imageUrl} type="file" name="upload" accept="image/jpeg,image/png,image/webp" />
          <small>{m.admin.uploadHint}</small>
        </label>
        {store.business.attributes.map((a) => (
          <label key={a.key}>
            {t(a.label)}
            <input name={`attr.${a.key}`} dir="auto" required={a.required} inputMode={a.inputMode} maxLength={300} defaultValue={product?.attributes[a.key]} />
          </label>
        ))}
      </div>
      <label className="choice" style={{ marginBottom: "1.25rem" }}>
        <input type="checkbox" name="active" defaultChecked={product?.active ?? true} />
        <span>{m.admin.active}</span>
      </label>
    </>
  );
}

export function VariantFields({ locale, variant }: { locale: string; variant?: Variant }) {
  const { m, taxName } = i18n(locale);
  const { currency } = store.country;
  return (
    <div className="fields">
      {/* Lets the server apply the difference, so orders placed meanwhile still count. */}
      {variant && <input type="hidden" name="shownStock" value={variant.stock} />}
      {store.locales.map((l) => (
        <label key={l}>
          {m.admin.label} ({languageName(l, locale)})
          <input name={`label.${l}`} dir={direction(l)} required maxLength={100} defaultValue={variant?.label[l]} />
        </label>
      ))}
      <label>
        SKU
        <input name="sku" dir="ltr" required maxLength={64} defaultValue={variant?.sku} />
      </label>
      <label>
        {m.admin.price}
        <input name="price" dir="ltr" inputMode="decimal" required defaultValue={variant && toMajor(variant.price, currency)} />
        <small>{fill(m.admin.priceHint, { tax: taxName, currency: currency.code })}</small>
      </label>
      <label>
        {m.admin.comparePrice} ({m.optional})
        <input
          name="compareAtPrice"
          dir="ltr"
          inputMode="decimal"
          defaultValue={variant?.compareAtPrice ? toMajor(variant.compareAtPrice, currency) : undefined}
        />
        <small>{m.admin.comparePriceHint}</small>
      </label>
      <label>
        {m.admin.stock}
        {/* The key shows the new stock if an order changed it since the page loaded. */}
        <input key={variant?.stock} name="stock" dir="ltr" inputMode="numeric" required defaultValue={variant?.stock} />
      </label>
    </div>
  );
}
