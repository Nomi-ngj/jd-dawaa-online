"use client";

import { useRef, useState } from "react";
import { S, formatPrice } from "@/lib/catalog";
import { useI18n } from "./I18nProvider";
import { Icon } from "./Icon";
import { btnClass } from "./ui";

/** Where to send money for a wallet or bank payment (Admin → Settings → Delivery, payment & points). */
export function PaymentDetails({ method, amount }: { method: string; amount?: number }) {
  const { t } = useI18n();
  const m = S().catalog.payments.find((x) => x.id === method);
  const [copied, setCopied] = useState(false);
  if (!m || method === "cod" || !m.account) return null;
  const copy = () => navigator.clipboard?.writeText(m.account!.replace(/\s+/g, "")).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => undefined);
  return (
    <div className="rounded-xl border border-ink-200 bg-ink-25 p-4 text-sm">
      {amount ? <p className="mb-3 font-medium text-ink-800">{t("pay_send_to", { amount: formatPrice(amount) })}</p> : null}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        {m.bank ? <><dt className="text-ink-500">{t("bank_name")}</dt><dd className="font-medium text-ink-800">{m.bank}</dd></> : null}
        {m.title ? <><dt className="text-ink-500">{t("account_title")}</dt><dd className="font-medium text-ink-800">{m.title}</dd></> : null}
        <dt className="text-ink-500">{t(method === "bank" || m.bank ? "account_number" : "wallet_number")}</dt>
        <dd className="flex flex-wrap items-center gap-2">
          <span dir="ltr" className="font-mono text-base font-semibold tracking-wide text-ink-800">{m.account}</span>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2 py-1 text-xs font-medium text-ink-600 hover:bg-ink-100">
            <Icon name={copied ? "check" : "box"} size={13} /> {copied ? t("copied") : t("copy")}
          </button>
        </dd>
      </dl>
    </div>
  );
}

/** Picks a payment screenshot and uploads it privately. Calls onDone with its id. */
export function ProofUpload({ onDone, done, label, hint, problem }: { onDone: (id: string) => void; done?: boolean; label?: string; hint?: string; problem?: string }) {
  const { t, tm } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const pick = async (f: File) => {
    setError("");
    if (f.size > 5 * 1024 * 1024) return setError(tm("The picture is larger than 5 MB."));
    setBusy(true);
    const body = new FormData();
    body.append("file", f);
    try {
      const r = await fetch("/api/payment-proof", { method: "POST", body });
      const j = (await r.json()) as { id?: string; error?: string };
      if (!j.id) throw new Error(j.error || "Something went wrong. Please try again.");
      setPreview(URL.createObjectURL(f));
      onDone(j.id);
    } catch (e) {
      setError(tm((e as Error).message));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-ink-800">{label ?? t("upload_payment_screenshot")}</p>
      <div className="flex flex-wrap items-center gap-3">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-16 w-16 rounded-lg border border-ink-200 object-cover" />
        ) : null}
        <input ref={input} id="proof-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-invalid={problem ? true : undefined} aria-describedby="proof-help" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
        <label htmlFor="proof-file" className={btnClass("secondary", "sm", busy ? "pointer-events-none opacity-60" : "cursor-pointer")}>
          <Icon name="plus" size={14} /> {busy ? t("uploading") : done ? t("change_picture") : t("choose_picture")}
        </label>
        {done && !busy ? <span className="text-sm font-medium text-herb-600">{t("screenshot_attached")}</span> : null}
      </div>
      {error || problem ? <p id="proof-help" role="alert" className="text-sm text-danger">{error || problem}</p> : <p id="proof-help" className="text-xs text-ink-500">{hint ?? t("upload_payment_hint")}</p>}
    </div>
  );
}
