import Link from "next/link";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Shipping & Returns" };

const sections = [
  { id: "delivery", t: "Delivery", body: ["We deliver to all cities and most towns across Pakistan through trusted courier partners.", "Orders are usually dispatched within 24 hours (working days) and delivered in 2–5 working days.", "Delivery is free on orders above Rs. 2,000. Otherwise a flat delivery charge of Rs. 200 applies."] },
  { id: "payment", t: "Payment", body: ["Cash on Delivery is available everywhere we deliver.", "You can also pay via JazzCash, Easypaisa or bank transfer — we'll share account details on WhatsApp after you order."] },
  { id: "packaging", t: "Packaging", body: ["All products are sealed and packed securely. Men's vitality products are shipped in plain, unbranded packaging for your privacy."] },
  { id: "returns", t: "Returns & Replacements", body: ["If your parcel arrives damaged, leaking or incorrect, send us a photo on WhatsApp within 48 hours of delivery and we'll replace it free of charge.", "For hygiene reasons, opened products cannot be returned unless they were damaged or incorrect.", "Unopened products can be returned within 7 days. Return shipping is paid by the customer."] },
  { id: "cancellations", t: "Cancellations", body: ["You can cancel your order any time before it is shipped by messaging us on WhatsApp with your order number."] },
];

export default function PolicyPage() {
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Shipping & Returns" }]} />
      <h1 className="text-h1 mt-4">Shipping & Returns</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <nav className="hidden lg:block" aria-label="On this page">
          <ul className="sticky top-32 space-y-2 text-sm">
            {sections.map((s) => <li key={s.id}><Link href={`#${s.id}`} className="link-underline text-ink-600 hover:text-ink-800">{s.t}</Link></li>)}
          </ul>
        </nav>
        <div className="prose-jd max-w-[68ch] text-[17px] text-ink-700">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-32">
              <h2>{s.t}</h2>
              {s.body.map((b) => <p key={b}>{b}</p>)}
            </section>
          ))}
          <p className="text-sm text-ink-500">Last updated: December 2026</p>
        </div>
      </div>
    </div>
  );
}
