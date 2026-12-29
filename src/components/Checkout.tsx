"use client";

import { cityKey } from "@/lib/i18n/core";
import Link from "./Link";
import { useLangRouter } from "./useLangRouter";
import { useI18n, useT } from "./I18nProvider";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { track } from "./Analytics";
import { PaymentDetails, ProofUpload } from "./PaymentDetails";
import { S, cities, paymentMethods, deliveryFor, deliveryKnown, formatPrice, maxRedeemable, pointsFor, pointsValue } from "@/lib/catalog";
import { asksProof } from "@/lib/site-settings";
import { useStore } from "./StoreProvider";
import { FreeDeliveryBar, QtyStepper } from "./CartDrawer";
import { Field } from "./forms";
import { Icon } from "./Icon";
import { RollingNumber } from "./motion";
import { btnClass } from "./ui";
import { CartSkeleton, FormSkeleton } from "./Skeletons";

function Summary({ compact, discount = 0, city }: { compact?: boolean; discount?: number; city?: string }) {
  const { cart, subtotal } = useStore();
  const t = useT();
  const delivery = deliveryFor(subtotal, city);
  const known = deliveryKnown(subtotal, city);
  const earn = pointsFor(subtotal - discount);
  return (
    <div className="space-y-4">
      {!compact ? (
        <ul className="space-y-3">
          {cart.map((l) => (
            <li key={l.slug + l.size} className="flex items-center gap-3">
              <span className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
                <span className="absolute -end-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink-700 px-1 text-[11px] font-bold text-white">{l.qty}</span>
              </span>
              <span className="flex-1 text-sm">
                <span className="block font-medium text-ink-800">{l.name}</span>
                <span className="text-ink-500">{l.size}</span>
              </span>
              <span className="text-sm font-semibold">{formatPrice(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <dl className="space-y-2 border-t border-ink-200 pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-ink-500">{t("subtotal")}</dt>
          <dd className="font-medium">
            <RollingNumber value={subtotal} format={formatPrice} />
          </dd>
        </div>
        <AnimatePresence initial={false}>
          {discount ? (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex justify-between text-herb-600">
              <dt>{t("points_discount")}</dt>
              <dd className="font-medium">− {formatPrice(discount)}</dd>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="flex justify-between">
          <dt className="text-ink-500">{t("delivery")}</dt>
          <dd className="font-medium">
            {!known ? <span className="text-sm text-ink-500">{t("delivery_by_city")}</span> : delivery === 0 ? <span className="text-herb-600">{t("free")}</span> : <RollingNumber value={delivery} format={formatPrice} />}
          </dd>
        </div>
        <div className="flex justify-between border-t border-ink-200 pt-3 text-lg">
          <dt className="font-semibold">{t("total")}</dt>
          <dd className="font-bold text-brand-500">
            <RollingNumber value={subtotal - discount + (known ? delivery : 0)} format={formatPrice} />
          </dd>
        </div>
      </dl>
      {earn > 0 ? (
        <p className="flex items-center gap-2 rounded-xl bg-gold-100 px-3 py-2 text-sm text-gold-700">
          <Icon name="star" size={16} fill="currentColor" /> {t("you_will_earn_points", { points: earn.toLocaleString("en-PK") })}
        </p>
      ) : null}
    </div>
  );
}

export function CartPageView() {
  const { cart, subtotal, setQty, remove, hydrated } = useStore();
  const t = useT();
  if (!hydrated) return <CartSkeleton />;
  if (!cart.length)
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-herb-50 text-herb-500">
          <Icon name="cart" size={36} />
        </span>
        <p className="font-display text-2xl font-semibold">{t("your_cart_is_empty")}</p>
        <p className="text-ink-500">{t("nothing_added_yet")}</p>
        <Link href="/shop" className={btnClass("primary", "lg")}>
          {t("start_shopping")}
        </Link>
      </div>
    );
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <FreeDeliveryBar subtotal={subtotal} />
        <ul className="divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-white">
          <AnimatePresence initial={false}>
            {cart.map((l) => (
              <motion.li key={l.slug + l.size} layout exit={{ opacity: 0, height: 0 }} className="flex flex-wrap items-center gap-4 overflow-hidden p-4 sm:flex-nowrap">
                <Link href={`/product/${l.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image} alt={l.name} className="h-24 w-24 rounded-xl object-cover" />
                </Link>
                <div className="min-w-[160px] flex-1">
                  <Link href={`/product/${l.slug}`} className="font-semibold text-ink-800 hover:text-brand-600">
                    {l.name}
                  </Link>
                  <p className="text-sm text-ink-500">
                    {l.size} • {formatPrice(l.price)}
                  </p>
                  <button type="button" onClick={() => remove(l.slug, l.size)} className="mt-2 inline-flex items-center gap-1 text-sm text-ink-500 hover:text-danger">
                    <Icon name="trash" size={14} /> {t("remove")}
                  </button>
                </div>
                <QtyStepper value={l.qty} onChange={(v) => setQty(l.slug, l.size, v)} />
                <span className="ms-auto w-24 text-end font-bold text-ink-800">
                  <RollingNumber value={l.price * l.qty} format={formatPrice} />
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <Link href="/shop" className="inline-flex items-center gap-1 text-sm font-semibold text-herb-600 hover:underline">
          <Icon name="chevronLeft" size={16} /> {t("continue_shopping")}
        </Link>
      </div>
      <aside className="h-fit rounded-2xl border border-ink-200 bg-white p-6 lg:sticky lg:top-32">
        <h2 className="mb-4 font-display text-xl font-semibold">{t("order_summary")}</h2>
        <Summary compact />
        <Link href="/checkout" className={btnClass("primary", "lg", "mt-6 w-full")}>
          {t("proceed_to_checkout")}
        </Link>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-500">
          <Icon name="lock" size={14} /> {t("secure_checkout")}
        </p>
      </aside>
    </div>
  );
}

export function CheckoutView() {
  const router = useLangRouter();
  const { t, tm } = useI18n();
  const { cart, clear, hydrated, subtotal } = useStore();
  const [payment, setPayment] = useState(() => paymentMethods()[0]?.id ?? "cod");
  const needsProof = asksProof(paymentMethods().find((m) => m.id === payment));
  const [proofId, setProofId] = useState(""); // payment screenshot for wallets and bank transfer
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [city, setCity] = useState(""); // the delivery charge follows the chosen city
  // one id per checkout, so a double click or a network retry can't make two orders
  const orderKey = useRef(typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [serverErr, setServerErr] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [me, setMe] = useState<{ customer: { firstName: string; lastName: string; email: string; phone: string | null } | null; balance?: { available: number; pending: number } } | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  useEffect(() => {
    fetch("/api/account/me").then((r) => r.json()).then(setMe).catch(() => setMe({ customer: null }));
  }, []);
  const counted = useRef(false);
  useEffect(() => {
    if (!hydrated || !cart.length || counted.current) return;
    counted.current = true;
    track("checkout", subtotal);
  }, [hydrated, cart.length, subtotal]);
  const available = me?.balance?.available ?? 0;
  const redeemable = maxRedeemable(available, subtotal);
  const redeem = usePoints ? redeemable : 0;
  const discount = pointsValue(redeem);

  if (!hydrated || !me) return <FormSkeleton />;
  if (!cart.length)
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center">
        <p className="font-display text-2xl font-semibold">{t("your_cart_is_empty")}</p>
        <Link href="/shop" className={btnClass("primary", "lg")}>
          {t("browse_products")}
        </Link>
      </div>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const errs: Record<string, string> = {};
    if (!d.firstName || !d.firstName.trim()) errs.firstName = t("error_please_enter_your_first_name");
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.email = t("error_please_enter_a_valid_email");
    if (!/^(\+?92|0)?3\d{2}[-\s]?\d{7}$/.test((d.phone || "").replace(/\s/g, ""))) errs.phone = t("error_enter_valid_mobile");
    if (!d.city) errs.city = t("error_please_select_your_city");
    if (!d.address || d.address.trim().length < 8) errs.address = t("error_please_enter_your_full_address");
    if (d.offers && !d.email) errs.email = t("offers_need_email");
    if (needsProof && !proofId) errs["proof-file"] = t("error_please_upload_the_payment_screenshot_to_place_your_order");
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setSubmitting(true);
    setServerErr("");
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, offers: Boolean(d.offers), key: orderKey.current, payment, ...(needsProof && proofId ? { proofId } : {}), redeemPoints: redeem, items: cart.map((l) => ({ slug: l.slug, size: l.size, vi: l.vi, qty: l.qty })) }),
      });
      const res = await r.json();
      if (!r.ok) throw new Error(res.error || "Could not place order");
      clear();
      router.push(`/order/${res.orderNo}`);
    } catch (x) {
      setServerErr(tm((x as Error).message));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_400px]">
      {/* Mobile summary toggle */}
      <div className="rounded-2xl border border-ink-200 bg-white lg:hidden">
        <button type="button" onClick={() => setShowSummary(!showSummary)} className="flex w-full items-center justify-between p-4 font-semibold" aria-expanded={showSummary}>
          <span className="flex items-center gap-2">
            <Icon name="cart" size={18} /> {showSummary ? t("hide_order_summary") : t("show_order_summary")}
          </span>
          <span className="text-brand-500">{formatPrice(subtotal - discount + (deliveryKnown(subtotal, city) ? deliveryFor(subtotal, city) : 0))}</span>
        </button>
        <AnimatePresence initial={false}>
          {showSummary ? (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
              <div className="p-4 pt-0">
                <Summary discount={discount} city={city} />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="space-y-8">
        {me.customer ? (
          <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-gold-300 bg-gradient-to-r from-gold-100 to-white p-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-500 text-on-accent"><Icon name="star" size={22} fill="currentColor" /></span>
            <div className="min-w-[180px] flex-1">
              <p className="font-semibold text-ink-800">{t("hi_you_have_points", { name: me.customer.firstName, points: available.toLocaleString("en-PK") })}</p>
              <p className="text-sm text-ink-500">
                {redeemable ? t("use_points_to_save", { points: redeemable.toLocaleString("en-PK"), amount: formatPrice(pointsValue(redeemable)) }) : available < S().loyalty.minRedeem ? t("redeem_once_you_have", { points: S().loyalty.minRedeem }) : t("add_more_to_use_points")}
                {me.balance?.pending ? t("more_pending_delivery", { points: me.balance.pending.toLocaleString("en-PK") }) : ""}
              </p>
            </div>
            {redeemable ? (
              <button type="button" role="switch" aria-checked={usePoints} onClick={() => setUsePoints(!usePoints)} className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${usePoints ? "bg-herb-500" : "bg-ink-300"}`} aria-label={t("use_points")}>
                <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 35 }} className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow ${usePoints ? "end-1" : "start-1"}`} />
              </button>
            ) : null}
          </section>
        ) : (
          <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-ink-200 bg-white p-4 text-sm">
            <Icon name="star" size={18} className="text-gold-500" fill="currentColor" />
            <span className="flex-1 text-ink-600">{t("earn_points_have_account", { points: pointsFor(subtotal).toLocaleString("en-PK") })}</span>
            <Link href="/account/login?next=/checkout" className="font-semibold text-herb-600 hover:underline">{t("sign_in")}</Link>
          </section>
        )}
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-5 flex items-center gap-3 font-display text-xl font-semibold">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-800 text-sm text-white">1</span> {t("step_contact")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("first_name")} name="firstName" required autoComplete="given-name" error={errors.firstName} defaultValue={me.customer?.firstName} />
            <Field label={t("last_name")} name="lastName" autoComplete="family-name" defaultValue={me.customer?.lastName} />
            <Field label={t("mobile_number")} name="phone" type="tel" required autoComplete="tel" placeholder={t("phone_placeholder")} error={errors.phone} defaultValue={me.customer?.phone ?? undefined} />
            <Field label={t("email")} name="email" type="email" autoComplete="email" error={errors.email} defaultValue={me.customer?.email} />
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink-600 sm:col-span-2">
              <input type="checkbox" name="offers" value="1" className="h-5 w-5 shrink-0 accent-herb-500" /> {t("offers_checkbox")}
            </label>
            {!me.customer ? <p className="text-xs text-ink-500 sm:col-span-2">{t("add_email_to_save_points")}</p> : null}
          </div>
        </section>
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-5 flex items-center gap-3 font-display text-xl font-semibold">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-800 text-sm text-white">2</span> {t("step_delivery_address")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("city")} name="city" required error={errors.city}>
              <select id="city" name="city" className="input" value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="" disabled>
                  {t("select_your_city")}
                </option>
                {cities().map((c) => (
                  <option key={c} value={c}>{t(cityKey(c))}</option>
                ))}
              </select>
            </Field>
            <Field label={t("area_town")} name="area" autoComplete="address-level3" />
            <Field label={t("full_address")} name="address" required autoComplete="street-address" placeholder={t("address_placeholder")} error={errors.address} className="sm:col-span-2" />
            <Field label={t("nearby_landmark")} name="landmark" className="sm:col-span-2" />
            <Field label={t("order_notes")} name="notes" className="sm:col-span-2">
              <textarea id="notes" name="notes" className="input" placeholder={t("order_notes_placeholder")} />
            </Field>
          </div>
        </section>
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-5 flex items-center gap-3 font-display text-xl font-semibold">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-800 text-sm text-white">3</span> {t("step_payment")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t("step_payment")}>
            {paymentMethods().map((m) => {
              const on = payment === m.id;
              return (
                <button key={m.id} type="button" role="radio" aria-checked={on} onClick={() => setPayment(m.id)} className={`relative flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors ${on ? "border-herb-500 bg-herb-50" : "border-ink-200 hover:border-herb-300"}`}>
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-herb-500" : "border-ink-300"}`}>
                    <AnimatePresence>{on ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="h-2.5 w-2.5 rounded-full bg-herb-500" /> : null}</AnimatePresence>
                  </span>
                  <span>
                    <span className="flex items-center gap-2 font-semibold text-ink-800">
                      {t(`pay_${m.id}`)}
                      {m.popular ? <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[11px] font-semibold text-gold-700">{t("most_popular")}</span> : null}
                    </span>
                    <span className="text-sm text-ink-500">{t(`pay_${m.id}_note`)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {payment !== "cod" ? (
            <div className="mt-5 space-y-4">
              <PaymentDetails method={payment} amount={deliveryKnown(subtotal, city) ? subtotal - discount + deliveryFor(subtotal, city) : undefined} />
              {needsProof ? (
                <ProofUpload
                  done={!!proofId}
                  hint={t("upload_payment_required")}
                  problem={errors["proof-file"]}
                  onDone={(id) => {
                    setProofId(id);
                    setErrors((x) => ({ ...x, "proof-file": "" }));
                  }}
                />
              ) : <p className="text-sm text-ink-600">{t("pay_then_order")}</p>}
            </div>
          ) : null}
        </section>
      </div>

      <aside className="h-fit space-y-5 rounded-2xl border border-ink-200 bg-white p-6 lg:sticky lg:top-32">
        <h2 className="hidden font-display text-xl font-semibold lg:block">{t("your_order")}</h2>
        <div className="hidden lg:block">
          <Summary discount={discount} city={city} />
        </div>
        <div className="lg:hidden">
          <Summary compact discount={discount} city={city} />
        </div>
        {serverErr ? <p role="alert" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-700">{serverErr}</p> : null}
        <button disabled={submitting} className={btnClass("primary", "lg", "w-full")}>
          {submitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="lock" size={18} />}
          {submitting ? t("placing_order") : t("place_order")}
        </button>
        <ul className="grid grid-cols-2 gap-2 text-xs text-ink-500">
          <li className="flex items-center gap-1.5">
            <Icon name="cash" size={14} className="text-herb-500" /> {t("pay_on_delivery")}
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="shield" size={14} className="text-herb-500" /> {t("genuine_100")}
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="truck" size={14} className="text-herb-500" /> {t("delivery_2_5_days")}
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="refresh" size={14} className="text-herb-500" /> {t("easy_returns")}
          </li>
        </ul>
      </aside>
    </form>
  );
}
