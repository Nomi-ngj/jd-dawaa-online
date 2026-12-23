import { requireAdmin } from "@/lib/auth";
import { adminList, type FaqGroup } from "@/lib/content";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { QuestionsEditor } from "../../ContentEditors";

export const metadata = { title: "Questions" };
export const dynamic = "force-dynamic";

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const groups = (await adminList<FaqGroup[]>("faqs"))[0]?.data ?? [];
  // questions saved before ids existed get the ids their translations already use
  const withIds = groups.map((g) => ({ ...g, id: g.id || g.group.toLowerCase().replace(/-/g, "_"), items: g.items.map((it, i) => ({ ...it, id: it.id || String(i + 1) })) }));
  return (
    <>
      <PageTitle title="Questions" sub="The Questions page (FAQ). Group headings and each question with its answer." />
      <Note note={sp.note} />
      <QuestionsEditor initial={withIds} />
    </>
  );
}
