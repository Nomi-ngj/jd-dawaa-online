import Link from "next/link";
import { waLink } from "@/lib/catalog";
import { POSTS, TESTIMONIALS } from "@/lib/content";
import { Icon } from "./Icon";
import { Reveal, Stagger, StaggerItem } from "./motion";
import { ButtonLink, LeafDecor, SectionHeader, Stars, WhatsAppButton } from "./ui";

export function TrustStrip({ className = "" }: { className?: string }) {
  const items = [
    { icon: "leaf", title: "100% Pure", text: "No fillers or mineral oil" },
    { icon: "cash", title: "Cash on Delivery", text: "Pay when it arrives" },
    { icon: "truck", title: "Nationwide Delivery", text: "2–5 working days" },
    { icon: "refresh", title: "Easy Returns", text: "Damaged? We replace it" },
  ];
  return (
    <Stagger className={`grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 ${className}`}>
      {items.map((i) => (
        <StaggerItem key={i.title} className="flex items-center gap-3 rounded-2xl border border-ink-200 bg-white p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-herb-50 text-herb-500">
            <Icon name={i.icon} size={22} />
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink-800 md:text-[15px]">{i.title}</span>
            <span className="block text-xs text-ink-500 md:text-sm">{i.text}</span>
          </span>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function ConsultBand({ dark = true }: { dark?: boolean }) {
  return (
    <section className={`relative overflow-hidden ${dark ? "bg-ink-800 text-ink-50" : "bg-herb-50"}`}>
      <LeafDecor className="absolute -left-12 bottom-0 h-64 w-64 text-gold-500/15" />
      <div className="container-site section relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <Reveal className="max-w-2xl">
          <p className="text-overline mb-3 text-gold-500">Personal guidance</p>
          <h2 className={`text-h2 ${dark ? "text-white" : "text-ink-800"}`}>Not sure what&apos;s right for you? Talk to our Hakeem.</h2>
          <p className={`mt-3 text-base leading-relaxed ${dark ? "text-ink-200" : "text-ink-600"}`}>Share your concern privately and get a simple herbal routine suited to you — free of charge, on WhatsApp or a call.</p>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-wrap gap-3">
          <WhatsAppButton href={waLink("Assalam o Alaikum, I'd like to consult the hakeem.")} size="lg" />
          <ButtonLink href="/consult" variant={dark ? "gold" : "secondary"} size="lg">
            Book a Consultation
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}

export function Reviews() {
  return (
    <section className="section">
      <div className="container-site">
        <SectionHeader overline="Loved across Pakistan" title="What our customers say" />
        <Stagger className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {TESTIMONIALS.map((t) => (
            <StaggerItem key={t.name} className="flex h-full flex-col gap-4 rounded-2xl border border-ink-200 bg-white p-6">
              <Stars rating={t.rating} size={16} />
              <p className="flex-1 text-[15px] leading-relaxed text-ink-700">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-100 font-display font-semibold text-gold-700">{t.name[0]}</span>
                <span>
                  <span className="block text-sm font-semibold">{t.name}</span>
                  <span className="block text-xs text-ink-500">{t.city} • Verified buyer</span>
                </span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function BlogCards({ limit = 3, exclude }: { limit?: number; exclude?: string }) {
  const posts = POSTS.filter((p) => p.slug !== exclude).slice(0, limit);
  return (
    <Stagger className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
      {posts.map((p) => (
        <StaggerItem key={p.slug}>
          <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-shadow duration-200 hover:shadow-[var(--shadow-card)]">
            <div className="aspect-[16/10] overflow-hidden bg-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <span className="text-overline text-herb-500">
                {p.category} • {p.readTime}
              </span>
              <h3 className="font-display text-xl font-semibold leading-snug text-ink-800 group-hover:text-brand-600">{p.title}</h3>
              <p className="text-sm text-ink-500">{p.excerpt}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-herb-600">
                Read article <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
