import { googleFontsUrl, modeScript, themeCss, type SiteSettings } from "@/lib/site-settings";
import { SettingsProvider } from "./SettingsProvider";

/** The <html> of the store and of admin: theme colours, fonts, light/dark before paint. */
export function HtmlShell({ settings, lang = "en", dir = "ltr", langFonts: raw, children }: { settings: SiteSettings; lang?: string; dir?: "ltr" | "rtl"; langFonts?: { heading: string | null; body: string | null }; children: React.ReactNode }) {
  const plain = (f?: string | null) => f?.replace(/[^A-Za-z0-9 -]/g, "") || null; // the name is written into <style>
  const langFonts = raw && { heading: plain(raw.heading), body: plain(raw.body) };
  const extraFonts = [langFonts?.heading, langFonts?.body].filter((f, i, a): f is string => !!f && a.indexOf(f) === i);
  const fontCss = langFonts && (langFonts.heading || langFonts.body)
    ? `html{${langFonts.heading ? `--t-font-display:"${langFonts.heading}",serif !important;` : ""}${langFonts.body ? `--t-font-sans:"${langFonts.body}",sans-serif !important;` : ""}}`
    : "";
  return (
    <html lang={lang} dir={dir} suppressHydrationWarning data-motion={settings.theme.motion}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href={googleFontsUrl(settings.theme)} rel="stylesheet" />
        {extraFonts.length ? (
          // eslint-disable-next-line @next/next/no-page-custom-font
          <link href={`https://fonts.googleapis.com/css2?${extraFonts.map((f) => `family=${f.replace(/ /g, "+")}:wght@400;500;600;700`).join("&")}&display=swap`} rel="stylesheet" />
        ) : null}
        <style id="jd-theme" dangerouslySetInnerHTML={{ __html: themeCss(settings.theme) + fontCss }} />
        <script dangerouslySetInnerHTML={{ __html: modeScript(settings.theme) }} />
      </head>
      <body suppressHydrationWarning>
        <SettingsProvider settings={settings}>{children}</SettingsProvider>
      </body>
    </html>
  );
}
