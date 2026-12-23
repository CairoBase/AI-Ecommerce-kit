import { notFound } from "next/navigation";
import { z } from "zod";
import { getProduct, listCategories } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { ProductFields, VariantFields } from "@/components/admin-fields";
import { saveProduct, saveVariant } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

export default async function EditProductPage({ params }: PageProps<"/[locale]/admin/products/[id]">) {
  const { locale, m, t } = await pageI18n(params);
  await requireAdmin(locale);
  const id = z.uuid().safeParse((await params).id);
  const product = id.success ? await getProduct(db(), { id: id.data }) : null;
  if (!product) notFound();
  return (
    <>
      <h1>{t(product.name)}</h1>
      <ActionForm action={saveProduct.bind(null, locale, product.id)} submit={m.admin.save} success={m.admin.saved}>
        <ProductFields locale={locale} categories={await listCategories(db())} product={product} />
      </ActionForm>
      <h2>{m.admin.variants}</h2>
      {product.variants.map((v) => (
        <ActionForm
          key={v.id}
          className="panel"
          action={saveVariant.bind(null, locale, product.id, v.id)}
          submit={m.admin.save}
          success={m.admin.saved}
        >
          <VariantFields locale={locale} variant={v} />
        </ActionForm>
      ))}
      <details className="panel">
        <summary>{m.admin.addVariant}</summary>
        {/* The key empties the form after a variant is added. */}
        <ActionForm key={product.variants.length} action={saveVariant.bind(null, locale, product.id, null)} submit={m.admin.addVariant}>
          <VariantFields locale={locale} />
        </ActionForm>
      </details>
    </>
  );
}
