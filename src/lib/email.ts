import "server-only";
import { getDb } from "./db";
import { S } from "./site-settings";
import type { T } from "./i18n/core";

/**
 * Sends email using whichever provider is configured in .env:
 *  1. RESEND_API_KEY            → Resend (resend.com)
 *  2. SMTP_HOST / SMTP_USER ... → any SMTP server (e.g. Gmail with an App Password)
 *  3. nothing                   → "outbox" mode: email is saved in the database and shown in Admin → Email outbox
 * EMAIL_TEST_TO: while testing, every email is redirected to this address (the real recipient is shown in the subject).
 */
export function emailMode() {
  if (process.env.RESEND_API_KEY) return "resend" as const;
  if (process.env.SMTP_HOST && process.env.SMTP_USER) return "smtp" as const;
  return "outbox" as const;
}

const FROM = () => process.env.EMAIL_FROM || `${S().brand.name} <onboarding@resend.dev>`;

async function logOutbox(to: string, subject: string, body: string, status: string, error?: string) {
  const db = await getDb();
  await db.execute({ sql: "INSERT INTO email_outbox (to_email, subject, body, status, error) VALUES (?,?,?,?,?)", args: [to, subject, body, status, error ?? null] });
}

export async function sendEmail(to: string, subject: string, html: string, text: string) {
  const testTo = process.env.EMAIL_TEST_TO?.trim();
  const realTo = to;
  if (testTo) {
    to = testTo;
    subject = `[TEST → ${realTo}] ${subject}`;
  }
  const mode = emailMode();
  try {
    if (mode === "resend") {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM(), to: [to], subject, html, text }),
      });
      if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    } else if (mode === "smtp") {
      const nodemailer = await import("nodemailer");
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await t.sendMail({ from: process.env.EMAIL_FROM || process.env.SMTP_USER, to, subject, html, text });
    } else {
      console.log(`\n[email outbox] to=${to} subject="${subject}"\n${text}\n`);
    }
    await logOutbox(to, subject, text, mode === "outbox" ? "outbox" : "sent");
    return { ok: true, mode };
  } catch (e) {
    const msg = (e as Error).message;
    console.error("[email] failed:", msg);
    await logOutbox(to, subject, text, "failed", msg);
    return { ok: false, mode, error: msg };
  }
}

/** The sign-in / reset code email, in the visitor's language, with the shop's name and colours from Admin. */
export function codeEmail(code: string, firstName: string, purpose: "register" | "claim" | "reset", t: T, rtl: boolean, points?: number) {
  const { brand, theme } = S();
  const brandName = t("brand_name");
  const intro = t(purpose === "reset" ? "email_intro_reset" : purpose === "claim" ? "email_intro_claim" : "email_intro_register", { brand: brandName, points: points?.toLocaleString("en-PK") ?? "" });
  const subject = t(purpose === "reset" ? "email_subject_reset" : "email_subject_verify", { code });
  const hello = t("email_hello", { name: firstName });
  const expires = t("email_expires");
  const text = `${hello}\n\n${intro}\n\n${t("email_code")}: ${code}\n\n${expires}\n\n— ${brandName}`;
  const dir = rtl ? "rtl" : "ltr";
  // email programs ignore the site's stylesheet, so the theme colours are written in
  const html = `<!doctype html><html dir="${dir}"><body style="margin:0;background:${theme.bg};font-family:Arial,Helvetica,sans-serif;color:${theme.ink}">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
  <table width="100%" dir="${dir}" style="max-width:480px;background:${theme.surface};border:1px solid rgba(0,0,0,.08);border-radius:16px;padding:32px;text-align:${rtl ? "right" : "left"}">
  <tr><td>
    <div style="display:inline-block;background:${theme.action};color:#fff;font-weight:bold;font-size:18px;border-radius:10px;padding:8px 12px">${escapeHtml(brand.initials)}</div>
    <span style="font-size:18px;font-weight:bold;margin:0 8px">${escapeHtml(brandName)}</span>
    <p style="font-size:16px;margin:24px 0 8px">${escapeHtml(hello)}</p>
    <p style="font-size:15px;line-height:1.6;opacity:.8;margin:0 0 20px">${escapeHtml(intro)}</p>
    <div dir="ltr" style="font-size:34px;letter-spacing:10px;font-weight:bold;background:rgba(0,0,0,.04);color:${theme.primary};border-radius:12px;padding:16px;text-align:center">${code}</div>
    <p style="font-size:13px;opacity:.65;margin:20px 0 0">${escapeHtml(expires)}</p>
  </td></tr></table></td></tr></table></body></html>`;
  return { subject, html, text };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
