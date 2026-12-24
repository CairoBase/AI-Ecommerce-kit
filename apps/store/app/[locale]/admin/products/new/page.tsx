import { listCategories } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { ProductFields, VariantFields } from "@/components/admin-fields";
import { saveProduct } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

export default async function NewProductPage({ params }: PageProps<"/[locale]/admin/products/new">) {
  const { locale, m } = await pageI18n(params);
  await requireAdmin(locale);
  return (
    <>
      <h1>{m.admin.newProduct}</h1>
      <ActionForm className="panel" action={saveProduct.bind(null, locale, null)} submit={m.admin.save}>
        <ProductFields locale={locale} categories={await listCategories(db())} />
        <VariantFields locale={locale} />
      </ActionForm>
    </>
  );
}
