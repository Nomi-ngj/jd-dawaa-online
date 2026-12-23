import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { adminList, type Post } from "@/lib/content";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { btnClass } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Articles" };
export const dynamic = "force-dynamic";

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const list = (await adminList<Post>("post")).sort((a, b) => (b.data.date || "").localeCompare(a.data.date || ""));
  return (
    <>
      <PageTitle title="Articles" sub="The Herbal Wisdom journal. Newest date first on the website." action={<Link href="/admin/articles/new" className={btnClass("primary")}><Icon name="plus" size={18} /> New article</Link>} />
      <Note note={sp.note} />
      <ul className="space-y-3">
        {list.map(({ data: p, visible }) => (
          <li key={p.slug} className="flex flex-wrap items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{p.title}</p>
              <p className="text-sm text-ink-500">{p.date} · {p.category}{visible ? "" : " · Hidden"}</p>
            </div>
            <span className="flex gap-2">
              {visible ? <Link href={`/blog/${p.slug}`} target="_blank" className="rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-100">View</Link> : null}
              <Link href={`/admin/articles/${p.slug}`} className="inline-flex items-center gap-1 rounded-lg bg-ink-800 px-4 py-2 text-sm font-medium text-white"><Icon name="edit" size={14} /> Edit</Link>
            </span>
          </li>
        ))}
      </ul>
      {!list.length ? <p className="rounded-2xl border border-ink-200 bg-white p-5 text-sm text-ink-500">No articles yet.</p> : null}
    </>
  );
}
