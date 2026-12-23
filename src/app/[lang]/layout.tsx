import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";
import { getDict, getLiveLanguages, getT, langInfo } from "@/lib/i18n/server";
import { HtmlShell } from "@/components/HtmlShell";
import { I18nProvider } from "@/components/I18nProvider";

type P = { params: Promise<{ lang: string }> };

export async function generateStaticParams() {
  return (await getLiveLanguages()).map((l) => ({ lang: l.code }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const all = await getLiveLanguages();
  const s = await getSettings();
  const brand = (await getT(lang))("brand_name");
  return {
    metadataBase: new URL(siteUrl(s)),
    title: { default: brand, template: `%s | ${brand}` },
    applicationName: brand,
    openGraph: { siteName: brand, type: "website", locale: lang, images: [s.seo.shareImage || "/images/jd-hero-oils-lineup.jpg"] },
    twitter: { card: "summary_large_image" },
    robots: s.seo.indexing ? { index: true, follow: true } : { index: false, follow: false },
    alternates: { languages: Object.fromEntries(all.map((l) => [l.code, `/${l.code}`])) },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return {
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: s.theme.bg },
      { media: "(prefers-color-scheme: dark)", color: s.theme.dark.bg },
    ],
  };
}

export default async function LangLayout({ children, params }: P & { children: React.ReactNode }) {
  const { lang } = await params;
  const info = await langInfo(lang);
  if (!info) notFound();
  const settings = await getSettings();
  const langs = (await getLiveLanguages()).map((l) => ({ code: l.code, name: l.name, dir: l.dir }));
  const { client } = await getDict(lang);
  return (
    <HtmlShell settings={settings} lang={lang} dir={info.dir} langFonts={{ heading: info.headingFont, body: info.bodyFont }}>
      <I18nProvider lang={lang} dir={info.dir} langs={langs} dict={client}>
        {children}
      </I18nProvider>
    </HtmlShell>
  );
}
