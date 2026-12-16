import Link from "next/link";
import { S, waLink } from "@/lib/catalog";
import { POSTS, TESTIMONIALS } from "@/lib/content";
import { Icon } from "./Icon";
import { Reveal, Stagger, StaggerItem } from "./motion";
import { Aurora } from "./PageTransition";
import { ButtonLink, SectionHeader, WhatsAppButton } from "./ui";

/** Quiet line of promises (from Admin → Settings → Promises). */
export function TrustStrip({ className = "", dark }: { className?: string; dark?: boolean }) {
  const items = S().content.promises.split("\n").map((x) => x.trim()).filter(Boolean);
  const icons = ["leaf", "cash", "truck", "refresh", "shield"];
  return (
    <ul className={`flex flex-wrap items-center gap-x-10 gap-y-3 ${dark ? "text-ink-0/75" : "text-ink-600"} ${className}`}>
      {items.map((t, i) => (
        <li key={t} className="flex items-center gap-2.5 text-[15px]">
          <Icon name={icons[i % icons.length]} size={18} className={dark ? "text-gold-300" : "text-herb-500"} />
          {t}
        </li>
      ))}
    </ul>
  );
}

export function ConsultBand() {
  return (
    <section className="container-site">
      <div className="tone-fixed relative isolate overflow-hidden rounded-[var(--radius-banner)] [clip-path:inset(0_round_var(--radius-banner))] px-6 py-20 text-center text-ink-0 md:py-28">
        <Aurora className="-z-10" />
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="text-h2 text-ink-0">Not sure which oil is right for you?</h2>
          <p className="text-lead mx-auto mt-5 max-w-xl text-ink-0/75">Tell our hakeem what&apos;s bothering you. You&apos;ll get a simple routine back on WhatsApp — free, and private.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <WhatsAppButton href={waLink("Assalam o Alaikum, I'd like to consult the hakeem.")} size="lg">
              Message the hakeem
            </WhatsAppButton>
            <ButtonLink href="/consult" variant="gold" size="lg">
              Book a call
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Reviews() {
  return (
    <section className="section">
      <div className="container-site">
        <SectionHeader title="Families who switched to JD" />
        <Stagger className="grid gap-x-12 gap-y-14 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t) => (
            <StaggerItem key={t.name}>
              <figure className="flex h-full flex-col">
                <span className="mb-6 flex gap-0.5 text-gold-500" aria-label={`${t.rating} stars`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Icon key={i} name="star" size={15} fill="currentColor" strokeWidth={1} />
                  ))}
                </span>
                <blockquote className="flex-1 font-display text-[22px] leading-[1.35] tracking-[-0.015em] text-ink-800">&ldquo;{t.text}&rdquo;</blockquote>
                <figcaption className="mt-6 text-sm text-ink-500">
                  {t.name}, {t.city}
                </figcaption>
              </figure>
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
    <Stagger className="grid gap-x-8 gap-y-14 md:grid-cols-3">
      {posts.map((p) => (
        <StaggerItem key={p.slug}>
          <Link href={`/blog/${p.slug}`} className="group block">
            <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-img)] bg-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-enter)] group-hover:scale-[1.05]" />
            </div>
            <p className="mt-5 text-sm text-ink-500">
              {p.category}, {p.readTime}
            </p>
            <h3 className="mt-2 font-display text-[24px] leading-[1.2] tracking-[-0.02em] text-ink-800">
              <span className="link-underline">{p.title}</span>
            </h3>
            <p className="mt-2 text-ink-500">{p.excerpt}</p>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
