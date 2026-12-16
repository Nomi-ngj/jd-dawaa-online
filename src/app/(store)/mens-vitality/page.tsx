import { getSettings } from "@/lib/settings";
import { getProducts, getProduct } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { ShopView } from "@/components/ShopView";
import { ConsultForm, FormNote } from "@/components/forms";
import { Icon } from "@/components/Icon";
import { Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Breadcrumb, ButtonLink, SectionHeader, WhatsAppButton } from "@/components/ui";
import { S, formatPrice, waMsg } from "@/lib/catalog";
import { FaqList } from "@/components/FaqList";

export const metadata = { title: "Men's Vitality", description: "Discreet, time-tested herbal formulas for men's strength, stamina and vitality." };

export default async function MensPage() {
  await getSettings();
  const products = (await getProducts({ category: "mens-vitality" })).concat((await getProduct("vitality-kit")) ?? []);
  const spotlight = products.find((p) => p.slug === "king-power-syrup") ?? products[0];
  const kit = products.find((p) => p.slug === "vitality-kit");
  return (
    <div className="tone-fixed bg-ink-900 text-ink-50">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-site grid items-center gap-10 py-12 md:py-20 lg:grid-cols-2">
          <div>
            <Breadcrumb dark items={[{ href: "/", label: "Home" }, { label: "Men's Vitality" }]} />
            <Reveal>
              <p className="text-overline mb-3 mt-6 text-gold-500">Private and discreet</p>
              <h1 className="text-display text-gold-300">Natural Strength & Vitality for Men</h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-200">Time-tested Unani formulas made with shilajit, honey, nuts and select herbs — delivered in plain packaging with complete privacy.</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#products" size="lg" className="!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none">Shop the range</ButtonLink>
              <ButtonLink href="#private-consult" variant="gold" size="lg">Private Consultation</ButtonLink>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-banner)] border border-gold-700/30">
            <Parallax className="absolute -inset-y-8 inset-x-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/jd-king-power-syrup-120ml.jpg" alt="Herbal tonic with saffron, honey and roots" className="h-full w-full object-cover" />
            </Parallax>
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 to-transparent" />
          </Reveal>
        </div>
      </section>

      {/* Privacy strip */}
      <section className="border-y border-gold-700/20 bg-ink-800">
        <Stagger className="container-site grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          {[
            { i: "box", t: "Discreet Plain Packaging" },
            { i: "lock", t: "Private Billing Name" },
            { i: "chat", t: "Confidential Consultation" },
            { i: "cash", t: "Cash on Delivery" },
          ].map((x) => (
            <StaggerItem key={x.t} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-700/40 text-gold-500">
                <Icon name={x.i} size={20} />
              </span>
              <span className="text-sm font-medium text-ink-100">{x.t}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Shop by need */}
      <section className="section">
        <div className="container-site">
          <SectionHeader dark overline="Shop by need" title="Find what suits you" />
          <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { i: "bolt", t: "Stamina & Energy", d: "Daily tonics for lasting energy" },
              { i: "shield", t: "Strength & Vigour", d: "Traditional majoons with nuts & honey" },
              { i: "sparkle", t: "Vitality Support", d: "Shilajit-based formulas" },
              { i: "leaf", t: "Daily Wellness", d: "Gentle support for everyday health" },
            ].map((x) => (
              <StaggerItem key={x.t}>
                <a href="#products" className="group flex h-full flex-col gap-3 rounded-2xl border border-gold-700/30 bg-ink-800 p-5 transition-colors hover:border-gold-500/60">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gold-500/10 text-gold-500 transition-colors group-hover:bg-gold-500 group-hover:text-on-accent">
                    <Icon name={x.i} size={22} />
                  </span>
                  <span className="font-display text-lg font-semibold text-ink-50">{x.t}</span>
                  <span className="text-sm text-ink-300">{x.d}</span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="section scroll-mt-28 pt-0">
        <div className="container-site">
          <SectionHeader dark overline="Products" title="Men's Vitality Range" />
          <ShopView products={products.map(toShop)} showCategoryFilter={false} dark />
        </div>
      </section>

      {/* Spotlight */}
      {spotlight ? (
        <section className="section bg-ink-800">
          <div className="container-site grid items-center gap-10 lg:grid-cols-2">
            <Reveal className="overflow-hidden rounded-[var(--radius-banner)] border border-gold-700/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={spotlight.images[0]} alt={spotlight.name} className="aspect-[4/3] w-full object-cover" />
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-overline text-gold-500">Featured</p>
              <h2 className="text-h2 mt-2 text-gold-300">{spotlight.name}</h2>
              <p className="mt-3 text-ink-200">{spotlight.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Shilajit", "Honey", "Saffron", "Dates", "Nuts"].map((x) => (
                  <span key={x} className="rounded-full border border-gold-700/40 px-3 py-1.5 text-sm text-ink-100">{x}</span>
                ))}
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-ink-900 p-4">
                  <p className="font-semibold text-ink-50">How to use</p>
                  <p className="mt-1 text-sm text-ink-300">{spotlight.howToUse}</p>
                </div>
                <div className="rounded-2xl bg-ink-900 p-4">
                  <p className="font-semibold text-ink-50">Who it&apos;s for</p>
                  <p className="mt-1 text-sm text-ink-300">Adult men looking for traditional herbal support for energy and stamina.</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <span className="font-display text-3xl font-bold text-gold-300">{formatPrice(spotlight.price)}</span>
                <ButtonLink href={`/product/${spotlight.slug}`} size="lg" className="!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none">View product</ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {kit ? (
        <section className="section">
          <div className="container-site">
            <Reveal className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-banner)] border border-gold-700/40 bg-gradient-to-br from-ink-800 to-ink-900 p-8 md:flex-row md:items-center md:p-12">
              <div>
                <p className="text-overline text-gold-500">{kit.badge}</p>
                <h2 className="text-h2 mt-2 text-gold-300">{kit.name}</h2>
                <p className="mt-2 max-w-lg text-ink-200">{kit.short}</p>
              </div>
              <div className="flex items-center gap-5">
                <div>
                  <p className="font-display text-3xl font-bold text-gold-300">{formatPrice(kit.price)}</p>
                  {kit.oldPrice ? <p className="text-ink-400 line-through">{formatPrice(kit.oldPrice)}</p> : null}
                </div>
                <ButtonLink href={`/product/${kit.slug}`} size="lg" className="!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none">Get the kit</ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Private consult */}
      <section id="private-consult" className="section scroll-mt-28 bg-ink-800">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="text-overline text-gold-500">Talk to a Hakeem privately</p>
            <h2 className="text-h2 mt-2 text-gold-300">Confidential guidance, no judgement</h2>
            <p className="mt-3 text-ink-200">Every man is different. Share your concern privately and our hakeem will suggest what may suit you — or tell you honestly if you should see a doctor first.</p>
            {S().whatsapp.showMens ? (
              <div className="mt-6">
                <WhatsAppButton href={waMsg("mens")} size="lg">Chat privately on WhatsApp</WhatsAppButton>
              </div>
            ) : null}
            <p className="mt-6 flex items-center gap-2 text-sm text-ink-300"><Icon name="lock" size={16} className="text-gold-500" /> Your details are never shared.</p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-2xl bg-ink-50 p-6 text-ink-800">
            <FormNote />
            <ConsultForm compact defaultConcern="Men's Vitality" />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site max-w-3xl">
          <SectionHeader dark title="Frequently asked questions" />
          <FaqList
            dark
            items={[
              { q: "Is the packaging discreet?", a: "Yes. All men's products are shipped in plain packaging with no product name on the outside. The parcel shows only 'JD Online'." },
              { q: "How long before I see results?", a: "Traditional tonics work gradually. Most people take them regularly for 4–8 weeks alongside good food, sleep and exercise." },
              { q: "Can I use it with other medicines?", a: "If you take regular medicines, please consult your doctor or our hakeem before starting any herbal product." },
              { q: "Is it safe with diabetes or blood pressure?", a: "Some formulas contain honey or warming herbs. If you have diabetes, high blood pressure or heart disease, consult a doctor first." },
            ]}
          />
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold-700/40 bg-ink-800 p-5 text-sm text-ink-200">
            <Icon name="shield" size={20} className="shrink-0 text-gold-500" />
            <p><strong className="text-gold-300">Adults 18+ only.</strong> Consult a hakeem or doctor if you have heart disease, high blood pressure, diabetes, or take regular medicines. Herbal products are not a substitute for medical treatment.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
