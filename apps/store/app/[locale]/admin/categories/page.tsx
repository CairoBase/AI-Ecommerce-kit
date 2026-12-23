import { listCategories } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { CategoryFields } from "@/components/admin-fields";
import { removeCategory, saveCategory } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

export default async function CategoriesPage({ params }: PageProps<"/[locale]/admin/categories">) {
  const { locale, m } = await pageI18n(params);
  await requireAdmin(locale);
  const categories = await listCategories(db());
  return (
    <>
      <h1>{m.categories}</h1>
      {categories.map((c) => (
        <section key={c.id} className="panel">
          <ActionForm action={saveCategory.bind(null, locale, c.id)} submit={m.admin.save} success={m.admin.saved}>
            <CategoryFields locale={locale} category={c} />
          </ActionForm>
          <ActionForm action={removeCategory.bind(null, locale, c.id)} submit={m.admin.delete} buttonClass="link" confirm={m.admin.confirmFinal} />
        </section>
      ))}
      <section className="panel">
        <h2>{m.admin.newCategory}</h2>
        {/* The key empties the form after a category is added. */}
        <ActionForm key={categories.length} action={saveCategory.bind(null, locale, null)} submit={m.admin.newCategory}>
          <CategoryFields locale={locale} />
        </ActionForm>
      </section>
    </>
  );
}
