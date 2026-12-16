"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { formatPrice, pointsValue } from "@/lib/catalog";
import { api, VerifyStep, type CodeSent } from "./AuthForms";
import { CountUp } from "./motion";
import { Icon } from "./Icon";
import { btnClass } from "./ui";

function PointsBadge({ points }: { points: number }) {
  return (
    <div className="relative flex items-center gap-4">
      <motion.span
        initial={{ scale: 0.6, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 text-on-accent shadow-[0_8px_24px_rgba(201,162,74,0.45)]"
      >
        <Icon name="star" size={30} fill="currentColor" strokeWidth={1.2} />
      </motion.span>
      <div>
        <p className="text-overline text-gold-700">You earned</p>
        <p className="font-display text-3xl font-bold text-ink-800">
          <CountUp to={points} /> points
        </p>
        <p className="text-sm text-ink-500">Worth {formatPrice(pointsValue(points))} off a future order</p>
      </div>
    </div>
  );
}

export function ClaimPoints({
  orderNo,
  points,
  firstName,
  lastName,
  email,
  signedInAs,
}: {
  orderNo: string;
  points: number;
  firstName: string;
  lastName: string;
  email: string | null;
  signedInAs: string | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "code" | "done" | "skipped">("form");
  const [sent, setSent] = useState<CodeSent | null>(null);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);

  if (step === "done")
    return (
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border border-herb-200 bg-herb-50 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <PointsBadge points={points} />
          <div className="max-w-sm text-sm text-herb-700">
            <p className="font-semibold">✓ Saved to your account</p>
            <p>Your points become usable once this order is delivered. Redeem them at checkout any time.</p>
            <Link href="/account" className="mt-3 inline-block font-semibold underline">Go to my account →</Link>
          </div>
        </div>
      </motion.div>
    );

  if (step === "skipped")
    return (
      <div className="rounded-2xl border border-ink-200 bg-white p-5 text-sm text-ink-500">
        You skipped saving points for this order. Next time, <Link href="/account/register" className="font-semibold text-herb-600 underline">create an account</Link> before checkout to earn points automatically.
      </div>
    );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-gold-300 bg-gradient-to-br from-gold-100 via-white to-white p-6 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="space-y-4">
          <PointsBadge points={points} />
          <p className="text-ink-600">
            Every Rs. 1 you spend earns 1 point. <strong>Redeem them on your next order</strong> — just set a password and verify your email to keep them.
          </p>
          <ul className="space-y-2 text-sm text-ink-600">
            <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> Use points as a discount at checkout</li>
            <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> Track all your orders in one place</li>
            <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> Faster checkout next time</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-5 md:p-6">
          <AnimatePresence mode="wait">
            {signedInAs ? (
              <motion.div key="attach" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-center">
                <p className="font-display text-xl font-semibold">Add to your account?</p>
                <p className="text-sm text-ink-500">You&apos;re signed in as {signedInAs}.</p>
                {err ? <p className="text-sm text-danger">{err}</p> : null}
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    setLoading(true);
                    try {
                      await api("/api/account/claim-attach", { orderNo });
                      setStep("done");
                      router.refresh();
                    } catch (e) {
                      setErr((e as Error).message);
                    }
                    setLoading(false);
                  }}
                  className={btnClass("primary", "lg", "w-full")}
                >
                  Add {points.toLocaleString("en-PK")} points to my account
                </button>
              </motion.div>
            ) : step === "code" && sent ? (
              <VerifyStep key="code" sent={sent} purpose="claim" onBack={() => setStep("form")} onVerified={() => { setStep("done"); router.refresh(); }} />
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
                  if (d.password !== d.confirm) return setErr("Passwords don't match");
                  setLoading(true);
                  setErr("");
                  setNeedLogin(false);
                  try {
                    const r = await api<CodeSent>("/api/account/claim", { orderNo, firstName: d.firstName, lastName: d.lastName, email: d.email, password: d.password });
                    setSent(r);
                    setStep("code");
                  } catch (x) {
                    setErr((x as Error).message);
                    if ((x as { status?: number }).status === 409) setNeedLogin(true);
                  }
                  setLoading(false);
                }}
              >
                <p className="font-display text-xl font-semibold">Save your points</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label" htmlFor="c-first">First name</label>
                    <input id="c-first" name="firstName" required defaultValue={firstName} className="input" autoComplete="given-name" />
                  </div>
                  <div>
                    <label className="label" htmlFor="c-last">Last name</label>
                    <input id="c-last" name="lastName" defaultValue={lastName} className="input" autoComplete="family-name" />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="c-email">Email</label>
                  <input id="c-email" name="email" type="email" required defaultValue={email ?? ""} className="input" autoComplete="email" placeholder="you@example.com" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="c-pass">Create password</label>
                    <input id="c-pass" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" placeholder="8+ characters" />
                  </div>
                  <div>
                    <label className="label" htmlFor="c-confirm">Confirm password</label>
                    <input id="c-confirm" name="confirm" type="password" required minLength={8} className="input" autoComplete="new-password" />
                  </div>
                </div>
                {err ? (
                  <p className="text-sm text-danger">
                    {err}{" "}
                    {needLogin ? <Link href={`/account/login?next=${encodeURIComponent(`/order/${orderNo}`)}`} className="font-semibold underline">Sign in</Link> : null}
                  </p>
                ) : null}
                <button disabled={loading} className={btnClass("primary", "lg", "w-full")}>
                  {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="mail" size={18} />}
                  {loading ? "Sending code…" : "Send verification code"}
                </button>
                <button type="button" onClick={() => setConfirmSkip(true)} className="w-full text-center text-sm text-ink-500 hover:text-ink-800">
                  Skip for now
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {confirmSkip ? (
          <motion.div className="fixed inset-0 z-[400] grid place-items-center bg-ink-900/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmSkip(false)}>
            <motion.div role="alertdialog" aria-labelledby="skip-title" initial={{ y: 16, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 8, opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-sm rounded-3xl bg-white p-6 text-center" onClick={(e) => e.stopPropagation()}>
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-500"><Icon name="star" size={26} /></span>
              <p id="skip-title" className="font-display text-xl font-semibold">Lose {points.toLocaleString("en-PK")} points?</p>
              <p className="mt-2 text-sm text-ink-500">If you skip, the points from this order ({formatPrice(pointsValue(points))} value) can&apos;t be added later.</p>
              <div className="mt-5 grid gap-2">
                <button type="button" onClick={() => setConfirmSkip(false)} className={btnClass("primary", "md", "w-full")}>Keep my points</button>
                <button
                  type="button"
                  onClick={async () => {
                    await api("/api/account/claim-skip", { orderNo }).catch(() => {});
                    setConfirmSkip(false);
                    setStep("skipped");
                  }}
                  className={btnClass("ghost", "md", "w-full")}
                >
                  Skip and lose points
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
