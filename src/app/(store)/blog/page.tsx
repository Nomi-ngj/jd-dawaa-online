import Link from "next/link";
import { POSTS } from "@/lib/content";
import { BlogCards } from "@/components/sections";
import { Reveal } from "@/components/motion";
import { Breadcrumb, btnClass } from "@/components/ui";

export const metadata = { title: "Herbal Wisdom — Blog" };

export default function BlogPage() {
  const [feat] = POSTS;
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Herbal Wisdom" }]} />
      <h1 className="text-h1 mt-4">Herbal Wisdom</h1>
      <p className="mt-3 max-w-xl text-ink-500">Simple, practical guides to traditional remedies and everyday herbal care.</p>
      <Reveal className="mt-10 grid overflow-hidden rounded-[var(--radius-banner)] border border-ink-200 bg-white lg:grid-cols-2">
        <Link href={`/blog/${feat.slug}`} className="group block aspect-[16/10] overflow-hidden lg:aspect-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={feat.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </Link>
        <div className="flex flex-col justify-center gap-4 p-8 md:p-12">
          <span className="text-overline text-herb-500">Featured • {feat.category}</span>
          <h2 className="text-h2">{feat.title}</h2>
          <p className="text-ink-500">{feat.excerpt}</p>
          <div><Link href={`/blog/${feat.slug}`} className={btnClass("primary")}>Read article</Link></div>
        </div>
      </Reveal>
      <div className="mt-12">
        <BlogCards limit={10} exclude={feat.slug} />
      </div>
    </div>
  );
}
