import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getProducts } from "@/lib/queries";
import { PageTitle } from "../../ui";
import { SettingsForm } from "../../SettingsForm";
import { siteImages } from "@/lib/site-images";

export const metadata = { title: "Appearance & Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const s = await getSettings(true); // fresh, not cached
  const products = (await getProducts({ includeInactive: true })).map((p) => ({ slug: p.slug, name: p.name, active: p.active, category: p.category }));
  return (
    <>
      <PageTitle title="Appearance & Settings" sub="Change how the store looks and works. Changes go live as soon as you save. Texts typed here are in English; other languages are in Translations." />
      <SettingsForm initial={s} products={products} images={await siteImages()} />
    </>
  );
}
