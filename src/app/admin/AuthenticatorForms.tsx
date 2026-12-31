"use client";

import { startTransition, useActionState, useState } from "react";
import { btnClass } from "@/components/ui";
import { confirmAuthenticatorAction, newBackupCodesAction, startAuthenticatorAction, stopAuthenticatorAction } from "./security-actions";

const input = "h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-500";
const send = (act: (f: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => act(data));
};
const Password = () => (
  <label className="block text-sm font-medium text-ink-700">
    Current password
    <input name="current" type="password" required autoComplete="current-password" className={`${input} mt-1`} />
  </label>
);
const Code = ({ backup }: { backup?: boolean }) => (
  <label className="block text-sm font-medium text-ink-700">
    {backup ? "Code from the app, or a backup code" : "6-digit code from the app"}
    <input name="code" required autoComplete="one-time-code" inputMode={backup ? "text" : "numeric"} maxLength={12} className={`${input} mt-1 block max-w-48 text-lg tracking-[0.15em]`} />
  </label>
);
const Problem = ({ text }: { text?: string }) => (text ? <p role="alert" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-700">{text}</p> : null);

function BackupCodes({ codes, message }: { codes: string[]; message?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4">
      <p role="status" className="rounded-xl bg-herb-50 p-3 text-sm text-herb-700">{message}</p>
      <div>
        <p className="font-semibold text-ink-800">Write these 10 backup codes on paper now</p>
        <p className="mt-1 text-sm text-ink-500">They are shown only this once. If you lose the phone, each one lets you sign in one time. Don&apos;t send them to anybody.</p>
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl bg-ink-50 p-4 font-mono text-[15px]">
        {codes.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btnClass("secondary", "md")} onClick={() => navigator.clipboard.writeText(codes.join("\n")).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy codes"}</button>
        <button type="button" className={btnClass("primary", "md")} onClick={() => location.reload()}>I have saved them</button>
      </div>
    </div>
  );
}

/** Both states live in one component: turning it on reloads the page's data, and the backup codes must stay on screen through that. */
export function Authenticator({ on, left }: { on: boolean; left: number }) {
  const [c, confirm, checking] = useActionState(confirmAuthenticatorAction, {});
  const [b, renew, renewing] = useActionState(newBackupCodesAction, {});
  if (b.codes) return <BackupCodes codes={b.codes} message={b.ok} />;
  if (c.codes) return <BackupCodes codes={c.codes} message={c.ok} />;
  return on ? <Manage left={left} renew={renew} renewing={renewing} problem={b.error} /> : <Setup confirm={confirm} checking={checking} problem={c.error} />;
}

function Setup({ confirm, checking, problem }: { confirm: (f: FormData) => void; checking: boolean; problem?: string }) {
  const [s, start, busy] = useActionState(startAuthenticatorAction, {});
  if (!s.qr)
    return (
      <form onSubmit={send(start)} className="space-y-4">
        <Password />
        <Problem text={s.error} />
        <button disabled={busy} className={btnClass("primary", "md")}>Set up the authenticator</button>
      </form>
    );
  return (
    <form onSubmit={send(confirm)} className="space-y-5">
      <ol className="list-decimal space-y-5 ps-5 text-sm text-ink-700">
        <li>Install Google Authenticator (or any authenticator app) on your phone.</li>
        <li>
          In the app press + and scan this code.
          <svg viewBox={`-3 -3 ${s.qr.size + 6} ${s.qr.size + 6}`} role="img" aria-label="QR code for the authenticator app" shapeRendering="crispEdges" className="mt-3 w-52 rounded-xl border border-ink-200" style={{ background: "#fff" }}>
            <path d={s.qr.path} fill="#000" />
          </svg>
          <p className="mt-3 text-ink-500">Using this phone? <a href={s.url} className="font-medium text-brand-500 underline">Open it in the app</a>, or type this key by hand:</p>
          <p className="mt-1 break-all font-mono text-[13px]">{s.secret?.replace(/(.{4})/g, "$1 ")}</p>
        </li>
        <li><Code /></li>
      </ol>
      <Problem text={problem} />
      <button disabled={checking} className={btnClass("primary", "md")}>Turn on</button>
    </form>
  );
}

function Manage({ left, renew, renewing, problem }: { left: number; renew: (f: FormData) => void; renewing: boolean; problem?: string }) {
  const [s, stop, stopping] = useActionState(stopAuthenticatorAction, {});
  return (
    <div className="space-y-3">
      <p className={`text-sm ${left < 3 ? "font-semibold text-warn" : "text-ink-600"}`}>{left} unused backup codes left.</p>
      <details className="rounded-xl border border-ink-200 p-4">
        <summary className="cursor-pointer text-sm font-semibold">Make new backup codes</summary>
        <form onSubmit={send(renew)} className="mt-4 space-y-4">
          <Code backup />
          <Problem text={problem} />
          <button disabled={renewing} className={btnClass("secondary", "md")}>Make new codes</button>
        </form>
      </details>
      <details className="rounded-xl border border-ink-200 p-4">
        <summary className="cursor-pointer text-sm font-semibold">Turn off, or move to a new phone</summary>
        <form onSubmit={send(stop)} className="mt-4 space-y-4">
          <p className="text-sm text-ink-500">For a new phone: turn it off here, then set it up again.</p>
          <Password />
          <Code backup />
          <Problem text={s.error} />
          <button disabled={stopping} className={btnClass("secondary", "md")}>Turn off</button>
        </form>
      </details>
    </div>
  );
}
