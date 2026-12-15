import { notFound } from "next/navigation";
import { POSTS, postBySlug } from "@/lib/content";
import { getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { toCard } from "@/lib/shop";
import { BlogCards } from "@/components/sections";
import { NewsletterForm } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Breadcrumb, SectionHeader } from "@/components/ui";
import { WhatsAppIcon } from "@/components/Icon";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = postBySlug(slug);
  return { title: p?.title ?? "Article", description: p?.excerpt, openGraph: { images: p ? [p.image] : [] } };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) notFound();
  const products = await getProducts({ slugs: post.products });
  return (
    <article className="container-site section pt-8">
      <div className="mx-auto max-w-3xl">
        <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/blog", label: "Herbal Wisdom" }, { label: post.title }]} />
        <Reveal>
          <p className="text-overline mt-8 text-herb-500">{post.category} • {post.readTime}</p>
          <h1 className="text-h1 mt-3">{post.title}</h1>
          <p className="mt-3 text-sm text-ink-500">By {post.author} • {new Date(post.date).toLocaleDateString("en-PK", { dateStyle: "long" })}</p>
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
            {b.quote ? <blockquote className="my-8 border-l-4 border-gold-500 pl-5 font-display text-2xl italic leading-snug text-ink-800">{b.quote}</blockquote> : null}
          </Reveal>
        ))}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-ink-200 pt-6 text-sm">
          <span className="text-ink-500">Share:</span>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/blog/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1.5 font-semibold text-whatsapp-ink"><WhatsAppIcon size={16} /> WhatsApp</a>
        </div>
      </div>
      {products.length ? (
        <div className="mx-auto mt-14 max-w-5xl">
          <SectionHeader title="Products in this article" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {products.map((p) => <ProductCard key={p.slug} p={toCard(p)} />)}
          </div>
        </div>
      ) : null}
      <div className="mx-auto mt-14 flex max-w-5xl flex-col items-center gap-4 rounded-[var(--radius-banner)] bg-herb-50 p-8 text-center">
        <h2 className="text-h3">Get herbal tips on WhatsApp</h2>
        <NewsletterForm />
      </div>
      <div className="mx-auto mt-14 max-w-6xl">
        <SectionHeader title="Keep reading" />
        <BlogCards exclude={post.slug} />
      </div>
    </article>
  );
}
