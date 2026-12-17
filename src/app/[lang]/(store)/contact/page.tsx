import { getSettings } from "@/lib/settings";
import { ContactForm } from "@/components/forms";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { Reveal } from "@/components/motion";
import { S, waLink } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "contact", "/contact");
}

export default async function ContactPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const c = S().contact;
  const items = [
    { icon: <WhatsAppIcon size={22} />, t: t("whatsapp"), v: c.phoneDisplay, ltr: true, href: waLink(t("whatsapp_general")) },
    { icon: <Icon name="phone" size={22} />, t: t("phone"), v: c.phoneDisplay, ltr: true, href: `tel:+${c.whatsapp}` },
    ...(c.email ? [{ icon: <Icon name="mail" size={22} />, t: t("email"), v: c.email, ltr: true, href: `mailto:${c.email}` }] : []),
    { icon: <Icon name="clock" size={22} />, t: t("hours"), v: t("opening_hours") },
    { icon: <Icon name="pin" size={22} />, t: t("delivery"), v: t("address") },
  ];
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1">{t("contact_us")}</h1>
      <p className="mt-3 max-w-xl text-ink-500">{t("contact_intro")}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <Reveal className="rounded-2xl border border-ink-200 bg-ink-0 p-6 md:p-8">
          <h2 className="mb-6 font-display text-2xl font-semibold">{t("send_us_a_message")}</h2>
          <ContactForm />
        </Reveal>
        <Reveal delay={0.1} className="space-y-3">
          {items.map((i) => {
            const inner = (
              <>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-herb-50 text-herb-500">{i.icon}</span>
                <span>
                  <span className="block text-sm text-ink-500">{i.t}</span>
                  <span className="block font-semibold text-ink-800" dir={i.ltr ? "ltr" : undefined}>{i.v}</span>
                </span>
              </>
            );
            return i.href ? (
              <a key={i.t} href={i.href} target={i.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-4 rounded-2xl border border-ink-200 bg-ink-0 p-4 transition-colors hover:border-herb-300">{inner}</a>
            ) : (
              <div key={i.t} className="flex items-center gap-4 rounded-2xl border border-ink-200 bg-ink-0 p-4">{inner}</div>
            );
          })}
        </Reveal>
      </div>
    </div>
  );
}
