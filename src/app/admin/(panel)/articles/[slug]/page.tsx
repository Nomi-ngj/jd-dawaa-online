import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminList, type Post } from "@/lib/content";
import { getProducts } from "@/lib/queries";
import { siteImages } from "@/lib/site-images";
import { PageTitle } from "../../../ui";
import { Note } from "../../../Note";
import { DeleteButton } from "../../../DeleteButton";
import { ArticleEditor } from "../../../ContentEditors";
import { deleteContent } from "../../../content-actions";

export const metadata = { title: "Article" };
export const dynamic = "force-dynamic";

const BLANK: Post = { slug: "", title: "", excerpt: "", category: "", image: "", readTime: "", date: new Date().toISOString().slice(0, 10), author: "JD Herbal Team", products: [], body: [{ p: "" }] };

export default async function ArticlePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const sp = await searchParams;
  const isNew = slug === "new";
  const item = isNew ? null : (await adminList<Post>("post")).find((x) => x.slug === slug);
  if (!isNew && !item) notFound();
  const products = (await getProducts({ includeInactive: true })).map((p) => ({ slug: p.slug, name: p.name }));
  return (
    <>
      <PageTitle title={isNew ? "New article" : item!.data.title} sub={<Link href="/admin/articles" className="underline">← All articles</Link>} />
      <Note note={sp.note} />
      <ArticleEditor key={slug} initial={item?.data ?? BLANK} visible={item?.visible ?? true} products={products} images={await siteImages()} isNew={isNew} />
      {!isNew ? (
        <form action={deleteContent} className="mt-8">
          <input type="hidden" name="kind" value="post" />
          <input type="hidden" name="slug" value={slug} />
          <DeleteButton label="Delete article" confirm={`Delete “${item!.data.title}” permanently? Its translations stay but are no longer used.`} />
        </form>
      ) : null}
    </>
  );
}
