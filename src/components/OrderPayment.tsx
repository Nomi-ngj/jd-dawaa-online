"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "./I18nProvider";
import { S, asksProof } from "@/lib/site-settings";
import { PaymentDetails, ProofUpload } from "./PaymentDetails";
import { btnClass } from "./ui";
import type { PaymentStatus } from "@/lib/types";

const TONE: Record<PaymentStatus, string> = {
  none: "",
  awaiting: "bg-gold-100 text-gold-700",
  submitted: "bg-herb-50 text-herb-700",
  verified: "bg-herb-50 text-herb-700",
  rejected: "bg-brand-50 text-brand-700",
};

/** Order page: where to pay, the payment's state, and sending the screenshot later. */
export function OrderPayment({ orderNo, method, status, amount }: { orderNo: string; method: string; status: PaymentStatus; amount: number }) {
  const { t, tm } = useI18n();
  const router = useRouter();
  const [proofId, setProofId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const proof = asksProof(S().catalog.payments.find((m) => m.id === method));
  const canPay = status === "awaiting" || status === "rejected";
  const send = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/orders/proof", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNo, proofId }) });
      const j = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      setMsg(t("screenshot_sent"));
      router.refresh();
    } catch (e) {
      setError(tm((e as Error).message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="w-full max-w-xl space-y-4 rounded-2xl border border-ink-200 bg-white p-5 text-start">
      <h2 className="font-display text-lg font-semibold">{t("payment_heading")}</h2>
      <p role="status" className={`rounded-xl px-4 py-3 text-sm ${TONE[msg ? "submitted" : status]}`}>{msg || t(status === "rejected" && !proof ? "payment_status_rejected_plain" : `payment_status_${status}`)}</p>
      {proof && status === "awaiting" ? <p className="text-sm text-ink-600">{t("you_chose_payment", { method: t(`pay_${method}`) })}</p> : null}
      {status !== "verified" ? <PaymentDetails method={method} amount={canPay ? amount : undefined} /> : null}
      {proof && canPay && !msg ? (
        <div className="space-y-3">
          <ProofUpload done={!!proofId} onDone={setProofId} />
          {proofId ? (
            <button type="button" disabled={busy} onClick={send} className={btnClass("primary", "md")}>
              {t("send_screenshot")}
            </button>
          ) : null}
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
