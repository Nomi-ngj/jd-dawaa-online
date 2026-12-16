import { getSettings } from "@/lib/settings";
import { getProduct, getProducts } from "@/lib/queries";
import { S, formatPrice, waMsg } from "@/lib/catalog";
import { toCard } from "@/lib/shop";
import { ConsultForm, FormNote } from "@/components/forms";
import { FaqList } from "@/components/FaqList";
import { Icon } from "@/components/Icon";
import { MotherhoodJourney } from "@/components/MotherhoodJourney";
import { AddPackageButton } from "@/components/AddPackageButton";
import { Parallax, Reveal } from "@/components/motion";
import { Breadcrumb, ButtonLink, SectionHeader, WhatsAppButton } from "@/components/ui";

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
      <section className="container-site pt-6">
        <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Motherhood Care" }]} />
        <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <Reveal>
            <h1 className="text-display">Gentle support on the way to motherhood</h1>
            <p className="text-lead mt-8 max-w-xl text-ink-600">Traditional Unani care for women who are trying to conceive and for mothers-to-be — chosen with our hakeem, and always alongside your doctor.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="#journey" size="lg">Find your stage</ButtonLink>
              {S().whatsapp.showMotherhood ? <WhatsAppButton href={waMsg("motherhood")} size="lg">Talk privately</WhatsAppButton> : null}
            </div>
            <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[15px] text-ink-600">
              <li className="flex items-center gap-2"><Icon name="lock" size={17} className="text-herb-500" /> Private consultation</li>
              <li className="flex items-center gap-2"><Icon name="box" size={17} className="text-herb-500" /> Discreet packaging</li>
              <li className="flex items-center gap-2"><Icon name="cash" size={17} className="text-herb-500" /> Cash on Delivery</li>
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-banner)]">
            <Parallax className="absolute -inset-y-10 inset-x-0" distance={40}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/jd-rose-oil.jpg" alt="Rose petals and a glass bottle of oil" className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="section scroll-mt-28">
        <div className="container-site">
          <SectionHeader title="Where are you in your journey?" sub="Choose your stage to see a simple routine and the products that go with it." />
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
        <section className="container-site">
          <Reveal className="grid overflow-hidden rounded-[var(--radius-banner)] bg-ink-0 lg:grid-cols-2">
            <div className="relative min-h-[320px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={showPkg.images[0]} alt={showPkg.name} className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <div className="flex flex-col justify-center gap-6 p-8 md:p-14">
              <h2 className="text-h2">{showPkg.name}</h2>
              <p className="text-lead text-ink-600">{showPkg.short}</p>
              <ul className="space-y-3">
                {showPkg.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-ink-700"><Icon name="check" size={18} className="mt-1 shrink-0 text-herb-500" /> {b}</li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-5">
                <span className="font-display text-4xl tracking-[-0.02em]">{formatPrice(showPkg.price)}</span>
                {showPkg.oldPrice ? <span className="text-lg text-ink-400 line-through">{formatPrice(showPkg.oldPrice)}</span> : null}
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`/product/${showPkg.slug}`} size="lg">See the package</ButtonLink>
                <AddPackageButton line={{ slug: showPkg.slug, name: showPkg.name, size: showPkg.size, price: showPkg.price, image: showPkg.images[0] }} />
              </div>
            </div>
          </Reveal>
        </section>
      ) : (
        <section className="container-site">
          <Reveal className="flex flex-col items-start gap-6 rounded-[var(--radius-banner)] bg-ink-0 p-8 md:flex-row md:items-center md:justify-between md:p-14">
            <div>
              <h2 className="text-h2">The complete motherhood package</h2>
              <p className="text-lead mt-4 max-w-xl text-ink-600">All the products for your course, a written routine, and a private consultation with our hakeem — in one discreet box.</p>
            </div>
            <ButtonLink href="/consult" size="lg">Ask our hakeem about it</ButtonLink>
          </Reveal>
        </section>
      )}

      {/* Private consultation */}
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal>
            <h2 className="text-h2">Talk to our hakeem, privately</h2>
            <p className="text-lead mt-6 text-ink-600">Every woman&apos;s body is different. Share your situation and we&apos;ll suggest what may suit you — or tell you honestly when to see a doctor first. Your details stay private.</p>
            <p className="mt-6 text-ink-500">Prefer a female voice? Mention it in your message and we&apos;ll arrange it where possible.</p>
            {S().whatsapp.showMotherhood ? (
              <div className="mt-8">
                <WhatsAppButton href={waMsg("motherhood")} size="lg">Chat privately on WhatsApp</WhatsAppButton>
              </div>
            ) : null}
            <p className="mt-6 flex items-center gap-2 text-sm text-ink-500"><Icon name="lock" size={16} className="text-herb-500" /> Your details are never shared.</p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-[var(--radius-card)] bg-ink-0 p-6 md:p-10">
            <FormNote />
            <ConsultForm defaultConcern="Trying to conceive" />
          </Reveal>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-narrow">
          <SectionHeader title="Questions mothers ask us" />
          <FaqList
            items={[
              { q: "Is it safe to take herbal products during pregnancy?", a: "Some are, some aren't. That's why we only suggest pregnancy products after you've checked with your doctor, and we never recommend starting anything new in the first three months without approval." },
              { q: "How long should I use the fertility routine?", a: "Usually 2–3 months, with a check-in every 4–6 weeks. Stop as soon as pregnancy is confirmed, unless your doctor advises otherwise." },
              { q: "Can herbal care replace treatment from a gynaecologist?", a: "No. Herbal care can support your general wellbeing, but it doesn't replace medical diagnosis or treatment. Please keep seeing your doctor." },
              { q: "Is the packaging discreet?", a: "Yes. Parcels are plain, with no product names on the outside." },
            ]}
          />
          <p className="mt-10 flex gap-3 text-sm text-ink-500">
            <Icon name="shield" size={18} className="mt-0.5 shrink-0" />
            These products are traditional herbal preparations. They are not medicines, do not guarantee pregnancy, and are not a substitute for medical care. In an emergency — bleeding, severe pain, fever or reduced baby movement — go to a hospital straight away.
          </p>
        </div>
      </section>
    </>
  );
}
