import { scriptJson } from "@/lib/safe";
import { notFound } from "next/navigation";
import { siteUrl } from "@/lib/site-settings";
import { getSettings } from "@/lib/settings";
import { getPost, getPosts } from "@/lib/content";
import { getProducts } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import { localPost, localProduct } from "@/lib/i18n/localize";
import { alternates } from "@/lib/i18n/meta";
import { ProductCard } from "@/components/ProductCard";
import { toCard } from "@/lib/shop";
import { BlogCards } from "@/components/sections";
import { Reveal } from "@/components/motion";
import { Breadcrumb, SectionHeader } from "@/components/ui";
import { WhatsAppIcon } from "@/components/Icon";

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const base = await getPost(slug);
  if (!base) notFound();
  const t = await getT(lang);
  const p = localPost(base, t);
  return { title: p.title, description: p.excerpt, alternates: await alternates(lang, `/blog/${slug}`), openGraph: { title: p.title, description: p.excerpt, images: [p.image], type: "article", locale: lang, siteName: t("brand_name") }, twitter: { card: "summary_large_image", images: [p.image] } };
}

export default async function PostPage({ params }: P) {
  const { lang, slug } = await params;
  const base = await getPost(slug);
  if (!base) notFound();
  const t = await getT(lang);
  const post = localPost(base, t);
  const products = (await getProducts({ slugs: post.products })).map((p) => localProduct(p, t));
  const site = siteUrl(await getSettings());
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt, image: [post.image.startsWith("http") ? post.image : site + post.image], url: `${site}/${lang}/blog/${post.slug}`, datePublished: post.date, inLanguage: lang, author: { "@type": "Organization", name: post.author } };
  return (
    <article className="container-site section pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(jsonLd) }} />
      <div className="mx-auto max-w-3xl">
        <Breadcrumb items={[{ href: "/blog", label: t("journal") }, { label: post.title }]} />
        <Reveal>
          <p className="text-overline mt-8 text-herb-500">{post.category} • {post.readTime}</p>
          <h1 className="text-h1 mt-3">{post.title}</h1>
          <p className="mt-3 text-sm text-ink-500">{t("by_author_on_date", { author: post.author, date: new Date(post.date).toLocaleDateString(`${lang}-PK`, { dateStyle: "long" }) })}</p>
        </Reveal>
      </div>
      <Reveal delay={0.1} className="mx-auto mt-8 max-w-5xl overflow-hidden rounded-[var(--radius-banner)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt="" className="aspect-[16/8] w-full object-cover" />
      </Reveal>
      <div className="prose-jd mx-auto mt-10 max-w-[68ch] text-[17px] text-ink-700">
        {post.body.map((b, i) => (
          <Reveal key={i}>
            {b.h ? <h2>{b.h}</h2> : null}
            {b.p ? <p>{b.p}</p> : null}
            {b.list ? <ul>{b.list.map((l) => <li key={l}>{l}</li>)}</ul> : null}
            {b.quote ? <blockquote className="my-8 border-s-4 border-gold-500 ps-5 font-display text-2xl italic leading-snug text-ink-800">{b.quote}</blockquote> : null}
          </Reveal>
        ))}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-ink-200 pt-6 text-sm">
          <span className="text-ink-500">{t("share")}</span>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${site}/${lang}/blog/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1.5 font-semibold text-whatsapp-ink"><WhatsAppIcon size={16} /> {t("whatsapp")}</a>
        </div>
      </div>
      {products.length ? (
        <div className="mx-auto mt-14 max-w-5xl">
          <SectionHeader title={t("products_in_article")} />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {products.map((p) => <ProductCard key={p.slug} p={toCard(p)} />)}
          </div>
        </div>
      ) : null}
      <div className="mx-auto mt-14 max-w-6xl">
        <SectionHeader title={t("keep_reading")} />
        <BlogCards t={t} exclude={post.slug} />
      </div>
    </article>
  );
}
