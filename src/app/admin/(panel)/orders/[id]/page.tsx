import { getSettings } from "@/lib/settings";
import { asksProof } from "@/lib/site-settings";
import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById, getOrderByNo, getOrderEvents } from "@/lib/queries";
import { ORDER_STATUSES } from "@/lib/types";
import { formatPrice, paymentName } from "@/lib/catalog";
import { Card, PageTitle, PaymentPill, StatusPill, fmtDate } from "../../../ui";
import { paymentCheckAction, updateOrderAction } from "../../../actions";
import { btnClass } from "@/components/ui";
import { WhatsAppIcon } from "@/components/Icon";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const settings = await getSettings();
  const brand = settings.brand.name;
  const { id } = await params;
  const o = /^\d+$/.test(id) ? await getOrderById(Number(id)) : await getOrderByNo(id); // the order number works in the address too
  if (!o) notFound();
  const events = await getOrderEvents(o.id);
  const intl = o.phone.replace(/\D/g, "").replace(/^0/, "92");
  const msg = `Assalam o Alaikum ${o.name}, this is ${brand} about your order ${o.orderNo} (${formatPrice(o.total)}). Your order status: ${o.status}.${o.trackingNo ? ` Tracking #: ${o.trackingNo} (${o.courier ?? ""}).` : ""}`;
  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-block text-sm font-semibold text-herb-600">← All orders</Link>
      <PageTitle title={o.orderNo} sub={`Placed ${fmtDate(o.createdAt)}`} action={<StatusPill status={o.status} />} />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">Items</h2>
            <ul className="divide-y divide-ink-100">
              {o.items.map((i) => (
                <li key={i.slug + i.size} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <span className="flex-1 text-sm"><span className="block font-medium">{i.name}</span><span className="text-ink-500">{i.size} • {formatPrice(i.price)} × {i.qty}</span></span>
                  <span className="font-semibold">{formatPrice(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-ink-200 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Subtotal</dt><dd>{formatPrice(o.subtotal)}</dd></div>
              {o.discount ? <div className="flex justify-between text-herb-600"><dt>Points discount ({o.pointsRedeemed} pts)</dt><dd>− {formatPrice(o.discount)}</dd></div> : null}
              <div className="flex justify-between"><dt className="text-ink-500">Delivery</dt><dd>{o.delivery ? formatPrice(o.delivery) : "Free"}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatPrice(o.total)}</dd></div>
            </dl>
          </Card>
          <Card className="p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">History</h2>
            <ol className="space-y-2 text-sm">
              {events.map((e, i) => (
                <li key={i} className="flex items-center gap-3"><StatusPill status={e.status} /><span className="text-ink-500">{fmtDate(e.at)}</span></li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="space-y-6">
          {o.payment !== "cod" ? (
            <Card className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold">Payment</h2>
                <PaymentPill status={o.paymentStatus} />
              </div>
              <p className="text-sm text-ink-600">{paymentName(o.payment)} · {formatPrice(o.total)}. Check that this amount reached your account before confirming.</p>
              {o.paymentProof ? (
                <a href={`/admin/payment-proofs/${o.paymentProof}`} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-ink-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/admin/payment-proofs/${o.paymentProof}`} alt="Payment screenshot from the customer" className="max-h-96 w-full object-contain bg-ink-25" />
                </a>
              ) : (
                <p className="rounded-xl bg-gold-100 p-3 text-sm text-gold-700">{asksProof(settings.catalog.payments.find((m) => m.id === o.payment)) ? "No screenshot yet. The customer can still send it from their order page, or on WhatsApp." : "This method doesn't ask for a screenshot. Look for the payment in your account."}</p>
              )}
              {o.paymentStatus !== "verified" ? (
                <div className="flex flex-wrap gap-2">
                  <form action={paymentCheckAction}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="result" value="verified" /><button className={btnClass("primary", "sm")}>Payment received</button></form>
                  {o.paymentStatus !== "rejected" ? <form action={paymentCheckAction}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="result" value="rejected" /><button className={btnClass("secondary", "sm")}>Not received</button></form> : null}
                </div>
              ) : (
                <form action={paymentCheckAction}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="result" value="rejected" /><button className="text-sm text-ink-500 underline">Undo: mark as not received</button></form>
              )}
            </Card>
          ) : null}
          <Card className="p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">Update order</h2>
            <form action={updateOrderAction} className="space-y-4">
              <input type="hidden" name="id" value={o.id} />
              <div>
                <label className="label" htmlFor="status">Status</label>
                <select id="status" name="status" defaultValue={o.status} className="input">
                  {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="courier">Courier</label>
                <input id="courier" name="courier" defaultValue={o.courier ?? ""} placeholder="TCS, Leopards, M&P, PostEx…" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="trackingNo">Tracking number</label>
                <input id="trackingNo" name="trackingNo" defaultValue={o.trackingNo ?? ""} className="input" />
              </div>
              <button className={btnClass("primary", "md", "w-full")}>Save changes</button>
            </form>
          </Card>
          <Card className="space-y-1 p-6 text-sm">
            <h2 className="mb-3 font-display text-xl font-semibold">Customer</h2>
            <p className="font-semibold">{o.name}</p>
            <p>{o.phone}</p>
            {o.email ? <p>{o.email}</p> : null}
            <p className="pt-2 text-ink-600">{o.address}{o.area ? `, ${o.area}` : ""}</p>
            <p className="text-ink-600">{o.city}</p>
            {o.landmark ? <p className="text-ink-500">Landmark: {o.landmark}</p> : null}
            <p className="pt-2">Loyalty: <strong>{o.pointsEarned} pts</strong> — {o.pointsStatus === "claimed" ? (o.customerId ? "member" : "claimed") : o.pointsStatus === "unclaimed" ? "guest, not saved yet" : o.pointsStatus === "forfeited" ? "guest skipped" : "—"}</p>
            <p className="pt-1">Payment: <strong>{paymentName(o.payment)}</strong></p>
            {o.notes ? <p className="mt-3 rounded-lg bg-gold-100 p-3 text-gold-700">Note: {o.notes}</p> : null}
            <div className="flex flex-wrap gap-2 pt-4">
              <a href={`https://wa.me/${intl}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className={btnClass("whatsapp", "sm")}><WhatsAppIcon size={16} /> WhatsApp customer</a>
              <a href={`tel:${o.phone}`} className={btnClass("secondary", "sm")}>Call</a>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
