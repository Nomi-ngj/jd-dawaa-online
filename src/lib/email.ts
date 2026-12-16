import "server-only";
import { getDb } from "./db";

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

const FROM = () => process.env.EMAIL_FROM || "JD Dawaa Online <onboarding@resend.dev>";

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

export function codeEmail(code: string, firstName: string, purpose: "register" | "claim" | "reset", points?: number) {
  const intro =
    purpose === "reset"
      ? "Use this code to reset your JD Dawaa Online password."
      : purpose === "claim"
        ? `Use this code to verify your email and save your ${points?.toLocaleString("en-PK") ?? ""} loyalty points.`
        : "Use this code to verify your email and finish creating your JD Dawaa Online account.";
  const subject = purpose === "reset" ? `Your password reset code: ${code}` : `Your verification code: ${code}`;
  const text = `Assalam o Alaikum ${firstName},\n\n${intro}\n\nCode: ${code}\n\nThe code expires in 10 minutes. If you didn't request this, you can ignore this email.\n\n— JD Dawaa Online`;
  const html = `<!doctype html><html><body style="margin:0;background:#FBF7EF;font-family:Arial,Helvetica,sans-serif;color:#1F2A1F">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
  <table width="100%" style="max-width:480px;background:#fff;border:1px solid #E7E1D3;border-radius:16px;padding:32px">
  <tr><td>
    <div style="display:inline-block;background:#C8202B;color:#fff;font-weight:bold;font-size:18px;border-radius:10px;padding:8px 12px">JD</div>
    <span style="font-size:18px;font-weight:bold;margin-left:8px">JD Dawaa Online</span>
    <p style="font-size:16px;margin:24px 0 8px">Assalam o Alaikum ${escapeHtml(firstName)},</p>
    <p style="font-size:15px;line-height:1.6;color:#4D524A;margin:0 0 20px">${intro}</p>
    <div style="font-size:34px;letter-spacing:10px;font-weight:bold;background:#EEF6EC;color:#256428;border-radius:12px;padding:16px;text-align:center">${code}</div>
    <p style="font-size:13px;color:#6B6F66;margin:20px 0 0">This code expires in 10 minutes. If you didn't request it, you can ignore this email.</p>
  </td></tr></table></td></tr></table></body></html>`;
  return { subject, html, text };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
