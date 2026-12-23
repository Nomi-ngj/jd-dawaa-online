import Link from "@/components/Link";
import { getT } from "@/lib/i18n/server";
import { localConcern, localProduct } from "@/lib/i18n/localize";
import { alternates } from "@/lib/i18n/meta";
import { notFound } from "next/navigation";
import { getConcern, getConcerns } from "@/lib/content";
import { getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { toCard } from "@/lib/shop";
import { Icon } from "@/components/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { BlogCards, ConsultBand } from "@/components/sections";
import { Breadcrumb, SectionHeader } from "@/components/ui";

export async function generateStaticParams() {
  return (await getConcerns()).map((c) => ({ slug: c.slug }));
}

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const base = await getConcern(slug);
  if (!base) notFound();
  const c = localConcern(base, await getT(lang));
  return { title: c.name, description: c.intro, alternates: await alternates(lang, `/concern/${slug}`) };
}

export default async function ConcernPage({ params }: P) {
  const { lang, slug } = await params;
  const base = await getConcern(slug);
  if (!base) notFound();
  const t = await getT(lang);
  const c = localConcern(base, t);
  const products = (await getProducts({ concern: c.tag })).filter((p) => (c.tag === "energy" ? true : p.category !== "mens-vitality")).map((p) => localProduct(p, t));
  return (
    <>
      <section className="relative overflow-hidden bg-ink-25">
        <div className="container-site relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2">
          <div>
            <Breadcrumb items={[{ href: "/consult", label: t("remedies") }, { label: c.name }]} />
            <Reveal>
              <h1 className="text-h1 mt-6">{c.name}</h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-500">{c.intro}</p>
            </Reveal>
            <div className="mt-6 flex flex-wrap gap-2">
              {(await getConcerns()).map((x) => (
                <Link key={x.slug} href={`/concern/${x.slug}`} className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${x.slug === c.slug ? "border-herb-500 bg-herb-500 text-white" : "border-ink-200 text-ink-700 hover:border-herb-300"}`}>
                  {t(`concern_${x.slug.replace(/-/g, "_")}_name`)}
                </Link>
              ))}
            </div>
          </div>
          <Reveal delay={0.1} className="overflow-hidden rounded-[var(--radius-banner)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt="" className="aspect-[4/3] w-full object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHeader overline={t("understanding_the_concern")} title={t("the_traditional_view")} sub={c.understanding} />
          <Stagger className="grid gap-4 md:grid-cols-3">
            {c.facts.map((f) => (
              <StaggerItem key={f.title} className="rounded-2xl border border-ink-200 bg-ink-0 p-6">
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-herb-50 text-herb-500"><Icon name="leaf" size={20} /></span>
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1 text-sm text-ink-500">{f.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {products.length ? (
        <section className="section bg-ink-25">
          <div className="container-site">
            <SectionHeader overline={t("recommended")} title={t("products_for_this_concern")} />
            <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
              {products.map((p) => (
                <StaggerItem key={p.slug}><ProductCard p={toCard(p)} dark={p.category === "mens-vitality"} /></StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container-site">
          <SectionHeader overline={t("suggested_routine")} title={t("a_simple_daily_routine")} />
          <Stagger className="relative grid gap-5 md:grid-cols-3">
            {c.routine.map((r, i) => (
              <StaggerItem key={r.when} className="relative rounded-2xl border border-ink-200 bg-white p-6">
                <span className="text-overline text-gold-700">{t("step_n", { n: i + 1 })} • {r.when}</span>
                <p className="mt-2 text-ink-700">{r.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-10">
            <SectionHeader overline={t("tips")} title={t("small_habits_that_help")} />
            <Stagger className="grid gap-4 md:grid-cols-3">
              {c.tips.map((tip) => (
                <StaggerItem key={tip.title} className="flex gap-3 rounded-2xl bg-herb-50 p-5">
                  <Icon name="sparkle" size={20} className="mt-0.5 shrink-0 text-herb-500" />
                  <div><p className="font-semibold text-ink-800">{tip.title}</p><p className="text-sm text-ink-600">{tip.text}</p></div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="section bg-ink-25">
        <div className="container-site">
          <SectionHeader title={t("related_articles")} />
          <BlogCards t={t} />
        </div>
      </section>
      <ConsultBand t={t} />
      <p className="container-site py-6 text-center text-xs text-ink-500">{t("concern_disclaimer")}</p>
    </>
  );
}
