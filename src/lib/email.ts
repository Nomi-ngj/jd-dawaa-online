import "server-only";
import { getDb } from "./db";
import { emailConfig, type EmailConfig } from "./secrets";
import { S } from "./site-settings";
import type { T } from "./i18n/core";

/**
 * Sends email the way Admin → Email is set up (saved in the database, not in .env):
 *  - Resend (resend.com) with an API key
 *  - any SMTP server (e.g. Gmail with an App Password)
 *  - outbox: nothing is sent; the email is saved and shown in Admin → Email log
 * "Send every email to" (testing): each email goes to that address, the real recipient is in the subject.
 */
/** The mail program on the shop's own server (see server/setup-mail.sh). It only listens to this computer, so it needs no password. */
export const ownServer = (host: string) => /^(localhost|127\.0\.0\.1)$/.test(host.trim());

export async function emailMode() {
  const c = await emailConfig();
  if (c.mode === "resend" && c.resendKey) return "resend" as const;
  if (c.mode === "smtp" && c.smtpHost && (c.smtpUser || ownServer(c.smtpHost))) return "smtp" as const;
  return "outbox" as const;
}

async function logOutbox(to: string, subject: string, body: string, status: string, error?: string) {
  const db = await getDb();
  await db.execute({ sql: "INSERT INTO email_outbox (to_email, subject, body, status, error) VALUES (?,?,?,?,?)", args: [to, subject, body, status, error ?? null] });
}

/** Removes keys and passwords from a provider's error before it is shown or saved. */
const scrub = (msg: string, c: EmailConfig) => [c.resendKey, c.smtpPass].filter((x) => x.length > 3).reduce((m, k) => m.split(k).join("[hidden]"), msg).slice(0, 500);

export async function sendEmail(to: string, subject: string, html: string, text: string) {
  const c = await emailConfig();
  const testTo = c.testTo.trim();
  const realTo = to;
  if (testTo) {
    to = testTo;
    subject = `[TEST → ${realTo}] ${subject}`;
  }
  const mode = await emailMode();
  const from = c.from || (mode === "smtp" ? c.smtpUser : `${S().brand.name} <onboarding@resend.dev>`);
  try {
    if (mode === "resend") {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${c.resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], subject, html, text }),
      });
      if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    } else if (mode === "smtp") {
      const nodemailer = await import("nodemailer");
      const own = ownServer(c.smtpHost) && !c.smtpPass;
      const t = nodemailer.createTransport(own ? { host: "127.0.0.1", port: c.smtpPort && c.smtpPort !== 465 ? c.smtpPort : 25, secure: false, ignoreTLS: true } : { host: c.smtpHost, port: c.smtpPort || 465, secure: (c.smtpPort || 465) === 465, auth: { user: c.smtpUser, pass: c.smtpPass } });
      await t.sendMail({ from, to, subject, html, text });
    } else {
      console.log(`\n[email outbox] to=${to} subject="${subject}"\n`);
    }
    await logOutbox(to, subject, text, mode === "outbox" ? "outbox" : "sent");
    return { ok: true, mode };
  } catch (e) {
    const msg = scrub((e as Error).message, c);
    console.error("[email] failed:", msg);
    await logOutbox(to, subject, text, "failed", msg);
    return { ok: false, mode, error: msg };
  }
}

/** The sign-in / reset code email, in the visitor's language, with the shop's name and colours from Admin. */
export function codeEmail(code: string, firstName: string, purpose: "register" | "claim" | "reset", t: T, rtl: boolean, points?: number) {
  const { theme } = S();
  const brandName = t("brand_name");
  const intro = t(purpose === "reset" ? "email_intro_reset" : purpose === "claim" ? "email_intro_claim" : "email_intro_register", { brand: brandName, points: points?.toLocaleString("en-PK") ?? "" });
  const subject = t(purpose === "reset" ? "email_subject_reset" : "email_subject_verify", { code });
  const hello = t("email_hello", { name: firstName });
  const expires = t("email_expires");
  const text = `${hello}\n\n${intro}\n\n${t("email_code")}: ${code}\n\n${expires}\n\n— ${brandName}`;
  const html = shell(brandName, rtl, `
    <p style="font-size:16px;margin:24px 0 8px">${escapeHtml(hello)}</p>
    <p style="font-size:15px;line-height:1.6;opacity:.8;margin:0 0 20px">${escapeHtml(intro)}</p>
    <div dir="ltr" style="font-size:34px;letter-spacing:10px;font-weight:bold;background:rgba(0,0,0,.04);color:${theme.primary};border-radius:12px;padding:16px;text-align:center">${code}</div>
    <p style="font-size:13px;opacity:.65;margin:20px 0 0">${escapeHtml(expires)}</p>`);
  return { subject, html, text };
}

/** The card every email is drawn in: logo letters, a title and the content. Email programs ignore the site's stylesheet, so the theme colours are written in. */
export function shell(title: string, rtl: boolean, content: string) {
  const { brand, theme } = S();
  const dir = rtl ? "rtl" : "ltr";
  return `<!doctype html><html dir="${dir}"><body style="margin:0;background:${theme.bg};font-family:Arial,Helvetica,sans-serif;color:${theme.ink}">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
  <table width="100%" dir="${dir}" style="max-width:480px;background:${theme.surface};border:1px solid rgba(0,0,0,.08);border-radius:16px;padding:32px;text-align:${rtl ? "right" : "left"}">
  <tr><td>
    <div style="display:inline-block;background:${theme.action};color:#fff;font-weight:bold;font-size:18px;border-radius:10px;padding:8px 12px">${escapeHtml(brand.initials)}</div>
    <span style="font-size:18px;font-weight:bold;margin:0 8px">${escapeHtml(title)}</span>${content}
  </td></tr></table></td></tr></table></body></html>`;
}

export function button(href: string, label: string) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:${S().theme.action};color:#fff;text-decoration:none;font-weight:bold;font-size:15px;border-radius:10px;padding:12px 22px">${escapeHtml(label)}</a>`;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
