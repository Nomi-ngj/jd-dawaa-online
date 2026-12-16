import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PAYMENT_METHODS, formatPrice, waLink } from "@/lib/catalog";
import { getOrderByNo, getOrderEvents } from "@/lib/queries";
import { Timeline } from "@/components/Tracking";
import { Reveal } from "@/components/motion";
import { ButtonLink, WhatsAppButton } from "@/components/ui";
import { ClaimPoints } from "@/components/ClaimPoints";
import { currentCustomer } from "@/lib/customer";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Order Confirmed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const o = await getOrderByNo(orderNo);
  if (!o) notFound();
  const mine = (await cookies()).get("jd_order")?.value === o.orderNo;
  if (!mine) redirect(`/track-order?no=${o.orderNo}`);
  const events = await getOrderEvents(o.id);
  const me = await currentCustomer();
  const pay = PAYMENT_METHODS.find((m) => m.id === o.payment)?.name ?? o.payment;
  const msg = `Assalam o Alaikum! I just placed order ${o.orderNo}.\n\n${o.items.map((i) => `• ${i.name} (${i.size}) × ${i.qty} = ${formatPrice(i.price * i.qty)}`).join("\n")}\n\nTotal: ${formatPrice(o.total)}\nPayment: ${pay}\nName: ${o.name}\nCity: ${o.city}\nAddress: ${o.address}`;
  return (
    <div className="container-site section max-w-4xl pt-10">
      <Reveal className="flex flex-col items-center gap-4 text-center">
        <div className="relative h-40 w-56 overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/jd-herbal-parcel-confirmed.jpg" alt="" className="h-full w-full object-cover" />
        </div>
        <p className="text-overline text-herb-600">Thank you, {o.name.split(" ")[0]}!</p>
        <h1 className="text-h1">Your order is confirmed</h1>
        <p className="max-w-xl text-ink-500">
          Order <strong className="text-ink-800">{o.orderNo}</strong> has been received. Our team will call or WhatsApp you shortly to confirm delivery. Estimated delivery: <strong>2–5 working days</strong>.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <WhatsAppButton href={waLink(msg)} size="lg">
            Send order on WhatsApp
          </WhatsAppButton>
          <ButtonLink href={`/track-order?no=${o.orderNo}`} variant="secondary" size="lg">
            Track Order
          </ButtonLink>
        </div>
        {o.payment !== "cod" ? <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm text-gold-700">You chose {pay}. Please message us on WhatsApp and we&apos;ll share payment details.</p> : null}
      </Reveal>

      {o.pointsStatus === "unclaimed" && o.pointsEarned > 0 ? (
        <Reveal delay={0.05} className="mt-12">
          <ClaimPoints orderNo={o.orderNo} points={o.pointsEarned} firstName={o.firstName} lastName={o.lastName} email={o.email} signedInAs={me ? `${me.firstName} (${me.email})` : null} />
        </Reveal>
      ) : o.pointsStatus === "claimed" && o.pointsEarned > 0 ? (
        <Reveal delay={0.05} className="mt-12 flex flex-wrap items-center gap-4 rounded-2xl border border-gold-300 bg-gold-100/60 p-5">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-500 text-on-accent"><Icon name="star" size={22} fill="currentColor" /></span>
          <p className="flex-1 text-sm text-ink-700"><strong className="text-base text-ink-800">{o.pointsEarned.toLocaleString("en-PK")} points</strong> added to your account — usable once this order is delivered.</p>
          <ButtonLink href="/account" variant="secondary" size="sm">My points</ButtonLink>
        </Reveal>
      ) : null}

      <Reveal delay={0.1} className="mt-6 rounded-2xl border border-ink-200 bg-white p-6">
        <Timeline status={o.status} events={events} />
      </Reveal>

      <Reveal delay={0.15} className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-4 font-display text-xl font-semibold">Order summary</h2>
          <ul className="space-y-3">
            {o.items.map((i) => (
              <li key={i.slug + i.size} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
                <span className="flex-1 text-sm">
                  <span className="block font-medium">{i.name}</span>
                  <span className="text-ink-500">
                    {i.size} × {i.qty}
                  </span>
                </span>
                <span className="text-sm font-semibold">{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-ink-200 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">Subtotal</dt><dd>{formatPrice(o.subtotal)}</dd></div>
            {o.discount ? <div className="flex justify-between text-herb-600"><dt>Points discount ({o.pointsRedeemed.toLocaleString("en-PK")} pts)</dt><dd>− {formatPrice(o.discount)}</dd></div> : null}
            <div className="flex justify-between"><dt className="text-ink-500">Delivery</dt><dd>{o.delivery ? formatPrice(o.delivery) : "Free"}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd className="text-brand-500">{formatPrice(o.total)}</dd></div>
          </dl>
        </div>
        <div className="space-y-1 rounded-2xl border border-ink-200 bg-white p-6 text-sm">
          <h2 className="mb-3 font-display text-lg font-semibold">Delivery to</h2>
          <p className="font-medium">{o.name}</p>
          <p className="text-ink-600">{o.phone}</p>
          <p className="text-ink-600">{o.address}{o.area ? `, ${o.area}` : ""}</p>
          <p className="text-ink-600">{o.city}</p>
          <p className="pt-3 text-ink-500">Payment: <strong className="text-ink-800">{pay}</strong></p>
        </div>
      </Reveal>
      <p className="mt-8 text-center">
        <Link href="/shop" className="link-underline font-semibold text-herb-600">Continue shopping →</Link>
      </p>
    </div>
  );
}
