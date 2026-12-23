import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { adminList, type Concern } from "@/lib/content";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { btnClass } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Remedies" };
export const dynamic = "force-dynamic";

export default async function RemediesPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const list = await adminList<Concern>("concern");
  return (
    <>
      <PageTitle title="Remedies" sub="Health guides (hair fall, joints, sleep…). The first four appear in the footer." action={<Link href="/admin/remedies/new" className={btnClass("primary")}><Icon name="plus" size={18} /> New remedy</Link>} />
      <Note note={sp.note} />
      <ul className="space-y-3">
        {list.map(({ data: c, visible, sort }) => (
          <li key={c.slug} className="flex flex-wrap items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-ink-50 text-ink-600"><Icon name={c.icon} size={22} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{c.name}</p>
              <p className="text-sm text-ink-500">Order {sort}{visible ? "" : " · Hidden"}</p>
            </div>
            <span className="flex gap-2">
              {visible ? <Link href={`/concern/${c.slug}`} target="_blank" className="rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-100">View</Link> : null}
              <Link href={`/admin/remedies/${c.slug}`} className="inline-flex items-center gap-1 rounded-lg bg-ink-800 px-4 py-2 text-sm font-medium text-white"><Icon name="edit" size={14} /> Edit</Link>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
