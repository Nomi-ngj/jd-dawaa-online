import Link from "@/components/Link";
import { getPosts } from "@/lib/content";
import { getT } from "@/lib/i18n/server";
import { localPost } from "@/lib/i18n/localize";
import { seoMeta } from "@/lib/i18n/meta";
import { BlogCards } from "@/components/sections";
import { Reveal } from "@/components/motion";
import { btnClass } from "@/components/ui";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "journal", "/blog");
}

export default async function BlogPage({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const posts = await getPosts();
  if (!posts.length) return <div className="container-site section pt-12"><h1 className="text-h1">{t("journal_title")}</h1></div>;
  const feat = localPost(posts[0], t);
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1">{t("journal_title")}</h1>
      <p className="mt-3 max-w-xl text-ink-500">{t("journal_intro")}</p>
      <Reveal className="mt-10 grid overflow-hidden rounded-[var(--radius-banner)] border border-ink-200 bg-ink-0 lg:grid-cols-2">
        <Link href={`/blog/${feat.slug}`} className="group block aspect-[16/10] overflow-hidden lg:aspect-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={feat.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </Link>
        <div className="flex flex-col justify-center gap-4 p-8 md:p-12">
          <span className="text-overline text-herb-500">{t("featured")} • {feat.category}</span>
          <h2 className="text-h2">{feat.title}</h2>
          <p className="text-ink-500">{feat.excerpt}</p>
          <div><Link href={`/blog/${feat.slug}`} className={btnClass("primary")}>{t("read_article")}</Link></div>
        </div>
      </Reveal>
      <div className="mt-12">
        <BlogCards t={t} limit={10} exclude={feat.slug} />
      </div>
    </div>
  );
}
