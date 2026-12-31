"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { SESSION_COOKIE, changeAdminLogin, checkCredentials, createSession, revokeAllSessions, sessionCookie, requireAdmin } from "@/lib/auth";
import qrcode from "qrcode-generator";
import { renewBackupCodes, spendCode } from "@/lib/two-step";
import { codeStep, newSecret, otpauthUrl } from "@/lib/totp";
import { adminAccount, emailConfig, saveAdminAccount, saveEmailConfig, saveProxyMode, type ProxyMode } from "@/lib/secrets";
import { ownServer, sendEmail } from "@/lib/email";
import { clientIp, hit } from "@/lib/ratelimit";

type Result = { ok?: string; error?: string };

/** New sign-in email and/or password. Needs the current password; every other device is signed out. */
export async function changeLoginAction(_: Result, form: FormData): Promise<Result> {
  const me = await requireAdmin();
  const ip = clientIp(await headers());
  if (!hit(`admin-change:${ip}`, 1, 6, 15 * 60_000)) return { error: "Too many attempts. Please wait 15 minutes." };
  const p = z
    .object({
      current: z.string().min(1, "Enter your current password").max(200),
      email: z.string().trim().toLowerCase().email("Enter a valid email").max(120),
      password: z.string().max(200),
      confirm: z.string().max(200),
    })
    .safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const { current, email, password, confirm } = p.data;
  if (!(await checkCredentials(me.email, current))) return { error: "Current password is incorrect." };
  if (password || confirm) {
    if (password.length < 10) return { error: "Use at least 10 characters for the new password." };
    if (password !== confirm) return { error: "The two new passwords are different." };
    if (password.toLowerCase().includes("change-me") || password === current) return { error: "Choose a new password you haven't used here." };
  }
  await changeAdminLogin(email, password || null);
  await revokeAllSessions();
  (await cookies()).set(sessionCookie(await createSession(email))); // this device stays signed in
  return { ok: password ? "Saved. Your new password works from now on; other devices were signed out." : "Saved. Use the new email next time you sign in." };
}

type Setup = Result & { secret?: string; url?: string; qr?: { size: number; path: string } };

const tooMany = async () => !hit(`admin-change:${clientIp(await headers())}`, 1, 12, 15 * 60_000);

/** Step 1 of setting up the authenticator app: a new key, shown as a QR code. Nothing changes at sign-in yet. */
export async function startAuthenticatorAction(_: Setup, form: FormData): Promise<Setup> {
  const me = await requireAdmin();
  if (await tooMany()) return { error: "Too many attempts. Please wait 15 minutes." };
  if (!(await checkCredentials(me.email, String(form.get("current") ?? "").slice(0, 200)))) return { error: "Current password is incorrect." };
  const a = await adminAccount(true);
  if (!a) return { error: "No admin account." };
  if (a.totp) return { error: "The authenticator is already on. Turn it off first to move it to a new phone." };
  const secret = newSecret();
  a.totpNew = { secret, at: Date.now() };
  await saveAdminAccount(a);
  const url = otpauthUrl(secret, a.email);
  const q = qrcode(0, "M");
  q.addData(url);
  q.make();
  const size = q.getModuleCount();
  let path = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (q.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
  return { secret, url, qr: { size, path } };
}

/** Step 2: the first code proves the app works; only now does the sign-in start asking for codes. */
export async function confirmAuthenticatorAction(_: Result & { codes?: string[] }, form: FormData): Promise<Result & { codes?: string[] }> {
  await requireAdmin();
  if (await tooMany()) return { error: "Too many attempts. Please wait 15 minutes." };
  const a = await adminAccount(true);
  if (!a?.totpNew || a.totp || Date.now() - a.totpNew.at > 30 * 60_000) return { error: "This QR code is too old. Open the page again and start over." };
  const step = codeStep(a.totpNew.secret, String(form.get("code") ?? "").replace(/\s/g, ""));
  if (!step) return { error: "That code is wrong. Check that the phone's time is set to automatic, then try the next code." };
  a.totp = { secret: a.totpNew.secret, last: step, backup: [] };
  delete a.totpNew;
  await saveAdminAccount(a);
  const codes = await renewBackupCodes();
  await revokeAllSessions();
  (await cookies()).set(sessionCookie(await createSession(a.email))); // this device stays signed in
  return { ok: "The authenticator is on. Other devices were signed out.", codes };
}

/** Turning it off needs the password and a code, so a computer left open is not enough. */
export async function stopAuthenticatorAction(_: Result, form: FormData): Promise<Result> {
  const me = await requireAdmin();
  if (await tooMany()) return { error: "Too many attempts. Please wait 15 minutes." };
  if (!(await checkCredentials(me.email, String(form.get("current") ?? "").slice(0, 200)))) return { error: "Current password is incorrect." };
  const r = await spendCode(String(form.get("code") ?? "").slice(0, 40));
  if (!r.ok) return { error: r.error };
  const a = await adminAccount(true);
  if (!a) return { error: "No admin account." };
  delete a.totp;
  await saveAdminAccount(a);
  revalidatePath("/admin/account");
  return { ok: "The authenticator is off." };
}

export async function newBackupCodesAction(_: Result & { codes?: string[] }, form: FormData): Promise<Result & { codes?: string[] }> {
  await requireAdmin();
  if (await tooMany()) return { error: "Too many attempts. Please wait 15 minutes." };
  const r = await spendCode(String(form.get("code") ?? "").slice(0, 40));
  if (!r.ok) return { error: r.error };
  return { ok: "New backup codes. The old ones no longer work.", codes: await renewBackupCodes() };
}

/** Signs out every device, this one included (e.g. after losing a phone). */
export async function signOutEverywhereAction() {
  await requireAdmin();
  await revokeAllSessions();
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function saveProxyAction(form: FormData) {
  await requireAdmin();
  const m = String(form.get("proxy"));
  await saveProxyMode((["none", "cloudflare", "proxy"].includes(m) ? m : "none") as ProxyMode);
  revalidatePath("/admin/account");
}

/** Email service settings. A key/password field left empty keeps the saved one. */
export async function saveEmailSettingsAction(_: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const p = z
    .object({
      mode: z.enum(["outbox", "resend", "smtp"]),
      from: z.string().trim().max(160),
      resendKey: z.string().trim().max(200),
      smtpHost: z.string().trim().max(120).regex(/^[a-zA-Z0-9.-]*$/, "SMTP server looks wrong"),
      smtpPort: z.coerce.number().int().min(1).max(65535),
      smtpUser: z.string().trim().max(160),
      smtpPass: z.string().max(200),
      testTo: z.union([z.literal(""), z.string().trim().email("Testing address must be an email")]),
      clearKey: z.string().optional(),
    })
    .safeParse({ ...Object.fromEntries(form), smtpPort: form.get("smtpPort") || 465 });
  if (!p.success) return { error: p.error.issues[0].message };
  const old = await emailConfig();
  const d = p.data;
  const next = {
    mode: d.mode,
    from: d.from,
    resendKey: d.clearKey ? "" : d.resendKey || old.resendKey,
    smtpHost: d.smtpHost,
    smtpPort: d.smtpPort,
    smtpUser: d.smtpUser,
    smtpPass: d.clearKey ? "" : d.smtpPass || old.smtpPass,
    testTo: d.testTo,
  };
  if (next.mode === "resend" && !next.resendKey) return { error: "Add the Resend API key, or choose another way to send." };
  const own = ownServer(next.smtpHost);
  if (next.mode === "smtp" && own && !next.from) return { error: "Fill in From, for example Jadeed Dawaa <orders@yourdomain.com>." };
  if (next.mode === "smtp" && !own && (!next.smtpHost || !next.smtpUser || !next.smtpPass)) return { error: "Fill in the SMTP server, user and password." };
  await saveEmailConfig(next);
  revalidatePath("/admin/emails");
  return { ok: "Email settings saved." };
}

export async function sendTestEmailAction(_: Result, form: FormData): Promise<Result> {
  const me = await requireAdmin();
  if (!hit(`admin-testmail`, 1, 5, 10 * 60_000)) return { error: "Please wait a few minutes before sending another test." };
  const to = z.string().trim().email().safeParse(form.get("to") || me.email);
  if (!to.success) return { error: "Enter a valid email" };
  const r = await sendEmail(to.data, "Test email from your store", "<p>Your store can send emails. ✓</p>", "Your store can send emails.");
  revalidatePath("/admin/emails");
  return r.ok ? { ok: r.mode === "outbox" ? "Saved in the Email log (no email service is set up, so nothing was sent)." : `Sent to ${to.data}.` } : { error: `Sending failed: ${r.error}` };
}
