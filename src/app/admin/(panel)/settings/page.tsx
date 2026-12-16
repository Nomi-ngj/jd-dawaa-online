import { getSettings } from "@/lib/settings";
import { getProducts } from "@/lib/queries";
import { PageTitle } from "../../ui";
import { SettingsForm } from "../../SettingsForm";

export const metadata = { title: "Appearance & Settings" };

export default async function SettingsPage() {
  const s = await getSettings(true);
  const products = (await getProducts({ includeInactive: true })).map((p) => ({ slug: p.slug, name: p.name, active: p.active }));
  return (
    <>
      <PageTitle title="Appearance & Settings" sub="Change how the store looks and works. Changes go live as soon as you save." />
      <SettingsForm initial={s} products={products} />
    </>
  );
}
