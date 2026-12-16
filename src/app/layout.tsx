import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { googleFontsUrl, modeScript, themeCss } from "@/lib/site-settings";
import { SettingsProvider } from "@/components/SettingsProvider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "JD Dawaa Online — Pure Herbal Oils & Hakeemi Remedies", template: "%s | JD Dawaa Online" },
  description: "Pure, cold-pressed herbal oils, traditional Unani syrups and hakeemi remedies. Cash on Delivery across Pakistan.",
  openGraph: { siteName: "JD Dawaa Online", type: "website", images: ["/images/jd-hero-oils-lineup.jpg"] },
};

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return {
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: s.theme.bg },
      { media: "(prefers-color-scheme: dark)", color: s.theme.dark.bg },
    ],
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="en" suppressHydrationWarning data-motion={settings.theme.motion}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href={googleFontsUrl(settings.theme)} rel="stylesheet" />
        <style id="jd-theme" dangerouslySetInnerHTML={{ __html: themeCss(settings.theme) }} />
        <script dangerouslySetInnerHTML={{ __html: modeScript(settings.theme) }} />
      </head>
      <body suppressHydrationWarning>
        <SettingsProvider settings={settings}>{children}</SettingsProvider>
      </body>
    </html>
  );
}
