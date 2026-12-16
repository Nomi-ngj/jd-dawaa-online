import { getSettings } from "@/lib/settings";
import { getProduct, getProducts } from "@/lib/queries";
import { S, waMsg } from "@/lib/catalog";
import { toCard } from "@/lib/shop";
import { ConsultForm, FormNote } from "@/components/forms";
import { FaqList } from "@/components/FaqList";
import { Icon } from "@/components/Icon";
import { MotherhoodJourney } from "@/components/MotherhoodJourney";
import { PackageBanner } from "@/components/PackageBanner";
import { Parallax, Reveal } from "@/components/motion";
import { Breadcrumb, WhatsAppButton } from "@/components/ui";

export const metadata = {
  title: "Motherhood Care",
  description: "Gentle herbal support while trying to conceive and through pregnancy, with private guidance from our hakeem.",
};

export default async function MotherhoodPage() {
  await getSettings();
  const all = await getProducts({ category: "motherhood" });
  const pkg = (await getProduct("motherhood-complete-package")) ?? null;
  const showPkg = pkg && pkg.active ? pkg : all.find((p) => /package|kit|course/i.test(p.name)) ?? null;
  const by = (tag: string) => all.filter((p) => p.concerns.includes(tag) && p.slug !== showPkg?.slug).map(toCard);

  return (
    <>
      {/* Hero */}
      <section className="tone-fixed velvet relative isolate overflow-hidden text-ink-0">
        <span className="velvet-glow" aria-hidden />
        <div className="container-site grid items-center gap-14 py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-24">
          <div>
            <Breadcrumb dark items={[{ href: "/", label: "Home" }, { label: "Motherhood Care" }]} />
            <Reveal>
              <p className="mt-10 flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300">
                <span className="h-px w-10 bg-gold-500" />
                Motherhood Care
              </p>
              <h1 className="mt-6 font-display text-[clamp(2.75rem,1.6rem+4.2vw,5.5rem)] leading-[0.98] tracking-[-0.02em] text-ink-0">Gentle support on the way to motherhood</h1>
              <p className="mt-8 max-w-xl text-[18px] leading-relaxed text-ink-0/75">Traditional Unani care for women who are trying to conceive and for mothers-to-be, chosen with our hakeem and always alongside your doctor.</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-3">
              <a href="#journey" className="inline-flex h-14 items-center gap-3 rounded-[var(--radius-btn)] bg-gold-500 px-8 text-[15px] font-medium tracking-[0.03em] text-on-accent transition-colors hover:bg-gold-300">
                Find your stage <Icon name="arrowRight" size={17} />
              </a>
            </Reveal>
            <Reveal delay={0.18}>
              <ul className="mt-12 grid max-w-xl grid-cols-1 border-t border-ink-0/15 sm:grid-cols-3">
                {[
                  { i: "lock" as const, t: "Private consultation" },
                  { i: "box" as const, t: "Discreet packaging" },
                  { i: "cash" as const, t: "Cash on Delivery" },
                ].map((x) => (
                  <li key={x.t} className="flex items-center gap-2.5 border-b border-ink-0/15 py-4 text-[14.5px] text-ink-0/85 sm:border-b-0">
                    <Icon name={x.i} size={17} className="text-gold-300" /> {x.t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.12} className="relative mx-auto w-full max-w-[500px] px-4 sm:px-0">
            <div className="absolute -inset-3 border border-gold-500/45 sm:-inset-4" aria-hidden />
            <div className="relative aspect-[4/5] overflow-hidden shadow-[0_50px_120px_-40px_rgba(0,0,0,0.75)]">
              <Parallax className="absolute -inset-y-10 inset-x-0" distance={40}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/jd-rose-oil.jpg" alt="Rose oil in a glass dropper bottle with rose petals" className="h-full w-full object-cover" />
              </Parallax>
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="section scroll-mt-28 bg-[color-mix(in_oklab,var(--t-action)_7%,var(--t-bg))]">
        <div className="container-site">
          <Reveal className="max-w-2xl">
            <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-brand-500">
              <span className="h-px w-10 bg-gold-500" />
              Your journey
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.75rem)] leading-[1.03] tracking-[-0.015em]">Where are you in your journey?</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-ink-600">Choose your stage to see a simple routine and the products that go with it.</p>
          </Reveal>
          <MotherhoodJourney
            stages={[
              {
                id: "fertility",
                label: "Trying to conceive",
                title: "Preparing your body for pregnancy",
                intro: "In Unani tradition, a healthy pregnancy starts months before conception — with balanced nutrition, a regular cycle, rest and calm. Our pre-conception routine supports your overall wellbeing while you try.",
                care: "If you've been trying for over a year (or six months if you're over 35), please see a gynaecologist as well. Herbal care works best alongside medical advice, not instead of it.",
                steps: [
                  { t: "Talk to our hakeem", d: "Share your cycle, health history and any medicines — privately on WhatsApp." },
                  { t: "Follow a simple routine", d: "Your majoon or tonic with a nourishing diet: dates, nuts, milk, seasonal fruit." },
                  { t: "Track and adjust", d: "We check in after 4–6 weeks and adjust your routine. Stop once pregnancy is confirmed." },
                ],
                products: by("fertility"),
              },
              {
                id: "pregnancy",
                label: "During pregnancy",
                title: "Caring for you and your baby",
                intro: "Pregnancy needs gentleness. Our pregnancy care products are traditionally used for general wellbeing — energy, digestion and comfort — and are only suggested after your doctor agrees.",
                care: "Please don't start any herbal product during pregnancy, especially in the first three months, without your doctor's approval. Keep all your regular antenatal check-ups.",
                steps: [
                  { t: "Check with your doctor", d: "Share the product details with your gynaecologist before you begin." },
                  { t: "Gentle daily care", d: "Small, regular doses as advised, with plenty of water, rest and light walks." },
                  { t: "Stay in touch", d: "Message our hakeem any time — and see your doctor straight away if something feels wrong." },
                ],
                products: by("pregnancy"),
              },
            ]}
          />
        </div>
      </section>

      {/* Package */}
      {showPkg ? (
        <div className="pt-16 md:pt-20">
          <PackageBanner product={showPkg} label="The complete motherhood package" compact />
        </div>
      ) : (
        <section className="container-site pt-16 md:pt-20">
          <Reveal className="tone-fixed velvet relative isolate flex flex-col items-start gap-8 overflow-hidden rounded-[var(--radius-banner)] p-8 text-ink-0 md:flex-row md:items-center md:justify-between md:p-14">
            <span className="velvet-glow" aria-hidden />
            <div>
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300"><span className="h-px w-10 bg-gold-500" />Complete package</p>
              <h2 className="mt-4 font-display text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-[1.05] text-ink-0">The complete motherhood package</h2>
              <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink-0/75">All the products for your course, a written routine, and a private consultation with our hakeem, in one discreet box.</p>
            </div>
            <a href="#private-consult" className="inline-flex h-14 shrink-0 items-center gap-2.5 rounded-[var(--radius-btn)] bg-gold-500 px-8 text-[15px] font-medium text-on-accent transition-colors hover:bg-gold-300">Ask our hakeem about it</a>
          </Reveal>
        </section>
      )}

      {/* Private consultation */}
      <section id="private-consult" className="scroll-mt-28 py-16 md:py-20">
        <div className="container-site">
          <div className="tone-fixed grid gap-12 overflow-hidden rounded-[var(--radius-banner)] bg-[color-mix(in_oklab,var(--t-ink)_90%,var(--t-action))] p-7 text-ink-0 sm:p-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:p-16">
            <Reveal className="lg:pt-4">
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300"><span className="h-px w-10 bg-gold-500" />Private guidance</p>
              <h2 className="mt-6 font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] leading-[1.03] tracking-[-0.015em] text-ink-0">Talk to our hakeem, privately</h2>
              <p className="mt-6 text-[17px] leading-relaxed text-ink-0/72">Every woman&apos;s body is different. Share your situation and we&apos;ll suggest what may suit you, or tell you honestly when to see a doctor first.</p>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-0/60">Prefer a female voice? Mention it in your message and we&apos;ll arrange it where possible.</p>
              {S().whatsapp.showMotherhood ? (
                <div className="mt-9">
                  <WhatsAppButton href={waMsg("motherhood")} size="lg">Chat privately on WhatsApp</WhatsAppButton>
                </div>
              ) : null}
              <p className="mt-8 flex items-center gap-2 text-sm text-ink-0/60"><Icon name="lock" size={16} className="text-gold-300" /> Your details are never shared.</p>
            </Reveal>
            <Reveal delay={0.1} className="rounded-[var(--radius-card)] bg-ink-50 p-6 text-ink-800 md:p-9">
              <FormNote />
              <ConsultForm defaultConcern="Trying to conceive" />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-[color-mix(in_oklab,var(--t-accent)_10%,var(--t-bg))]">
        <div className="container-narrow">
          <Reveal className="mb-10">
            <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-brand-500"><span className="h-px w-10 bg-gold-500" />Questions</p>
            <h2 className="mt-5 font-display text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-[1.05] tracking-[-0.015em]">Questions mothers ask us</h2>
          </Reveal>
          <FaqList
            items={[
              { q: "Is it safe to take herbal products during pregnancy?", a: "Some are, some aren't. That's why we only suggest pregnancy products after you've checked with your doctor, and we never recommend starting anything new in the first three months without approval." },
              { q: "How long should I use the fertility routine?", a: "Usually 2–3 months, with a check-in every 4–6 weeks. Stop as soon as pregnancy is confirmed, unless your doctor advises otherwise." },
              { q: "Can herbal care replace treatment from a gynaecologist?", a: "No. Herbal care can support your general wellbeing, but it doesn't replace medical diagnosis or treatment. Please keep seeing your doctor." },
              { q: "Is the packaging discreet?", a: "Yes. Parcels are plain, with no product names on the outside." },
            ]}
          />
          <p className="mt-10 flex gap-3 rounded-[calc(var(--radius-card)*0.6)] border border-brand-500/25 bg-ink-25 p-5 text-sm leading-relaxed text-ink-600">
            <Icon name="shield" size={18} className="mt-0.5 shrink-0 text-brand-500" />
            These products are traditional herbal preparations. They are not medicines, do not guarantee pregnancy, and are not a substitute for medical care. In an emergency — bleeding, severe pain, fever or reduced baby movement — go to a hospital straight away.
          </p>
        </div>
      </section>
    </>
  );
}
