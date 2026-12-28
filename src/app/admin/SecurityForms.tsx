"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { changeLoginAction, saveEmailSettingsAction, sendTestEmailAction } from "./security-actions";
import { btnClass } from "@/components/ui";

const input = "h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-500";
const lbl = "mb-1 block text-sm font-medium text-ink-700";

/** Sends the form without React clearing it, so nothing typed is lost when there is a mistake to correct. */
const keep = (act: (f: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => act(data));
};

/** Empties the password and key boxes after a successful save. */
function useClearSecrets(s: { ok?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (s.ok) ref.current?.querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => (i.value = ""));
  }, [s]);
  return ref;
}

function Note({ s }: { s: { ok?: string; error?: string } }) {
  if (s.error) return <p role="alert" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-700">{s.error}</p>;
  if (s.ok) return <p role="status" className="rounded-xl bg-herb-50 p-3 text-sm text-herb-700">{s.ok}</p>;
  return null;
}

function Field({ label, hint, ...p }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className={lbl}>{label}</span>
      <input className={input} {...p} />
      {hint ? <span className="mt-1 block text-xs text-ink-500">{hint}</span> : null}
    </label>
  );
}

export function LoginChangeForm({ email }: { email: string }) {
  const [s, act, busy] = useActionState(changeLoginAction, {});
  const form = useClearSecrets(s);
  return (
    <form ref={form} onSubmit={keep(act)} className="space-y-4">
      <Field label="Sign-in email" name="email" type="email" defaultValue={email} required autoComplete="username" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="New password" name="password" type="password" autoComplete="new-password" hint="Leave empty to keep it. At least 10 characters." />
        <Field label="New password again" name="confirm" type="password" autoComplete="new-password" />
      </div>
      <Field label="Current password" name="current" type="password" required autoComplete="current-password" hint="Needed to save any change here." />
      <Note s={s} />
      <button disabled={busy} className={btnClass("primary", "md")}>Save sign-in details</button>
    </form>
  );
}

export type EmailView = { mode: string; from: string; keySaved: string; smtpHost: string; smtpPort: number; smtpUser: string; passSaved: string; testTo: string };

export function EmailSettingsForm({ c, adminEmail }: { c: EmailView; adminEmail: string }) {
  const [s, act, busy] = useActionState(saveEmailSettingsAction, {});
  const [t, test, testing] = useActionState(sendTestEmailAction, {});
  const [mode, setMode] = useState(c.mode);
  const form = useClearSecrets(s);
  const only = (m: string) => (mode === m ? "space-y-4" : "hidden"); // hidden boxes are still sent, so their values are kept
  return (
    <div className="space-y-6">
      <form ref={form} onSubmit={keep(act)} className="space-y-4">
        <label className="block">
          <span className={lbl}>How to send emails</span>
          <select name="mode" value={mode} onChange={(e) => setMode(e.target.value)} className={input}>
            <option value="outbox">Don&apos;t send, only keep them in the Email log</option>
            <option value="resend">Resend (resend.com)</option>
            <option value="smtp">SMTP (e.g. Gmail with an App Password)</option>
          </select>
        </label>
        <div className={mode === "outbox" ? "hidden" : ""}><Field label="From" name="from" defaultValue={c.from} placeholder="Jadeed Dawaa <hello@yourdomain.com>" hint={mode === "resend" ? "Use an address on a domain you verified at Resend." : "Usually the same address as the SMTP user."} /></div>
        <div className={only("resend")}><Field label="Resend API key" name="resendKey" type="password" autoComplete="off" placeholder={c.keySaved ? `Saved (${c.keySaved}). Type to replace.` : "re_…"} /></div>
        <div className={only("smtp")}>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <Field label="SMTP server" name="smtpHost" defaultValue={c.smtpHost} placeholder="smtp.gmail.com" hint="Write localhost for the mail program on this server; it needs no user or password." />
          <Field label="Port" name="smtpPort" type="number" defaultValue={c.smtpPort} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="SMTP user" name="smtpUser" defaultValue={c.smtpUser} autoComplete="off" />
          <Field label="SMTP password" name="smtpPass" type="password" autoComplete="new-password" placeholder={c.passSaved ? "Saved. Type to replace." : ""} />
        </div>
        </div>
        <Field label="Testing: send every email to" name="testTo" type="email" defaultValue={c.testTo} hint="Leave empty on the live shop. While set, customers don't get their emails; this address does." />
        <label className="flex items-center gap-2 text-sm text-ink-600"><input type="checkbox" name="clearKey" value="1" className="h-4 w-4" /> Remove the saved key and password</label>
        <Note s={s} />
        <button disabled={busy} className={btnClass("primary", "md")}>Save email settings</button>
      </form>
      <form onSubmit={keep(test)} className="flex flex-wrap items-end gap-3 border-t border-ink-100 pt-5">
        <div className="min-w-56 flex-1"><Field label="Send a test email to" name="to" type="email" defaultValue={adminEmail} /></div>
        <button disabled={testing} className={btnClass("secondary", "md")}>Send test</button>
        <div className="w-full"><Note s={t} /></div>
      </form>
    </div>
  );
}
