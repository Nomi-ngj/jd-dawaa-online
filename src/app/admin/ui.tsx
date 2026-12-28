import type { OrderStatus } from "@/lib/types";

const tones: Record<string, string> = {
  Pending: "bg-gold-100 text-gold-700",
  Confirmed: "bg-blue-50 text-blue-700",
  Packed: "bg-indigo-50 text-indigo-700",
  Shipped: "bg-herb-50 text-herb-700",
  "Out for Delivery": "bg-herb-100 text-herb-700",
  Delivered: "bg-herb-500 text-white",
  Cancelled: "bg-brand-50 text-brand-600",
  New: "bg-gold-100 text-gold-700",
  Contacted: "bg-herb-50 text-herb-700",
  Closed: "bg-ink-200 text-ink-600",
};

export function StatusPill({ status }: { status: OrderStatus | string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[status] ?? "bg-ink-100 text-ink-600"}`}>{status}</span>;
}

const payTones: Record<string, [string, string]> = {
  awaiting: ["Waiting for payment", "bg-gold-100 text-gold-700"],
  submitted: ["Screenshot to check", "bg-blue-50 text-blue-700"],
  verified: ["Payment received", "bg-herb-50 text-herb-700"],
  rejected: ["Payment not received", "bg-brand-50 text-brand-700"],
};

/** Payment state of a JazzCash / Easypaisa / bank order. Nothing for cash on delivery. */
export function PaymentPill({ status }: { status: string }) {
  const p = payTones[status];
  return p ? <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${p[1]}`}>{p[0]}</span> : null;
}

export function PageTitle({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {sub ? <p className="mt-1 text-ink-500">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink-200 bg-white ${className}`}>{children}</div>;
}

export function fmtDate(s: string) {
  return new Date(s.replace(" ", "T") + "Z").toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });
}
