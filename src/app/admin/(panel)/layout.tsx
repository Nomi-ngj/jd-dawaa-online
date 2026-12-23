import { emailMode } from "@/lib/email";
import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { AdminNav } from "./AdminNav";
import { logoutAction } from "../actions";
import { Icon } from "@/components/Icon";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  // a live site that still calls itself localhost gives Google and share previews broken links
  const live = process.env.NODE_ENV === "production";
  const address = siteUrl(await getSettings());
  const wrongAddress = live && /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(address + "/");
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[240px_1fr]">
      <aside className="tone-fixed flex flex-col bg-ink-800 text-ink-100 lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between gap-3 p-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 font-display font-bold text-white">JD</span>
            <span className="font-display text-lg font-bold text-white">Admin</span>
          </Link>
          <div className="flex items-center gap-1 lg:hidden">
            <Link href="/" target="_blank" className="rounded-lg px-2 py-2 text-xs text-ink-300 hover:text-white">View store ↗</Link>
            <form action={logoutAction}>
              <button className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-ink-300 hover:bg-ink-700 hover:text-white">
                <Icon name="logout" size={14} /> Sign out
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
        <div className="mt-auto hidden space-y-2 p-4 lg:block">
          <Link href="/" target="_blank" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-ink-700 hover:text-white">
            <Icon name="arrowRight" size={16} /> View store
          </Link>
          <form action={logoutAction}>
            <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-ink-700 hover:text-white">
              <Icon name="logout" size={16} /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        {wrongAddress ? (
          <p role="alert" className="mb-6 rounded-xl border border-brand-300 bg-brand-50 p-4 text-sm text-brand-700">
            <b>The website address is still {address}.</b> Google links, the sitemap and share previews use it. Set your real domain in{" "}
            <Link href="/admin/seo" className="font-semibold underline">Search engines</Link>.
          </p>
        ) : null}
        {live && (await emailMode()) === "outbox" ? (
          <p role="alert" className="mb-6 rounded-xl border border-brand-300 bg-brand-50 p-4 text-sm text-brand-700">
            <b>Emails aren&apos;t being sent.</b> Customers can order, but they can&apos;t create an account or reset a password. Set it up in{" "}
            <Link href="/admin/emails" className="font-semibold underline">Email</Link>.
          </p>
        ) : null}
        {children}
      </main>
    </div>
  );
}
