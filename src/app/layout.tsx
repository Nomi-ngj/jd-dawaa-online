import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "JD Dawaa Online — Pure Herbal Oils & Hakeemi Remedies", template: "%s | JD Dawaa Online" },
  description: "Pure, cold-pressed herbal oils, traditional Unani syrups and hakeemi remedies. Cash on Delivery across Pakistan.",
  openGraph: { siteName: "JD Dawaa Online", type: "website", images: ["/images/jd-hero-oils-lineup.jpg"] },
};

export const viewport: Viewport = { themeColor: "#FBF7EF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
