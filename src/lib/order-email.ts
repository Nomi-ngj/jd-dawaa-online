import "server-only";
import { getDb } from "./db";
import { button, escapeHtml, sendEmail, shell } from "./email";
import { formatPrice, paymentName } from "./catalog";
import { cityKey, type T } from "./i18n/core";
import { getLiveLanguages, getT } from "./i18n/server";
import { localProduct } from "./i18n/localize";
import { getOrderById, getProducts } from "./queries";
import { adminAccount } from "./secrets";
import { getSettings } from "./settings";
import { S, asksProof, siteUrl } from "./site-settings";
import type { Order } from "./types";

/**
 * After a new order: a confirmation to the customer (if they gave an email, in the language they shop in)
 * and a "new order" notice to the shop owner's sign-in email. Runs after the checkout has answered, and never
 * throws: a mail problem must not touch the order. Failures are listed in Admin → Email.
 */
export async function sendOrderEmails(orderId: number, langCode?: string) {
  try {
    // only the first caller sends: the same checkout can arrive twice (double tap, bad connection)
    const claim = await (await getDb()).execute({ sql: "UPDATE orders SET emailed_at = datetime('now') WHERE id = ? AND emailed_at IS NULL", args: [orderId] });
    if (!claim.rowsAffected) return;
    const o = await getOrderById(orderId);
    if (!o) return;
    await getSettings();
    if (o.email) {
      const langs = await getLiveLanguages();
      const lang = langs.find((l) => l.code === langCode) ?? langs.find((l) => l.isDefault) ?? langs[0];
      const m = await customerEmail(o, await getT(lang.code), lang.code, lang.dir === "rtl");
      await sendEmail(o.email, m.subject, m.html, m.text);
    }
    const admin = await adminAccount();
    if (admin) {
      const m = ownerEmail(o);
      await sendEmail(admin.email, m.subject, m.html, m.text);
    }
  } catch (e) {
    console.error("[order email]", (e as Error).message);
  }
}

type Line = [label: string, value: string];
const rows = (lines: Line[], end: string) =>
  lines.map(([a, b], i) => `<tr><td style="padding:6px 0;font-size:14px;line-height:1.5${i === lines.length - 1 ? ";font-weight:bold" : ""}">${escapeHtml(a)}</td><td dir="ltr" style="padding:6px ${end === "right" ? "0 6px 12px" : "12px 6px 0"};font-size:14px;white-space:nowrap;text-align:${end}${i === lines.length - 1 ? ";font-weight:bold" : ""}">${escapeHtml(b)}</td></tr>`).join("");
const plain = (lines: Line[]) => lines.map(([a, b]) => `${a}: ${b}`).join("\n");

async function customerEmail(o: Order, t: T, lang: string, rtl: boolean) {
  const names = Object.fromEntries((await getProducts({ slugs: o.items.map((i) => i.slug), includeInactive: true })).map((p) => [p.slug, localProduct(p, t).name]));
  const lines: Line[] = [
    ...o.items.map((i): Line => [`${names[i.slug] ?? i.name} (${i.size}) × ${i.qty}`, formatPrice(i.price * i.qty)]),
    [t("subtotal"), formatPrice(o.subtotal)],
    ...(o.discount ? [[t("email_order_discount"), `- ${formatPrice(o.discount)}`] as Line] : []),
    [t("delivery"), o.delivery ? formatPrice(o.delivery) : t("free")],
    [t("total"), formatPrice(o.total)],
  ];
  const hello = t("email_hello", { name: o.firstName });
  const intro = t(o.payment === "cod" ? "email_order_intro" : "email_order_intro_paid", { order: o.orderNo });
  const pay = `${t("payment")}: ${t(`pay_${o.payment}`)}`;
  const address = `${t("delivery_to")}: ${[o.address, o.area, t(cityKey(o.city))].filter(Boolean).join(", ")}`;
  const track = `${siteUrl()}/${lang}/track-order?no=${o.orderNo}`;
  return {
    subject: t("email_order_subject", { order: o.orderNo, brand: t("brand_name") }),
    text: `${hello}\n\n${intro}\n\n${plain(lines)}\n\n${pay}\n${address}\n\n${t("track_order")}: ${track}\n\n${t("email_order_help")}\n\n— ${t("brand_name")}`,
    html: shell(t("brand_name"), rtl, `
    <p style="font-size:16px;margin:24px 0 8px">${escapeHtml(hello)}</p>
    <p style="font-size:15px;line-height:1.6;margin:0 0 16px">${escapeHtml(intro)}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(0,0,0,.12);border-bottom:1px solid rgba(0,0,0,.12)">${rows(lines, rtl ? "left" : "right")}</table>
    <p style="font-size:14px;line-height:1.7;margin:16px 0">${escapeHtml(pay)}<br>${escapeHtml(address)}</p>
    ${button(track, t("track_order"))}
    <p style="font-size:13px;line-height:1.6;opacity:.7;margin:20px 0 0">${escapeHtml(t("email_order_help"))}</p>`),
  };
}

/** For the shop owner, in English like the rest of the admin. */
function ownerEmail(o: Order) {
  const lines: Line[] = [...o.items.map((i): Line => [`${i.name} (${i.size}) × ${i.qty}`, formatPrice(i.price * i.qty)]), ["Delivery", o.delivery ? formatPrice(o.delivery) : "Free"], ["Total", formatPrice(o.total)]];
  const who = [`${o.name}, ${o.phone}`, [o.address, o.area, o.city].filter(Boolean).join(", "), `Payment: ${o.payment === "cod" ? "Cash on Delivery" : `${paymentName(o.payment)}, ${o.paymentStatus === "submitted" ? "screenshot uploaded, please check it" : asksProof(S().catalog.payments.find((m) => m.id === o.payment)) ? "no screenshot yet" : "please check your account"}`}`, o.notes ? `Note: ${o.notes}` : ""].filter(Boolean);
  const link = `${siteUrl()}/admin/orders/${o.id}`;
  return {
    subject: `New order ${o.orderNo}: ${formatPrice(o.total)}, ${o.city}`,
    text: `New order ${o.orderNo}\n\n${who.join("\n")}\n\n${plain(lines)}\n\nOpen the order: ${link}`,
    html: shell(`New order ${o.orderNo}`, false, `
    <p style="font-size:15px;line-height:1.7;margin:24px 0 16px">${who.map(escapeHtml).join("<br>")}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(0,0,0,.12);border-bottom:1px solid rgba(0,0,0,.12);margin-bottom:20px">${rows(lines, "right")}</table>
    ${button(link, "Open the order")}`),
  };
}
