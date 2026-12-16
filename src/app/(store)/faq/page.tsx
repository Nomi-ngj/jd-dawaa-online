import { getSettings } from "@/lib/settings";
import { FAQS } from "@/lib/content";
import { FaqList } from "@/components/FaqList";
import { Breadcrumb, WhatsAppButton } from "@/components/ui";
import { waMsg } from "@/lib/catalog";

export const metadata = { title: "FAQs" };

export default async function FaqPage() {
  await getSettings();
  return (
    <div className="container-site section max-w-4xl pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "FAQs" }]} />
      <h1 className="text-h1 mt-4">Frequently Asked Questions</h1>
      <div className="mt-10 space-y-10">
        {FAQS.map((g) => (
          <section key={g.group}>
            <h2 className="mb-4 font-display text-2xl font-semibold">{g.group}</h2>
            <FaqList items={g.items} />
          </section>
        ))}
      </div>
      <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl bg-herb-50 p-8 text-center">
        <p className="font-display text-xl font-semibold">Still have a question?</p>
        <WhatsAppButton href={waMsg("general")}>Ask us on WhatsApp</WhatsAppButton>
      </div>
    </div>
  );
}
