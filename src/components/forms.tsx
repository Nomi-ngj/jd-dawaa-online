"use client";

import { cityKey } from "@/lib/i18n/core";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { cities } from "@/lib/catalog";
import { Icon } from "./Icon";
import { btnClass } from "./ui";
import { useT, useTm } from "./I18nProvider";

async function postJSON(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "");
  return d;
}

function fd(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
}

export function Field({ label, name, type = "text", required, placeholder, children, error, className = "", autoComplete, defaultValue }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; children?: React.ReactNode; error?: string; className?: string; autoComplete?: string; defaultValue?: string }) {
  const t = useT();
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label} {required ? <span className="text-brand-500">*</span> : <span className="text-ink-400">{t("optional")}</span>}
      </label>
      {children ?? <input id={name} name={name} type={type} required={required} placeholder={placeholder} autoComplete={autoComplete} defaultValue={defaultValue} className="input" />}
      <AnimatePresence>
        {error ? (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1 text-sm text-danger">
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Success({ title, text }: { title: string; text: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="flex flex-col items-center gap-3 rounded-2xl bg-herb-50 p-8 text-center">
      <motion.span initial={{ scale: 0.6 }} animate={{ scale: [0.6, 1.1, 1] }} transition={{ duration: 0.45 }} className="grid h-14 w-14 place-items-center rounded-full bg-herb-500 text-white">
        <Icon name="check" size={28} strokeWidth={2.4} />
      </motion.span>
      <p className="font-display text-xl font-semibold text-ink-800">{title}</p>
      <p className="max-w-sm text-sm text-ink-600">{text}</p>
    </motion.div>
  );
}

export function NewsletterForm({ dark }: { dark?: boolean }) {
  const t = useT();
  const tm = useTm();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [err, setErr] = useState("");
  if (state === "done") return <p className={`font-medium ${dark ? "text-gold-300" : "text-herb-600"}`}>{t("newsletter_thanks")}</p>;
  return (
    <form
      className="flex w-full max-w-lg flex-col gap-3 sm:flex-row"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = fd(e.currentTarget);
        setState("loading");
        setErr("");
        try {
          await postJSON("/api/messages", { name: "Newsletter", phone: d.phone, message: "Subscribe to updates", kind: "newsletter" });
          setState("done");
        } catch (x) {
          setErr(tm((x as Error).message) || t("error_try_again"));
          setState("idle");
        }
      }}
    >
      <input name="phone" type="tel" required placeholder={t("your_whatsapp_number")} aria-label={t("whatsapp_number")} className={`input flex-1 !rounded-full ${dark ? "!border-ink-0/20 !bg-ink-0/10 !text-ink-0 placeholder:!text-ink-0/50" : ""}`} />
      <button className={btnClass("primary", "md", dark ? "!bg-ink-0 !text-ink-900 hover:!bg-gold-300 !shadow-none" : "")} disabled={state === "loading"}>
        {state === "loading" ? t("joining") : t("get_updates")}
      </button>
      {err ? <p className="text-sm text-danger">{err}</p> : null}
    </form>
  );
}

/** "Our hakeem or a representative will contact you…" — text set in Admin → Settings → WhatsApp. */
export function FormNote() {
  const note = useT()("consult_form_note");
  if (!note) return null;
  return (
    <p className="mb-6 flex gap-3 rounded-[calc(var(--radius-card)*0.6)] border border-gold-500/40 bg-gold-100/60 p-4 text-[14.5px] leading-relaxed text-ink-700">
      <Icon name="chat" size={18} className="mt-0.5 shrink-0 text-gold-700" />
      {note}
    </p>
  );
}

/** `concerns`: the published remedies (passed from the page), shown as choices. */
export function ConsultForm({ defaultConcern, compact, concerns = [] }: { defaultConcern?: string; compact?: boolean; concerns?: { slug: string; name: string }[] }) {
  const t = useT();
  const tm = useTm();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(0);
  if (state === "done") return <Success title={t("request_received")} text={t("request_received_text")} />;
  return (
    <motion.form
      key={shake}
      animate={shake ? { x: [0, -4, 4, -4, 4, 0] } : {}}
      transition={{ duration: 0.35 }}
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = fd(e.currentTarget);
        setState("loading");
        setErr("");
        try {
          await postJSON("/api/consultations", d);
          setState("done");
        } catch (x) {
          setErr(tm((x as Error).message) || t("error_try_again"));
          setShake((s) => s + 1);
          setState("idle");
        }
      }}
    >
      <Field label={t("full_name")} name="name" required autoComplete="name" />
      <Field label={t("phone_whatsapp")} name="phone" type="tel" required autoComplete="tel" placeholder={t("phone_placeholder")} />
      {!compact ? (
        <>
          <Field label={t("age")} name="age" type="number" />
          <Field label={t("gender")} name="gender">
            <select id="gender" name="gender" className="input" defaultValue="">
              <option value="">{t("prefer_not_to_say")}</option>
              <option value="Male">{t("male")}</option>
              <option value="Female">{t("female")}</option>
            </select>
          </Field>
          <Field label={t("city")} name="city">
            <select id="city" name="city" className="input" defaultValue="">
              <option value="">{t("select_city")}</option>
              {cities().map((c) => (
                <option key={c} value={c}>{t(cityKey(c))}</option>
              ))}
            </select>
          </Field>
        </>
      ) : null}
      <Field label={t("concern")} name="concern" required>
        <select id="concern" name="concern" required className="input" defaultValue={defaultConcern ?? ""}>
          <option value="" disabled>
            {t("select_a_concern")}
          </option>
          {concerns.map((c) => (
            <option key={c.slug} value={c.name}>{t(`concern_${c.slug.replace(/-/g, "_")}_name`)}</option>
          ))}
          <option value="Men's Vitality">{t("concern_mens_vitality")}</option>
          <option value="Trying to conceive">{t("concern_trying_to_conceive")}</option>
          <option value="Pregnancy care">{t("concern_pregnancy_care")}</option>
          <option value="Other">{t("concern_other")}</option>
        </select>
      </Field>
      <Field label={t("describe_your_concern")} name="description" className="sm:col-span-2">
        <textarea id="description" name="description" className="input" placeholder={t("describe_concern_placeholder")} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="label">{t("preferred_contact")}</legend>
        <div className="flex flex-wrap gap-3">
          {[["WhatsApp", t("contact_whatsapp")], ["Phone call", t("contact_phone_call")]].map(([m, label], i) => (
            <label key={m} className="flex cursor-pointer items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm has-[:checked]:border-herb-500 has-[:checked]:bg-herb-50 has-[:checked]:text-herb-700">
              <input type="radio" name="contactMethod" value={m} defaultChecked={i === 0} className="accent-herb-500" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={t("preferred_time")} name="preferredTime">
        <select id="preferredTime" name="preferredTime" className="input" defaultValue="Anytime">
          <option value="Anytime">{t("time_anytime")}</option>
          <option value="Morning (10am–1pm)">{t("time_morning")}</option>
          <option value="Afternoon (1pm–5pm)">{t("time_afternoon")}</option>
          <option value="Evening (5pm–8pm)">{t("time_evening")}</option>
        </select>
      </Field>
      <label className="flex items-start gap-2 text-sm text-ink-600 sm:col-span-2">
        <input type="checkbox" required className="mt-1 accent-herb-500" />{t("agree_to_be_contacted")}
      </label>
      {err ? <p className="text-sm text-danger sm:col-span-2">{err}</p> : null}
      <button className={btnClass("primary", "lg", "sm:col-span-2")} disabled={state === "loading"}>
        {state === "loading" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : null}
        {t("request_consultation")}
      </button>
    </motion.form>
  );
}

export function ContactForm() {
  const t = useT();
  const tm = useTm();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [err, setErr] = useState("");
  if (state === "done") return <Success title={t("message_sent")} text={t("message_sent_text")} />;
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = fd(e.currentTarget);
        setState("loading");
        setErr("");
        try {
          await postJSON("/api/messages", { ...d, kind: "contact" });
          setState("done");
        } catch (x) {
          setErr(tm((x as Error).message) || t("error_try_again"));
          setState("idle");
        }
      }}
    >
      <Field label={t("name")} name="name" required autoComplete="name" />
      <Field label={t("phone")} name="phone" type="tel" autoComplete="tel" />
      <Field label={t("email")} name="email" type="email" autoComplete="email" className="sm:col-span-2" />
      <Field label={t("message")} name="message" required className="sm:col-span-2">
        <textarea id="message" name="message" required className="input" />
      </Field>
      {err ? <p className="text-sm text-danger sm:col-span-2">{err}</p> : null}
      <button className={btnClass("primary", "lg", "sm:col-span-2")} disabled={state === "loading"}>
        {state === "loading" ? t("sending") : t("send_message")}
      </button>
    </form>
  );
}
