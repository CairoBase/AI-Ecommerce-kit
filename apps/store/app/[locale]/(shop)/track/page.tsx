import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { trackOrder } from "@/lib/actions";
import { pageI18n } from "@/lib/i18n";
import store from "@/store.config";

export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/track">): Promise<Metadata> {
  return { title: (await pageI18n(params)).m.trackOrder };
}

export default async function TrackPage({ params }: PageProps<"/[locale]/track">) {
  const { locale, m, t } = await pageI18n(params);
  return (
    <>
      <h1>{m.trackOrder}</h1>
      <p>{m.trackIntro}</p>
      <ActionForm action={trackOrder.bind(null, locale)} submit={m.findOrder} className="narrow">
        <label>
          {m.orderNumberLabel}
          <input name="number" dir="ltr" inputMode="numeric" required maxLength={9} />
        </label>
        <label>
          {t(store.country.phone.label)}
          <input name="phone" type="tel" dir="ltr" autoComplete="tel" required placeholder={store.country.phone.placeholder} />
        </label>
      </ActionForm>
    </>
  );
}
