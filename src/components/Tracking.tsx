"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import type { Order } from "@/lib/types";
import { formatPrice, waLink } from "@/lib/catalog";
import { useI18n, useT } from "./I18nProvider";
import { Icon, WhatsAppIcon } from "./Icon";
import { btnClass } from "./ui";

const STEPS = ["Pending", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"];
/** "Out for Delivery" → status_out_for_delivery */
export const statusKey = (s: string) => `status_${s.toLowerCase().replace(/\s+/g, "_")}`;

export function Timeline({ status, events }: { status: string; events: { status: string; at: string }[] }) {
  const tr = useT();
  if (status === "Cancelled")
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-4 text-brand-700">
        <Icon name="close" size={20} /> {tr("order_cancelled_note")}
      </div>
    );
  const cur = Math.max(0, STEPS.indexOf(status));
  const when = (s: string) => events.find((e) => e.status === s)?.at;
  return (
    <ol className="relative grid gap-0 md:grid-cols-6">
      {STEPS.map((s, i) => {
        const done = i <= cur;
        const t = when(s);
        return (
          <li key={s} className="relative flex gap-4 pb-6 md:flex-col md:items-center md:gap-3 md:pb-0 md:text-center">
            {i < STEPS.length - 1 ? (
              <>
                <span className="absolute bottom-0 start-[15px] top-8 w-0.5 bg-ink-200 md:hidden" />
                <motion.span className="absolute bottom-0 start-[15px] top-8 w-0.5 origin-top bg-herb-500 md:hidden" initial={{ scaleY: 0 }} animate={{ scaleY: i < cur ? 1 : 0 }} transition={{ duration: 0.4, delay: 0.15 * i }} />
                <span className="absolute start-1/2 top-[15px] hidden h-0.5 w-full bg-ink-200 md:block" />
                <motion.span className="absolute start-1/2 top-[15px] hidden h-0.5 w-full origin-left rtl:origin-right bg-herb-500 md:block" initial={{ scaleX: 0 }} animate={{ scaleX: i < cur ? 1 : 0 }} transition={{ duration: 0.4, delay: 0.15 * i }} />
              </>
            ) : null}
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 * i, duration: 0.3 }}
              className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${done ? "border-herb-500 bg-herb-500 text-white" : "border-ink-300 bg-white text-ink-400"} ${i === cur ? "ring-4 ring-herb-100" : ""}`}
            >
              {done ? <Icon name="check" size={16} strokeWidth={2.6} /> : <span className="text-xs font-semibold">{i + 1}</span>}
            </motion.span>
            <span>
              <span className={`block text-sm font-semibold ${done ? "text-ink-800" : "text-ink-400"}`}>{tr(statusKey(s))}</span>
              {t ? <span className="block text-xs text-ink-500">{new Date(t.replace(" ", "T") + "Z").toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function TrackForm({ initialNo = "" }: { initialNo?: string }) {
  const [res, setRes] = useState<{ order: Pick<Order, "orderNo" | "status" | "courier" | "trackingNo" | "items" | "total">; events: { status: string; at: string }[] } | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { t, tm } = useI18n();
  return (
    <div className="space-y-8">
      <form
        className="grid gap-4 rounded-2xl border border-ink-200 bg-white p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.currentTarget).entries());
          setLoading(true);
          setErr("");
          setRes(null);
          const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
          const j = await r.json();
          setLoading(false);
          if (!r.ok) setErr(tm(j.error || "Order not found"));
          else setRes(j);
        }}
      >
        <div>
          <label className="label" htmlFor="orderNo">
            {t("order_number")}
          </label>
          <input id="orderNo" name="orderNo" required defaultValue={initialNo} placeholder="JD-XXXXXX" className="input uppercase" />
        </div>
        <div>
          <label className="label" htmlFor="phone">
            {t("phone_used_for_order")}
          </label>
          <input id="phone" name="phone" required type="tel" placeholder={t("phone_placeholder")} className="input" />
        </div>
        <button className={btnClass("primary", "lg")} disabled={loading}>
          {loading ? t("checking") : t("track_order")}
        </button>
        {err ? <p className="text-sm text-danger sm:col-span-3">{err}</p> : null}
      </form>
      {res ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 rounded-2xl border border-ink-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink-500">{t("order")}</p>
              <p className="font-display text-2xl font-semibold">{res.order.orderNo}</p>
            </div>
            <span className="rounded-full bg-herb-50 px-3 py-1.5 text-sm font-semibold text-herb-700">{t(statusKey(res.order.status))}</span>
          </div>
          <Timeline status={res.order.status} events={res.events} />
          {res.order.courier || res.order.trackingNo ? (
            <p className="rounded-xl bg-ink-50 p-4 text-sm">
              {t("courier")}: <strong>{res.order.courier || "—"}</strong> • {t("tracking_number")}: <strong>{res.order.trackingNo || "—"}</strong>
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-200 pt-4">
            <p className="text-sm text-ink-500">
              {t("items_total", { count: res.order.items.length })} <strong className="text-ink-800">{formatPrice(res.order.total)}</strong>
            </p>
            <a href={waLink(t("whatsapp_order_help", { order: res.order.orderNo }))} target="_blank" rel="noopener noreferrer" className={btnClass("whatsapp", "sm")}>
              <WhatsAppIcon size={16} /> {t("need_help")}
            </a>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
