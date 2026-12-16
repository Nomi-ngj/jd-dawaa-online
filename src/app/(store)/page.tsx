import Link from "next/link";
import { CATEGORIES, CONCERNS, S, categoryHref } from "@/lib/catalog";
import { getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { toCard } from "@/lib/shop";
import { ProductCard } from "@/components/ProductCard";
import { Icon } from "@/components/Icon";
import { Parallax, Reveal, Stagger, StaggerItem, WordsReveal } from "@/components/motion";
import { Aurora } from "@/components/PageTransition";
import { BlogCards, ConsultBand, Reviews, TrustStrip } from "@/components/sections";
import { ArrowLink, ButtonLink, SectionHeader } from "@/components/ui";

export default async function HomePage() {
  await getSettings();
  const c = S().content;
  const featured = await getProducts({ featured: true, limit: 4 });

  return (
    <>
      {/* HERO — the one loud moment on the page */}
      <section className="container-site pt-2">
        <div className="tone-fixed relative isolate overflow-hidden rounded-[var(--radius-banner)] text-ink-0 [clip-path:inset(0_round_var(--radius-banner))]">
          <Aurora className="-z-10" />
          <div className="grid min-h-[min(860px,calc(100svh-140px))] items-center gap-12 px-6 py-16 sm:px-12 lg:grid-cols-[1.15fr_1fr] lg:px-16 lg:py-20">
            <div className="max-w-2xl">
              <h1 className="text-display text-ink-0">
                <WordsReveal text={c.heroTitle} />
              </h1>
              <Reveal delay={0.45}>
                <p className="text-lead mt-8 max-w-lg text-ink-0/75">{c.heroSubtitle}</p>
              </Reveal>
              <Reveal delay={0.55} className="mt-10 flex flex-wrap gap-3">
                {c.heroPrimaryLabel ? (
                  <ButtonLink href={c.heroPrimaryHref || "/shop"} size="lg" className="!bg-ink-0 !text-on-accent hover:!bg-gold-300 !shadow-none">
                    {c.heroPrimaryLabel}
                    <Icon name="arrowRight" size={18} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </ButtonLink>
                ) : null}
                {c.heroSecondaryLabel ? (
                  <ButtonLink href={c.heroSecondaryHref || "/consult"} variant="gold" size="lg">
                    {c.heroSecondaryLabel}
                  </ButtonLink>
                ) : null}
              </Reveal>
            </div>
            <Reveal delay={0.2} className="relative mx-auto w-full max-w-[520px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)]">
                <Parallax className="absolute -inset-y-10 inset-x-0" distance={50}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.heroImage} alt="" className="h-full w-full object-cover" />
                </Parallax>
              </div>
            </Reveal>
          </div>
          <div className="border-t border-ink-0/10 px-6 py-6 sm:px-12 lg:px-16">
            <TrustStrip dark />
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container-site">
          <SectionHeader title="Shop by what you need" action={<ArrowLink href="/shop">All products</ArrowLink>} />
          <Stagger className="no-scrollbar -mx-[var(--container-x)] flex snap-x gap-5 overflow-x-auto px-[var(--container-x)] lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
            {CATEGORIES.map((cat) => (
              <StaggerItem key={cat.slug} className="w-[64vw] shrink-0 snap-start sm:w-[40vw] lg:w-auto">
                <Link href={(cat.slug ? categoryHref(cat.slug) : "/shop")} className="group block">
                  <div className="aspect-[3/4] overflow-hidden rounded-[var(--radius-img)] bg-ink-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cat.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-enter)] group-hover:scale-[1.06]" />
                  </div>
                  <p className="mt-4 flex items-center justify-between font-display text-[20px] tracking-[-0.015em] text-ink-800">
                    {cat.name}
                    <Icon name="arrowRight" size={18} className="-translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="section pt-0">
        <div className="container-site">
          <SectionHeader title="Most loved this month" action={<ArrowLink href="/shop">See every product</ArrowLink>} />
          <Stagger className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
            {featured.map((p, i) => (
              <StaggerItem key={p.slug}>
                <ProductCard p={toCard(p)} priority={i < 4} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* STORY */}
      <section className="section pt-0">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <Reveal className="relative aspect-[5/6] overflow-hidden rounded-[var(--radius-banner)] lg:aspect-[4/5]">
            <Parallax className="absolute -inset-y-10 inset-x-0" distance={40}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.storyImage} alt="" className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>
          <Reveal delay={0.1} className="max-w-xl">
            <h2 className="text-h1">{c.storyTitle}</h2>
            <p className="text-lead mt-8 text-ink-600">{c.storyText}</p>
            <div className="mt-10">
              <ArrowLink href="/about">How we make our oils</ArrowLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* REMEDIES */}
      <section className="section bg-ink-0">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <Reveal>
            <h2 className="text-h1">Find a remedy for what&apos;s bothering you</h2>
            <p className="text-lead mt-6 max-w-md text-ink-500">Each page has a simple daily routine from Unani tradition, and only the oils that help.</p>
          </Reveal>
          <Stagger>
            {CONCERNS.map((con) => (
              <StaggerItem key={con.slug}>
                <Link href={`/concern/${con.slug}`} className="group flex items-center justify-between gap-6 border-b border-ink-200 py-6 first:border-t">
                  <span className="font-display text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] tracking-[-0.02em] text-ink-800 transition-transform duration-500 ease-[var(--ease-enter)] group-hover:translate-x-2">{con.name}</span>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-ink-200 transition-colors duration-300 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-ink-0">
                    <Icon name="arrowRight" size={18} />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <div className="section">
        <ConsultBand />
      </div>

      <Reviews />

      <section className="section pt-0">
        <div className="container-site">
          <SectionHeader title="From the journal" action={<ArrowLink href="/blog">All articles</ArrowLink>} />
          <BlogCards />
        </div>
      </section>
    </>
  );
}
