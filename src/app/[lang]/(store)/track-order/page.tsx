import { TrackForm } from "@/components/Tracking";
import { getT } from "@/lib/i18n/server";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<{ no?: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "track_order", "/track-order");
}

export default async function TrackPage({ params, searchParams }: P) {
  const { lang } = await params;
  const { no } = await searchParams;
  const t = await getT(lang);
  return (
    <div className="container-site section max-w-4xl pt-12">
      <h1 className="text-h1 mb-2">{t("track_your_order")}</h1>
      <p className="mb-8 text-ink-500">{t("track_intro")}</p>
      <TrackForm initialNo={no} />
    </div>
  );
}
