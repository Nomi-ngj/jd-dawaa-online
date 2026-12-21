"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useI18n } from "./I18nProvider";
import { useSettings } from "./SettingsProvider";
import Link from "./Link";
import { btnClass } from "./ui";

/*
 * Visit counter. It stores no names, phones, emails or IP addresses: only a random id kept in
 * this browser, the page, where the visitor came from (ad, Google, WhatsApp…) and cart/order totals.
 * Outside trackers (Google Analytics, Meta, TikTok) load only when their ids are set in
 * Admin → Analytics AND the visitor accepts.
 */

type Kind = "view" | "add" | "checkout" | "order";
type Src = { source: string; medium: string; campaign: string; at: number };

const DAY = 86_400_000;
const KEEP_SOURCE = 30 * DAY;
const VISIT_GAP = 30 * 60_000;

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};
const rid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

function visitorId() {
  let v = store.get("jd-vid");
  if (!v) store.set("jd-vid", (v = rid()));
  return v;
}

function visitId() {
  const now = Date.now();
  let s: { id: string; at: number } | null = null;
  try {
    s = JSON.parse(store.get("jd-sid") || "null");
  } catch {}
  if (!s || now - s.at > VISIT_GAP) s = { id: rid(), at: now };
  s.at = now;
  store.set("jd-sid", JSON.stringify(s));
  return s.id;
}

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|ecosia|baidu)\./;
const SOCIAL: [RegExp, string][] = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|m\.facebook\.com|l\.facebook\.com)$/, "facebook"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(tiktok\.com)$/, "tiktok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "x"],
  [/(^|\.)(wa\.me|whatsapp\.com)$/, "whatsapp"],
  [/(^|\.)linkedin\.com$/, "linkedin"],
];

/** Where this visit came from. Tagged links and ad clicks win; a plain direct visit keeps the last known source for 30 days. */
function attribution(): Src {
  const now = Date.now();
  const q = new URLSearchParams(window.location.search);
  let found: Omit<Src, "at"> | null = null;
  if (q.get("utm_source")) found = { source: q.get("utm_source")!, medium: q.get("utm_medium") || "", campaign: q.get("utm_campaign") || "" };
  else if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) found = { source: "google", medium: "cpc", campaign: "" };
  else if (q.get("fbclid")) found = { source: "facebook", medium: "social", campaign: "" };
  else if (q.get("ttclid")) found = { source: "tiktok", medium: "cpc", campaign: "" };
  else if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (host !== window.location.hostname.replace(/^www\./, "")) {
        const social = SOCIAL.find(([re]) => re.test(host));
        found = SEARCH.test(host) ? { source: host.split(".").find((p) => SEARCH.test(`${p}.`)) ?? host, medium: "organic", campaign: "" } : social ? { source: social[1], medium: "social", campaign: "" } : { source: host, medium: "referral", campaign: "" };
      }
    } catch {}
  }
  if (found) {
    const s = { ...found, at: now };
    store.set("jd-src", JSON.stringify(s));
    return s;
  }
  try {
    const saved = JSON.parse(store.get("jd-src") || "null") as Src | null;
    if (saved && now - saved.at < KEEP_SOURCE) return saved;
  } catch {}
  return { source: "direct", medium: "", campaign: "", at: now };
}

type Pixels = { ga4: string; meta: string; tiktok: string; on: boolean };
let pixels: Pixels = { ga4: "", meta: "", tiktok: "", on: false };
let current: { lang: string; src: Src } | null = null;

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; ttq?: { page: () => void; track: (e: string, d?: object) => void } };

function forward(kind: Kind, value: number) {
  if (!pixels.on) return;
  const w = window as W;
  const money = { value, currency: "PKR" };
  const ga = { view: "page_view", add: "add_to_cart", checkout: "begin_checkout", order: "purchase" }[kind];
  const fb = { view: "PageView", add: "AddToCart", checkout: "InitiateCheckout", order: "Purchase" }[kind];
  const tt = { view: "", add: "AddToCart", checkout: "InitiateCheckout", order: "CompletePayment" }[kind];
  try {
    if (pixels.ga4 && w.gtag) w.gtag("event", ga, kind === "view" ? { page_location: window.location.href } : money);
    if (pixels.meta && w.fbq) w.fbq("track", fb, kind === "view" ? undefined : money);
    if (pixels.tiktok && w.ttq) {
      if (kind === "view") w.ttq.page();
      else w.ttq.track(tt, money);
    }
  } catch {}
}

/** Count something the visitor did. Safe to call anywhere; does nothing on the server or in admin. */
export function track(kind: Kind, value = 0) {
  if (typeof window === "undefined" || !current) return;
  const path = window.location.pathname.replace(new RegExp(`^/${current.lang}(?=/|$)`), "") || "/";
  const body = {
    type: kind,
    vid: visitorId(),
    sid: visitId(),
    path: path.slice(0, 200),
    lang: current.lang,
    source: current.src.source,
    medium: current.src.medium,
    campaign: current.src.campaign,
    device: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
    value: Math.max(0, Math.round(value)),
  };
  fetch("/api/t", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => undefined);
  forward(kind, body.value);
}

export function Analytics() {
  const { lang, t } = useI18n();
  const s = useSettings();
  const pathname = usePathname();
  const ids = s.analytics;
  const wantsPixels = Boolean(ids.ga4 || ids.metaPixel || ids.tiktokPixel);
  const [consent, setConsent] = useState<"yes" | "no" | null | "unknown">("unknown");

  useEffect(() => {
    setConsent((store.get("jd-consent") as "yes" | "no" | null) ?? null);
  }, []);

  useEffect(() => {
    pixels = { ga4: ids.ga4, meta: ids.metaPixel, tiktok: ids.tiktokPixel, on: wantsPixels && consent === "yes" };
  }, [ids.ga4, ids.metaPixel, ids.tiktokPixel, wantsPixels, consent]);

  useEffect(() => {
    if (!s.analytics.enabled && !wantsPixels) return;
    current = { lang, src: current?.src ?? attribution() };
    const id = setTimeout(() => track("view"), 50);
    return () => clearTimeout(id);
  }, [pathname, lang, s.analytics.enabled, wantsPixels]);

  const choose = (v: "yes" | "no") => {
    store.set("jd-consent", v);
    setConsent(v);
  };

  return (
    <>
      {consent === "yes" && ids.ga4 ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.ga4)}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(ids.ga4)},{send_page_view:false,anonymize_ip:true});gtag('event','page_view');`}</Script>
        </>
      ) : null}
      {consent === "yes" && ids.metaPixel ? (
        <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(ids.metaPixel)});fbq('track','PageView');`}</Script>
      ) : null}
      {consent === "yes" && ids.tiktokPixel ? (
        <Script id="tiktok-pixel" strategy="afterInteractive">{`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load(${JSON.stringify(ids.tiktokPixel)});ttq.page();}(window,document,"ttq");`}</Script>
      ) : null}
      {wantsPixels && consent === null ? (
        <div role="dialog" aria-label={t("cookie_title")} className="fixed inset-x-3 bottom-3 z-[400] mx-auto max-w-xl rounded-[var(--radius-img)] border border-ink-200 bg-ink-0 p-4 text-sm text-ink-700 shadow-[var(--shadow-lift)] sm:inset-x-6 sm:bottom-6">
          <p>
            {t("cookie_text")}{" "}
            <Link href="/privacy" className="underline underline-offset-2">{t("privacy_policy")}</Link>
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => choose("no")} className={btnClass("secondary", "sm")}>{t("cookie_decline")}</button>
            <button type="button" onClick={() => choose("yes")} className={btnClass("primary", "sm")}>{t("cookie_accept")}</button>
          </div>
        </div>
      ) : null}
    </>
  );
}
