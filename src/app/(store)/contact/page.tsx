import { getSettings } from "@/lib/settings";
import { ContactForm } from "@/components/forms";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { Reveal } from "@/components/motion";
import { Breadcrumb } from "@/components/ui";
import { S, waMsg } from "@/lib/catalog";

export const metadata = { title: "Contact Us" };

export default async function ContactPage() {
  await getSettings();
  const items = [
    { icon: <WhatsAppIcon size={22} />, t: "WhatsApp", v: S().contact.phoneDisplay, href: waMsg("general") },
    { icon: <Icon name="phone" size={22} />, t: "Phone", v: S().contact.phoneDisplay, href: `tel:+${S().contact.whatsapp}` },
    { icon: <Icon name="clock" size={22} />, t: "Hours", v: S().contact.hours },
    { icon: <Icon name="pin" size={22} />, t: "Delivery", v: "All over Pakistan" },
  ];
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Contact" }]} />
      <h1 className="text-h1 mt-4">Contact Us</h1>
      <p className="mt-3 max-w-xl text-ink-500">Questions about a product, an order, or which remedy is right for you? We&apos;re happy to help.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <Reveal className="rounded-2xl border border-ink-200 bg-white p-6 md:p-8">
          <h2 className="mb-6 font-display text-2xl font-semibold">Send us a message</h2>
          <ContactForm />
        </Reveal>
        <Reveal delay={0.1} className="space-y-3">
          {items.map((i) => {
            const inner = (
              <>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-herb-50 text-herb-500">{i.icon}</span>
                <span>
                  <span className="block text-sm text-ink-500">{i.t}</span>
                  <span className="block font-semibold text-ink-800">{i.v}</span>
                </span>
              </>
            );
            return i.href ? (
              <a key={i.t} href={i.href} target={i.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4 transition-colors hover:border-herb-300">{inner}</a>
            ) : (
              <div key={i.t} className="flex items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4">{inner}</div>
            );
          })}
          <div className="grid aspect-[4/3] place-items-center rounded-2xl border border-dashed border-ink-300 bg-ink-100 text-sm text-ink-500">Map — add your shop location</div>
        </Reveal>
      </div>
    </div>
  );
}
