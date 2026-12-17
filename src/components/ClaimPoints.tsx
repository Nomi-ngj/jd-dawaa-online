"use client";

import Link from "./Link";
import { useRouter } from "next/navigation";
import { useI18n, useT } from "./I18nProvider";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { formatPrice, pointsValue } from "@/lib/catalog";
import { api, VerifyStep, type CodeSent } from "./AuthForms";
import { CountUp } from "./motion";
import { Icon } from "./Icon";
import { btnClass } from "./ui";

function PointsBadge({ points }: { points: number }) {
  const t = useT();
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
        <p className="text-overline text-gold-700">{t("you_earned")}</p>
        <p className="font-display text-3xl font-bold text-ink-800">
          <CountUp to={points} /> {t("points_word")}
        </p>
        <p className="text-sm text-ink-500">{t("worth_off_future_order", { amount: formatPrice(pointsValue(points)) })}</p>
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
  const { t, tm } = useI18n();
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
            <p className="font-semibold">{t("saved_to_account")}</p>
            <p>{t("points_usable_after_delivery")}</p>
            <Link href="/account" className="mt-3 inline-block font-semibold underline">{t("go_to_my_account")}</Link>
          </div>
        </div>
      </motion.div>
    );

  if (step === "skipped")
    return (
      <div className="rounded-2xl border border-ink-200 bg-white p-5 text-sm text-ink-500">
        {t("skipped_saving_points")} <Link href="/account/register" className="font-semibold text-herb-600 underline">{t("create_an_account")}</Link> {t("before_checkout_earn")}
      </div>
    );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-gold-300 bg-gradient-to-br from-gold-100 via-white to-white p-6 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="space-y-4">
          <PointsBadge points={points} />
          <p className="text-ink-600">
            {t("points_how_it_works")}
          </p>
          <ul className="space-y-2 text-sm text-ink-600">
            <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> {t("points_perk_discount")}</li>
            <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> {t("points_perk_track")}</li>
            <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> {t("points_perk_faster")}</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-5 md:p-6">
          <AnimatePresence mode="wait">
            {signedInAs ? (
              <motion.div key="attach" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-center">
                <p className="font-display text-xl font-semibold">{t("add_to_your_account")}</p>
                <p className="text-sm text-ink-500">{t("signed_in_as", { email: signedInAs })}</p>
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
                      setErr(tm((e as Error).message));
                    }
                    setLoading(false);
                  }}
                  className={btnClass("primary", "lg", "w-full")}
                >
                  {t("add_points_to_account", { count: points.toLocaleString("en-PK") })}
                </button>
              </motion.div>
            ) : step === "code" && sent ? (
              <VerifyStep key="code" sent={sent} purpose="claim" onBack={() => setStep("form")} onVerified={() => { setStep("done"); router.refresh(); }} />
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
                  if (d.password !== d.confirm) return setErr(t("passwords_dont_match"));
                  setLoading(true);
                  setErr("");
                  setNeedLogin(false);
                  try {
                    const r = await api<CodeSent>("/api/account/claim", { orderNo, firstName: d.firstName, lastName: d.lastName, email: d.email, password: d.password });
                    setSent(r);
                    setStep("code");
                  } catch (x) {
                    setErr(tm((x as Error).message));
                    if ((x as { status?: number }).status === 409) setNeedLogin(true);
                  }
                  setLoading(false);
                }}
              >
                <p className="font-display text-xl font-semibold">{t("save_your_points")}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label" htmlFor="c-first">{t("first_name")}</label>
                    <input id="c-first" name="firstName" required defaultValue={firstName} className="input" autoComplete="given-name" />
                  </div>
                  <div>
                    <label className="label" htmlFor="c-last">{t("last_name")}</label>
                    <input id="c-last" name="lastName" defaultValue={lastName} className="input" autoComplete="family-name" />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="c-email">{t("email")}</label>
                  <input id="c-email" name="email" type="email" required defaultValue={email ?? ""} className="input" autoComplete="email" placeholder={t("email_placeholder")} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="c-pass">{t("create_password")}</label>
                    <input id="c-pass" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" placeholder={t("password_placeholder")} />
                  </div>
                  <div>
                    <label className="label" htmlFor="c-confirm">{t("confirm_password")}</label>
                    <input id="c-confirm" name="confirm" type="password" required minLength={8} className="input" autoComplete="new-password" />
                  </div>
                </div>
                {err ? (
                  <p className="text-sm text-danger">
                    {err}{" "}
                    {needLogin ? <Link href={`/account/login?next=${encodeURIComponent(`/order/${orderNo}`)}`} className="font-semibold underline">{t("sign_in")}</Link> : null}
                  </p>
                ) : null}
                <button disabled={loading} className={btnClass("primary", "lg", "w-full")}>
                  {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="mail" size={18} />}
                  {loading ? t("sending_code") : t("send_verification_code")}
                </button>
                <button type="button" onClick={() => setConfirmSkip(true)} className="w-full text-center text-sm text-ink-500 hover:text-ink-800">
                  {t("skip_for_now")}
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
              <p id="skip-title" className="font-display text-xl font-semibold">{t("lose_n_points", { count: points.toLocaleString("en-PK") })}</p>
              <p className="mt-2 text-sm text-ink-500">{t("skip_points_warning", { amount: formatPrice(pointsValue(points)) })}</p>
              <div className="mt-5 grid gap-2">
                <button type="button" onClick={() => setConfirmSkip(false)} className={btnClass("primary", "md", "w-full")}>{t("keep_my_points")}</button>
                <button
                  type="button"
                  onClick={async () => {
                    await api("/api/account/claim-skip", { orderNo }).catch(() => {});
                    setConfirmSkip(false);
                    setStep("skipped");
                  }}
                  className={btnClass("ghost", "md", "w-full")}
                >
                  {t("skip_and_lose_points")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
