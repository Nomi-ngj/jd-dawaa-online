import Link from "next/link";
import { CATEGORIES, CONCERNS, formatPrice } from "@/lib/catalog";
import { getProduct, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { toCard } from "@/lib/shop";
import { Icon } from "@/components/Icon";
import { CountUp, Parallax, Reveal, Stagger, StaggerItem, WordsReveal } from "@/components/motion";
import { BlogCards, ConsultBand, Reviews, TrustStrip } from "@/components/sections";
import { NewsletterForm } from "@/components/forms";
import { Badge, ButtonLink, LeafDecor, SectionHeader } from "@/components/ui";

export default async function HomePage() {
  const [featured, bundle] = await Promise.all([getProducts({ featured: true, limit: 8 }), getProduct("pure-oils-collection")]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <LeafDecor className="absolute -left-16 top-10 h-80 w-80 text-herb-300/25" />
        <div className="container-site relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div className="max-w-xl">
            <Reveal>
              <p className="text-overline mb-4 inline-flex items-center gap-2 rounded-full bg-herb-50 px-3 py-1.5 text-herb-600">
                <Icon name="leaf" size={14} /> 100% Pure • Traditional Hakeemi Formulas
              </p>
            </Reveal>
            <h1 className="text-display text-ink-800">
              <WordsReveal text="Pure Herbal Remedies, Trusted for Generations" />
            </h1>
            <Reveal delay={0.35}>
              <p className="mt-5 text-lg leading-relaxed text-ink-500">Cold-pressed oils and time-tested Unani formulas — bottled with care, delivered to your door with Cash on Delivery across Pakistan.</p>
            </Reveal>
            <Reveal delay={0.45} className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg">
                Shop Now <Icon name="arrowRight" size={18} className="transition-transform group-hover/btn:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href="/consult" variant="secondary" size="lg">
                Consult a Hakeem
              </ButtonLink>
            </Reveal>
            <Reveal delay={0.55} className="mt-10 flex flex-wrap gap-8">
              {[
                { n: 25000, s: "+", l: "Happy customers" },
                { n: 20, s: "+", l: "Pure products" },
                { n: 120, s: "+", l: "Cities delivered" },
              ].map((x) => (
                <div key={x.l}>
                  <CountUp to={x.n} suffix={x.s} className="font-display text-3xl font-bold text-ink-800" />
                  <p className="text-sm text-ink-500">{x.l}</p>
                </div>
              ))}
            </Reveal>
          </div>
          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-banner)] shadow-[var(--shadow-lift)]">
              <Parallax className="absolute -inset-y-8 inset-x-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/jd-hero-oils-lineup.jpg" alt="JD herbal oil bottles with almonds, olives and rose petals" className="h-full w-full scale-105 object-cover" />
              </Parallax>
            </div>
            <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-ink-200 bg-white/95 p-3 pr-5 shadow-[var(--shadow-card)] backdrop-blur sm:left-[-24px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/jd-almond-oil-60ml.jpg" alt="" className="h-14 w-14 rounded-xl object-cover" />
              <div>
                <p className="text-xs text-ink-500">Best seller</p>
                <p className="font-semibold text-ink-800">Almond Oil 60ml</p>
                <p className="text-sm font-bold text-brand-500">{formatPrice(450)}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="container-site pb-4">
        <TrustStrip />
      </div>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container-site">
          <SectionHeader overline="Browse" title="Shop by Category" action={<Link href="/shop" className="link-underline text-sm font-semibold text-herb-600">View all products →</Link>} />
          <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORIES.map((c) => (
              <StaggerItem key={c.slug}>
                <Link href={c.slug === "mens-vitality" ? "/mens-vitality" : `/shop/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-ink-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-enter)] group-hover:scale-[1.06]" />
                  <div className={`absolute inset-0 bg-gradient-to-t ${c.dark ? "from-ink-900/90" : "from-ink-900/70"} via-transparent to-transparent`} />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                    <span className={`font-display text-lg font-semibold leading-tight ${c.dark ? "text-gold-300" : "text-white"}`}>{c.name}</span>
                    <span className="grid h-8 w-8 shrink-0 translate-x-1 place-items-center rounded-full bg-white/90 text-ink-800 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
                      <Icon name="arrowRight" size={16} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="section bg-white">
        <div className="container-site">
          <SectionHeader overline="Customer favourites" title="Best Sellers" sub="Our most-loved oils and blends, trusted by families across Pakistan." action={<Link href="/shop" className="link-underline text-sm font-semibold text-herb-600">View all →</Link>} />
          <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
            {featured.map((p, i) => (
              <StaggerItem key={p.slug}>
                <ProductCard p={toCard(p)} priority={i < 4} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* BUNDLE */}
      {bundle ? (
        <section className="section">
          <div className="container-site">
            <Reveal className="grid overflow-hidden rounded-[var(--radius-banner)] bg-ink-800 lg:grid-cols-2">
              <div className="relative min-h-[280px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bundle.images[0]} alt={bundle.name} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="flex flex-col justify-center gap-5 p-8 md:p-12">
                <Badge tone="sale" className="self-start">
                  {bundle.badge}
                </Badge>
                <h2 className="text-h2 text-white">The Complete Pure Oils Collection</h2>
                <p className="text-ink-200">Almond, Olive, Coconut and Castor — the four essentials for a complete hair and skin routine, in one set.</p>
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl font-bold text-gold-300">{formatPrice(bundle.price)}</span>
                  {bundle.oldPrice ? <span className="text-lg text-ink-400 line-through">{formatPrice(bundle.oldPrice)}</span> : null}
                </div>
                <div>
                  <ButtonLink href={`/product/${bundle.slug}`} size="lg">
                    Buy the Bundle
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* CONCERNS */}
      <section className="section pt-0">
        <div className="container-site">
          <SectionHeader overline="Remedies" title="Find a Remedy by Concern" sub="Tell us what's troubling you and we'll show you the traditional way to care for it." />
          <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CONCERNS.map((c) => (
              <StaggerItem key={c.slug}>
                <Link href={`/concern/${c.slug}`} className="group flex h-full flex-col items-start gap-3 rounded-2xl border border-ink-200 bg-white p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-herb-300 hover:shadow-[var(--shadow-card)]">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-herb-50 text-herb-500 transition-colors group-hover:bg-herb-500 group-hover:text-white">
                    <Icon name={c.icon} size={22} />
                  </span>
                  <span className="font-semibold leading-snug text-ink-800">{c.name}</span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* WHY JD */}
      <section className="section bg-white">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-banner)]">
            <Parallax className="absolute -inset-y-6 inset-x-0" distance={30}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/jd-about-herbs-apothecary.jpg" alt="Traditional herbs and apothecary bottles" className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>
          <div>
            <SectionHeader overline="Why JD" title="Rooted in tradition, made with care" />
            <Stagger className="grid gap-4 sm:grid-cols-2">
              {[
                { i: "leaf", t: "Pure Ingredients", d: "Single-ingredient oils with nothing added — no mineral oil, no fillers." },
                { i: "sparkle", t: "Traditional Formulas", d: "Unani preparations made the way hakeems have for generations." },
                { i: "shield", t: "Hygienic Packaging", d: "Sealed bottles, tamper-proof caps and neat, safe packing." },
                { i: "chat", t: "Hakeem Guidance", d: "Free personal advice on WhatsApp before and after you buy." },
              ].map((x) => (
                <StaggerItem key={x.t} className="rounded-2xl border border-ink-200 bg-ink-25 p-5">
                  <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-gold-100 text-gold-700">
                    <Icon name={x.i} size={20} />
                  </span>
                  <p className="font-semibold text-ink-800">{x.t}</p>
                  <p className="mt-1 text-sm text-ink-500">{x.d}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <ConsultBand />
      <Reviews />

      <section className="section bg-white">
        <div className="container-site">
          <SectionHeader overline="Herbal Wisdom" title="Learn the traditional way" action={<Link href="/blog" className="link-underline text-sm font-semibold text-herb-600">All articles →</Link>} />
          <BlogCards />
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <Reveal className="relative flex flex-col items-center gap-5 overflow-hidden rounded-[var(--radius-banner)] bg-herb-50 px-6 py-12 text-center">
            <LeafDecor className="absolute -right-8 -top-8 h-48 w-48 text-herb-300/40" />
            <p className="text-overline text-herb-600">Stay in touch</p>
            <h2 className="text-h2 max-w-xl">Herbal tips & exclusive offers on WhatsApp</h2>
            <p className="max-w-md text-ink-600">One or two messages a month. No spam — unsubscribe anytime.</p>
            <NewsletterForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
