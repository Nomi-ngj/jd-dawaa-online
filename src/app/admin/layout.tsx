import "../globals.css";
import { getSettings } from "@/lib/settings";
import { HtmlShell } from "@/components/HtmlShell";

export const metadata = { title: { default: "Admin", template: "%s | JD Admin" }, robots: { index: false, follow: false } };

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <HtmlShell settings={settings}>
      <div className="min-h-screen bg-ink-100 text-ink-800">{children}</div>
    </HtmlShell>
  );
}
