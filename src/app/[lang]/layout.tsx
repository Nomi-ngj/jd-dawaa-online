import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { getSettings } from "@/lib/settings";
import { getDict, getLiveLanguages, langInfo } from "@/lib/i18n/server";
import { HtmlShell } from "@/components/HtmlShell";
import { I18nProvider } from "@/components/I18nProvider";

type P = { params: Promise<{ lang: string }> };

export async function generateStaticParams() {
  return (await getLiveLanguages()).map((l) => ({ lang: l.code }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const all = await getLiveLanguages();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: "JD Dawaa Online", template: "%s | JD Dawaa Online" },
    openGraph: { siteName: "JD Dawaa Online", type: "website", locale: lang, images: ["/images/jd-hero-oils-lineup.jpg"] },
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
