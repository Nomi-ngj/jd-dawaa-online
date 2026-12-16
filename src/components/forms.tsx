"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { CITIES, CONCERNS, S } from "@/lib/catalog";
import { Icon } from "./Icon";
import { btnClass } from "./ui";

async function postJSON(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
  return d;
}

function fd(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
}

export function Field({ label, name, type = "text", required, placeholder, children, error, className = "", autoComplete, defaultValue }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; children?: React.ReactNode; error?: string; className?: string; autoComplete?: string; defaultValue?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label} {required ? <span className="text-brand-500">*</span> : <span className="text-ink-400">(optional)</span>}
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
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [err, setErr] = useState("");
  if (state === "done") return <p className={`font-medium ${dark ? "text-gold-300" : "text-herb-600"}`}>✓ Thank you! You&apos;ll get our tips and offers on WhatsApp.</p>;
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
          setErr((x as Error).message);
          setState("idle");
        }
      }}
    >
      <input name="phone" type="tel" required placeholder="Your WhatsApp number" aria-label="WhatsApp number" className={`input flex-1 !rounded-full ${dark ? "!border-ink-0/20 !bg-ink-0/10 !text-ink-0 placeholder:!text-ink-0/50" : ""}`} />
      <button className={btnClass("primary", "md", dark ? "!bg-ink-0 !text-ink-900 hover:!bg-gold-300 !shadow-none" : "")} disabled={state === "loading"}>
        {state === "loading" ? "Joining…" : "Get Updates"}
      </button>
      {err ? <p className="text-sm text-danger">{err}</p> : null}
    </form>
  );
}

/** "Our hakeem or a representative will contact you…" — text set in Admin → Settings → WhatsApp. */
export function FormNote() {
  const note = S().whatsapp.formNote;
  if (!note) return null;
  return (
    <p className="mb-6 flex gap-3 rounded-[calc(var(--radius-card)*0.6)] border border-gold-500/40 bg-gold-100/60 p-4 text-[14.5px] leading-relaxed text-ink-700">
      <Icon name="chat" size={18} className="mt-0.5 shrink-0 text-gold-700" />
      {note}
    </p>
  );
}

export function ConsultForm({ defaultConcern, compact }: { defaultConcern?: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(0);
  if (state === "done") return <Success title="Request received" text="Our hakeem will contact you shortly at your preferred time. Your information stays private." />;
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
          setErr((x as Error).message);
          setShake((s) => s + 1);
          setState("idle");
        }
      }}
    >
      <Field label="Full name" name="name" required autoComplete="name" />
      <Field label="Phone / WhatsApp" name="phone" type="tel" required autoComplete="tel" placeholder="03XX-XXXXXXX" />
      {!compact ? (
        <>
          <Field label="Age" name="age" type="number" />
          <Field label="Gender" name="gender">
            <select id="gender" name="gender" className="input" defaultValue="">
              <option value="">Prefer not to say</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </Field>
          <Field label="City" name="city">
            <select id="city" name="city" className="input" defaultValue="">
              <option value="">Select city</option>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </>
      ) : null}
      <Field label="Concern" name="concern" required>
        <select id="concern" name="concern" required className="input" defaultValue={defaultConcern ?? ""}>
          <option value="" disabled>
            Select a concern
          </option>
          {CONCERNS.map((c) => (
            <option key={c.slug}>{c.name}</option>
          ))}
          <option>Men&apos;s Vitality</option>
          <option>Trying to conceive</option>
          <option>Pregnancy care</option>
          <option>Other</option>
        </select>
      </Field>
      <Field label="Describe your concern" name="description" className="sm:col-span-2">
        <textarea id="description" name="description" className="input" placeholder="How long, what you've tried, any medicines you take…" />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="label">Preferred contact</legend>
        <div className="flex flex-wrap gap-3">
          {["WhatsApp", "Phone call"].map((m, i) => (
            <label key={m} className="flex cursor-pointer items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm has-[:checked]:border-herb-500 has-[:checked]:bg-herb-50 has-[:checked]:text-herb-700">
              <input type="radio" name="contactMethod" value={m} defaultChecked={i === 0} className="accent-herb-500" />
              {m}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Preferred time" name="preferredTime">
        <select id="preferredTime" name="preferredTime" className="input" defaultValue="Anytime">
          <option>Anytime</option>
          <option>Morning (10am–1pm)</option>
          <option>Afternoon (1pm–5pm)</option>
          <option>Evening (5pm–8pm)</option>
        </select>
      </Field>
      <label className="flex items-start gap-2 text-sm text-ink-600 sm:col-span-2">
        <input type="checkbox" required className="mt-1 accent-herb-500" />I agree to be contacted by JD Dawaa Online about my concern.
      </label>
      {err ? <p className="text-sm text-danger sm:col-span-2">{err}</p> : null}
      <button className={btnClass("primary", "lg", "sm:col-span-2")} disabled={state === "loading"}>
        {state === "loading" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : null}
        Request Consultation
      </button>
    </motion.form>
  );
}

export function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [err, setErr] = useState("");
  if (state === "done") return <Success title="Message sent" text="Thank you for reaching out. We usually reply within a few hours on working days." />;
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
          setErr((x as Error).message);
          setState("idle");
        }
      }}
    >
      <Field label="Name" name="name" required autoComplete="name" />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
      <Field label="Email" name="email" type="email" autoComplete="email" className="sm:col-span-2" />
      <Field label="Message" name="message" required className="sm:col-span-2">
        <textarea id="message" name="message" required className="input" />
      </Field>
      {err ? <p className="text-sm text-danger sm:col-span-2">{err}</p> : null}
      <button className={btnClass("primary", "lg", "sm:col-span-2")} disabled={state === "loading"}>
        {state === "loading" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
