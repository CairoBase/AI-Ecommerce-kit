import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { login } from "@/lib/admin-actions";
import { isAdmin } from "@/lib/auth";
import { pageI18n } from "@/lib/i18n";

export default async function LoginPage({ params }: PageProps<"/[locale]/admin/login">) {
  const { locale, m } = await pageI18n(params);
  if (await isAdmin()) redirect(`/${locale}/admin`);
  return (
    <>
      <h1>{m.admin.signIn}</h1>
      <ActionForm action={login.bind(null, locale)} submit={m.admin.signIn} className="narrow">
        <label>
          {m.admin.password}
          <input type="password" name="password" dir="ltr" autoComplete="current-password" required />
        </label>
      </ActionForm>
    </>
  );
}
