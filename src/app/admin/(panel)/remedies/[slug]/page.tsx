import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminList, type Concern } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { siteImages } from "@/lib/site-images";
import { PageTitle } from "../../../ui";
import { Note } from "../../../Note";
import { DeleteButton } from "../../../DeleteButton";
import { RemedyEditor } from "../../../ContentEditors";
import { deleteContent } from "../../../content-actions";

export const metadata = { title: "Remedy" };
export const dynamic = "force-dynamic";

const BLANK: Concern = { slug: "", tag: "", name: "", icon: "leaf", intro: "", understanding: "", facts: [], routine: [], tips: [], image: "" };

export default async function RemedyPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const sp = await searchParams;
  const isNew = slug === "new";
  const all = await adminList<Concern>("concern");
  const item = isNew ? null : all.find((x) => x.slug === slug);
  if (!isNew && !item) notFound();
  const s = await getSettings(true);
  return (
    <>
      <PageTitle title={isNew ? "New remedy" : item!.data.name} sub={<Link href="/admin/remedies" className="underline">← All remedies</Link>} />
      <Note note={sp.note} />
      <RemedyEditor key={slug} initial={item?.data ?? BLANK} visible={item?.visible ?? true} sort={item?.sort ?? all.length} tags={s.catalog.tags} images={await siteImages()} isNew={isNew} />
      {!isNew ? (
        <form action={deleteContent} className="mt-8">
          <input type="hidden" name="kind" value="concern" />
          <input type="hidden" name="slug" value={slug} />
          <DeleteButton label="Delete remedy" confirm={`Delete “${item!.data.name}” permanently?`} />
        </form>
      ) : null}
    </>
  );
}
