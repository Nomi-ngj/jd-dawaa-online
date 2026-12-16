"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { btnClass } from "./ui";
import { Field } from "./forms";

export async function api<T = Record<string, unknown>>(url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || "Something went wrong. Please try again."), { status: r.status });
  return d as T;
}

export type CodeSent = { email: string; sentTo?: string; devCode?: string };

/* ---------------- 6-digit code input ---------------- */

export function CodeInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, " ").slice(0, 6).split("");
  const set = (i: number, d: string) => {
    const arr = value.padEnd(6, " ").slice(0, 6).split("");
    arr[i] = d || " ";
    onChange(arr.join("").replace(/\s+$/, "").replace(/ /g, ""));
  };
  return (
    <div className="flex justify-center gap-2 sm:gap-3" onPaste={(e) => {
      const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
      if (t) {
        e.preventDefault();
        onChange(t);
        refs.current[Math.min(5, t.length)]?.focus();
      }
    }}>
      {digits.map((d, i) => (
        <motion.input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          maxLength={1}
          disabled={disabled}
          value={d.trim()}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, scale: d.trim() ? [1, 1.08, 1] : 1 }}
          transition={{ delay: i * 0.03, duration: 0.2 }}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(-1);
            set(i, v);
            if (v && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d.trim() && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
          }}
          className="h-14 w-11 rounded-xl border border-ink-200 bg-white text-center text-2xl font-bold tabular-nums text-ink-800 focus:border-herb-400 focus:shadow-[0_0_0_3px_var(--color-herb-50)] focus:outline-none sm:w-12"
        />
      ))}
    </div>
  );
}

/* ---------------- verify step ---------------- */

export function VerifyStep({
  sent,
  purpose,
  onVerified,
  onBack,
  needNewPassword,
}: {
  sent: CodeSent;
  purpose: "register" | "claim" | "reset";
  onVerified: (res: { points?: number }) => void;
  onBack?: () => void;
  needNewPassword?: boolean;
}) {
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [cool, setCool] = useState(45);
  const [devCode, setDevCode] = useState(sent.devCode);
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (cool <= 0) return;
    const t = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cool]);

  const submit = async (c = code) => {
    if (c.length !== 6) return setErr("Enter the 6-digit code");
    if (needNewPassword && newPassword.length < 8) return setErr("New password must be at least 8 characters");
    setLoading(true);
    setErr("");
    try {
      const r = await api<{ points?: number }>("/api/account/verify", { email: sent.email, purpose, code: c, newPassword: needNewPassword ? newPassword : undefined });
      onVerified(r);
    } catch (e) {
      setErr((e as Error).message);
      setShake((s) => s + 1);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code.length === 6 && !needNewPassword && !loading) submit(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="space-y-5 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-herb-50 text-herb-500">
        <Icon name="mail" size={26} />
      </span>
      <div>
        <p className="font-display text-2xl font-semibold">Check your email</p>
        <p className="mt-1 text-sm text-ink-500">
          We sent a 6-digit code to <strong className="text-ink-800">{sent.sentTo || sent.email}</strong>
          {sent.sentTo && sent.sentTo !== sent.email ? <span className="block text-xs">(testing mode — real address: {sent.email})</span> : null}
        </p>
      </div>
      {devCode ? (
        <p className="rounded-xl bg-gold-100 px-3 py-2 text-xs text-gold-700">
          Dev mode (no email service set up): your code is <strong className="tracking-widest">{devCode}</strong>
        </p>
      ) : null}
      <motion.div key={shake} animate={shake ? { x: [0, -6, 6, -6, 6, 0] } : {}} transition={{ duration: 0.35 }}>
        <CodeInput value={code} onChange={setCode} disabled={loading} />
      </motion.div>
      {needNewPassword ? (
        <div className="text-left">
          <label className="label" htmlFor="newPassword">New password</label>
          <input id="newPassword" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input" placeholder="At least 8 characters" />
        </div>
      ) : null}
      <AnimatePresence>{err ? <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-danger">{err}</motion.p> : null}</AnimatePresence>
      <button type="button" onClick={() => submit()} disabled={loading} className={btnClass("primary", "lg", "w-full")}>
        {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : null}
        {loading ? "Verifying…" : needNewPassword ? "Reset password" : "Verify"}
      </button>
      <div className="flex items-center justify-between text-sm">
        {onBack ? (
          <button type="button" onClick={onBack} className="text-ink-500 hover:text-ink-800">← Change details</button>
        ) : <span />}
        <button
          type="button"
          disabled={cool > 0}
          onClick={async () => {
            setErr("");
            try {
              const r = await api<CodeSent>("/api/account/resend", { email: sent.email, purpose });
              setDevCode(r.devCode);
              setCool(45);
              setCode("");
            } catch (e) {
              setErr((e as Error).message);
            }
          }}
          className="font-semibold text-herb-600 disabled:text-ink-400"
        >
          {cool > 0 ? `Resend code in ${cool}s` : "Resend code"}
        </button>
      </div>
    </motion.div>
  );
}

function PasswordInput({ name = "password", label = "Password", autoComplete = "new-password" }: { name?: string; label?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={name}>{label} <span className="text-brand-500">*</span></label>
      <div className="relative">
        <input id={name} name={name} type={show ? "text" : "password"} required minLength={autoComplete === "new-password" ? 8 : 1} autoComplete={autoComplete} className="input pr-16" placeholder={autoComplete === "new-password" ? "At least 8 characters" : ""} />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-500 hover:text-ink-800">{show ? "Hide" : "Show"}</button>
      </div>
    </div>
  );
}

const fd = (f: HTMLFormElement) => Object.fromEntries(new FormData(f).entries()) as Record<string, string>;

/* ---------------- login / register / forgot ---------------- */

export function AuthCard({ mode, next = "/account" }: { mode: "login" | "register" | "forgot"; next?: string }) {
  const router = useRouter();
  const [sent, setSent] = useState<CodeSent | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const done = () => {
    router.push(next);
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-ink-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
      <AnimatePresence mode="wait">
        {sent ? (
          <VerifyStep key="v" sent={sent} purpose={mode === "forgot" ? "reset" : "register"} needNewPassword={mode === "forgot"} onBack={() => setSent(null)} onVerified={done} />
        ) : (
          <motion.form
            key="f"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const d = fd(e.currentTarget);
              setLoading(true);
              setErr("");
              try {
                if (mode === "login") {
                  await api("/api/account/login", d);
                  done();
                  return;
                }
                const r = await api<CodeSent>(mode === "register" ? "/api/account/register" : "/api/account/forgot", d);
                setSent({ email: r.email || d.email, sentTo: r.sentTo, devCode: r.devCode });
              } catch (x) {
                setErr((x as Error).message);
              }
              setLoading(false);
            }}
          >
            <div className="mb-2 text-center">
              <p className="font-display text-3xl font-semibold">{mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : "Reset password"}</p>
              <p className="mt-1 text-sm text-ink-500">
                {mode === "login" ? "Sign in to see your points and orders." : mode === "register" ? "Earn 1 point for every Rupee you spend." : "We'll email you a code to set a new password."}
              </p>
            </div>
            {mode === "register" ? (
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name" name="firstName" required autoComplete="given-name" />
                <Field label="Last name" name="lastName" autoComplete="family-name" />
              </div>
            ) : null}
            <Field label="Email" name="email" type="email" required autoComplete="email" />
            {mode === "register" ? <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" placeholder="03XX-XXXXXXX" /> : null}
            {mode !== "forgot" ? <PasswordInput autoComplete={mode === "login" ? "current-password" : "new-password"} /> : null}
            {mode === "login" ? (
              <div className="text-right">
                <Link href="/account/forgot" className="text-sm font-semibold text-herb-600 hover:underline">Forgot password?</Link>
              </div>
            ) : null}
            {err ? <p className="text-sm text-danger">{err}</p> : null}
            <button disabled={loading} className={btnClass("primary", "lg", "w-full")}>
              {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : null}
              {mode === "login" ? "Sign in" : mode === "register" ? "Continue" : "Send code"}
            </button>
            <p className="text-center text-sm text-ink-500">
              {mode === "login" ? (
                <>New here? <Link href={`/account/register${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-herb-600 hover:underline">Create an account</Link></>
              ) : (
                <>Already have an account? <Link href={`/account/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-herb-600 hover:underline">Sign in</Link></>
              )}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
