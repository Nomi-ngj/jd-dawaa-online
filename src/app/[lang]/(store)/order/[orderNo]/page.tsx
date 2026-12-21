import Link from "@/components/Link";
import { TrackPurchase } from "@/components/TrackPurchase";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { getProducts } from "@/lib/queries";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PAYMENT_METHODS, formatPrice } from "@/lib/catalog";
import { getOrderByNo, getOrderEvents } from "@/lib/queries";
import { Timeline } from "@/components/Tracking";
import { Reveal } from "@/components/motion";
import { ButtonLink } from "@/components/ui";
import { ClaimPoints } from "@/components/ClaimPoints";
import { currentCustomer } from "@/lib/customer";
import { Icon } from "@/components/Icon";

type P = { params: Promise<{ lang: string; orderNo: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("your_order_is_confirmed"), robots: { index: false } };
}

export default async function OrderPage({ params }: P) {
  const { lang, orderNo } = await params;
  const t = await getT(lang);
  const o = await getOrderByNo(orderNo);
  if (!o) notFound();
  const mine = (await cookies()).get("jd_order")?.value === o.orderNo;
  if (!mine) redirect(`/${lang}/track-order?no=${o.orderNo}`);
  const events = await getOrderEvents(o.id);
  const me = await currentCustomer();
  const pay = PAYMENT_METHODS.some((m) => m.id === o.payment) ? t(`pay_${o.payment}`) : o.payment;
  // item names in the visitor's language
  const names = Object.fromEntries((await getProducts({ slugs: o.items.map((i) => i.slug), includeInactive: true })).map((p) => [p.slug, localProduct(p, t).name]));
  return (
    <div className="container-site section max-w-4xl pt-10">
      <TrackPurchase orderNo={o.orderNo} total={o.total} />
      <Reveal className="flex flex-col items-center gap-4 text-center">
        <div className="relative h-40 w-56 overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/jd-herbal-parcel-confirmed.jpg" alt="" className="h-full w-full object-cover" />
        </div>
        <p className="text-overline text-herb-600">{t("thank_you_name", { name: o.name.split(" ")[0] })}</p>
        <h1 className="text-h1">{t("your_order_is_confirmed")}</h1>
        <p className="max-w-xl text-ink-500">
          {t("order_received_text", { order: o.orderNo })}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <ButtonLink href={`/track-order?no=${o.orderNo}`} size="lg">
            {t("track_order")}
          </ButtonLink>
        </div>
        {o.payment !== "cod" ? <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm text-gold-700">{t("you_chose_payment", { method: pay })}</p> : null}
      </Reveal>

      {o.pointsStatus === "unclaimed" && o.pointsEarned > 0 ? (
        <Reveal delay={0.05} className="mt-12">
          <ClaimPoints orderNo={o.orderNo} points={o.pointsEarned} firstName={o.firstName} lastName={o.lastName} email={o.email} signedInAs={me ? `${me.firstName} (${me.email})` : null} />
        </Reveal>
      ) : o.pointsStatus === "claimed" && o.pointsEarned > 0 ? (
        <Reveal delay={0.05} className="mt-12 flex flex-wrap items-center gap-4 rounded-2xl border border-gold-300 bg-gold-100/60 p-5">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-500 text-on-accent"><Icon name="star" size={22} fill="currentColor" /></span>
          <p className="flex-1 text-sm text-ink-700">{t("points_added_to_account", { count: o.pointsEarned.toLocaleString("en-PK") })}</p>
          <ButtonLink href="/account" variant="secondary" size="sm">{t("my_points")}</ButtonLink>
        </Reveal>
      ) : null}

      <Reveal delay={0.1} className="mt-6 rounded-2xl border border-ink-200 bg-white p-6">
        <Timeline status={o.status} events={events} />
      </Reveal>

      <Reveal delay={0.15} className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-4 font-display text-xl font-semibold">{t("order_summary")}</h2>
          <ul className="space-y-3">
            {o.items.map((i) => (
              <li key={i.slug + i.size} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
                <span className="flex-1 text-sm">
                  <span className="block font-medium">{names[i.slug] ?? i.name}</span>
                  <span className="text-ink-500">
                    {i.size} × {i.qty}
                  </span>
                </span>
                <span className="text-sm font-semibold">{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-ink-200 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">{t("subtotal")}</dt><dd>{formatPrice(o.subtotal)}</dd></div>
            {o.discount ? <div className="flex justify-between text-herb-600"><dt>{t("points_discount_n", { count: o.pointsRedeemed.toLocaleString("en-PK") })}</dt><dd>− {formatPrice(o.discount)}</dd></div> : null}
            <div className="flex justify-between"><dt className="text-ink-500">{t("delivery")}</dt><dd>{o.delivery ? formatPrice(o.delivery) : t("free")}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>{t("total")}</dt><dd className="text-brand-500">{formatPrice(o.total)}</dd></div>
          </dl>
        </div>
        <div className="space-y-1 rounded-2xl border border-ink-200 bg-white p-6 text-sm">
          <h2 className="mb-3 font-display text-lg font-semibold">{t("delivery_to")}</h2>
          <p className="font-medium">{o.name}</p>
          <p className="text-ink-600" dir="ltr">{o.phone}</p>
          <p className="text-ink-600">{o.address}{o.area ? `, ${o.area}` : ""}</p>
          <p className="text-ink-600">{o.city}</p>
          <p className="pt-3 text-ink-500">{t("payment")}: <strong className="text-ink-800">{pay}</strong></p>
        </div>
      </Reveal>
      <p className="mt-8 text-center">
        <Link href="/shop" className="link-underline font-semibold text-herb-600">{t("continue_shopping")}</Link>
      </p>
    </div>
  );
}
