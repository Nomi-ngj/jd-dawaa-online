import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getTodo } from "@/lib/queries";
import { AdminNav } from "./AdminNav";
import { logoutAction } from "../actions";
import { Icon } from "@/components/Icon";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const n = await getTodo();
  // small numbers in the menu: what is waiting for the owner
  const todo = { "/admin/orders": n.toProcess, "/admin/consultations": n.consultations };
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[240px_1fr]">
      <aside className="tone-fixed flex flex-col bg-ink-800 text-ink-100 lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between gap-3 p-4 lg:p-5">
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
        <AdminNav todo={todo} />
        <div className="hidden shrink-0 space-y-0.5 border-t border-ink-700 p-3 lg:block">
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
        {children}
      </main>
    </div>
  );
}
