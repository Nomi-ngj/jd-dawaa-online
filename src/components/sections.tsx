import Link from "./Link";
import { waLink } from "@/lib/catalog";
import { getPosts } from "@/lib/content";
import type { T } from "@/lib/i18n/core";
import { localPost } from "@/lib/i18n/localize";
import type { Review } from "@/lib/reviews";
import { Icon } from "./Icon";
import { Reveal, Stagger, StaggerItem } from "./motion";
import { Aurora } from "./PageTransition";
import { ButtonLink, SectionHeader, WhatsAppButton } from "./ui";

/** Quiet line of promises (from Admin → Settings → Promises). */
export function TrustStrip({ t, className = "", dark }: { t: T; className?: string; dark?: boolean }) {
  const items = t("promises").split("\n").map((x) => x.trim()).filter(Boolean);
  const icons = ["leaf", "cash", "truck", "refresh", "shield"];
  return (
    <ul className={`flex flex-wrap items-center gap-x-10 gap-y-3 ${dark ? "text-ink-0/75" : "text-ink-600"} ${className}`}>
      {items.map((x, i) => (
        <li key={x} className="flex items-center gap-2.5 text-[15px]">
          <Icon name={icons[i % icons.length]} size={18} className={dark ? "text-gold-300" : "text-herb-500"} />
          {x}
        </li>
      ))}
    </ul>
  );
}

export function ConsultBand({ t }: { t: T }) {
  return (
    <section className="container-site">
      <div className="tone-fixed relative isolate overflow-hidden rounded-[var(--radius-banner)] [clip-path:inset(0_round_var(--radius-banner))] px-6 py-20 text-center text-ink-0 md:py-28">
        <Aurora className="-z-10" />
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="text-h2 text-ink-0">{t("consult_band_title")}</h2>
          <p className="text-lead mx-auto mt-5 max-w-xl text-ink-0/75">{t("consult_band_text")}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <WhatsAppButton href={waLink(t("whatsapp_hakeem"))} size="lg">
              {t("message_the_hakeem")}
            </WhatsAppButton>
            <ButtonLink href="/consult" variant="gold" size="lg">
              {t("book_a_call")}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Newest real reviews (Admin → Reviews). Shows nothing until there are some. */
export function Reviews({ t, reviews }: { t: T; reviews: Review[] }) {
  if (!reviews.length) return null;
  return (
    <section className="section">
      <div className="container-site">
        <SectionHeader title={t("reviews_title")} />
        <Stagger className="grid gap-x-12 gap-y-14 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <StaggerItem key={r.id}>
              <figure className="flex h-full flex-col">
                <span className="mb-6 flex gap-0.5 text-gold-500" role="img" aria-label={t("stars_count", { count: r.rating })}>
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Icon key={i} name="star" size={15} fill="currentColor" strokeWidth={1} />
                  ))}
                </span>
                <blockquote dir="auto" className="flex-1 font-display text-[22px] leading-[1.35] tracking-[-0.015em] text-ink-800">&ldquo;{r.text}&rdquo;</blockquote>
                <figcaption className="mt-6 text-sm text-ink-500">
                  {[r.name, r.city].filter(Boolean).join(", ")}
                  {r.product && r.slug ? <> · <Link href={`/product/${r.slug}`} className="underline underline-offset-2">{r.product}</Link></> : null}
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export async function BlogCards({ t, limit = 3, exclude }: { t: T; limit?: number; exclude?: string }) {
  const posts = (await getPosts()).filter((p) => p.slug !== exclude).slice(0, limit).map((p) => localPost(p, t));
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
              {t("post_meta", { category: p.category, time: p.readTime })}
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
