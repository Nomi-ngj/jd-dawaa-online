import { getSettings } from "@/lib/settings";
import { ConsultForm } from "@/components/forms";
import { FaqList } from "@/components/FaqList";
import { Icon } from "@/components/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Breadcrumb, ButtonLink, LeafDecor, SectionHeader, WhatsAppButton } from "@/components/ui";
import { S, waMsg } from "@/lib/catalog";

export const metadata = { title: "Consult a Hakeem", description: "Free, private guidance from our hakeem on WhatsApp or a call." };

export default async function ConsultPage() {
  await getSettings();
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <LeafDecor className="absolute -right-10 top-0 h-72 w-72 text-herb-200/50" />
        <div className="container-site relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2">
          <div>
            <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Consult a Hakeem" }]} />
            <Reveal>
              <p className="text-overline mb-3 mt-6 text-herb-500">Free • Private • Personal</p>
              <h1 className="text-display">Personal Guidance from Our Hakeem</h1>
              <p className="mt-5 max-w-lg text-lg text-ink-500">Tell us what&apos;s troubling you. Our hakeem will suggest a simple herbal routine suited to you — and tell you honestly when a doctor is the better choice.</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3">
              <WhatsAppButton href={waMsg("hakeem")} size="lg" />
              <ButtonLink href="#request" variant="secondary" size="lg">Request a Call</ButtonLink>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="overflow-hidden rounded-[var(--radius-banner)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/jd-about-herbs-apothecary.jpg" alt="Herbal workspace with mortar and pestle" className="aspect-[4/3] w-full object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHeader center overline="How it works" title="Three simple steps" />
          <Stagger className="relative grid gap-6 md:grid-cols-3">
            {[
              { i: "chat", t: "Share your concern", d: "Fill the form or message us on WhatsApp." },
              { i: "phone", t: "Talk to the hakeem", d: "Get a call or chat at a time that suits you." },
              { i: "leaf", t: "Get your routine", d: "Receive a simple herbal routine and diet tips." },
            ].map((s, i) => (
              <StaggerItem key={s.t} className="relative flex flex-col items-center gap-3 rounded-2xl border border-ink-200 bg-white p-6 text-center">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-ink-800 px-2.5 py-0.5 text-xs font-bold text-white">Step {i + 1}</span>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-herb-50 text-herb-500"><Icon name={s.i} size={26} /></span>
                <p className="font-display text-xl font-semibold">{s.t}</p>
                <p className="text-sm text-ink-500">{s.d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="request" className="section scroll-mt-28 bg-white">
        <div className="container-site grid gap-10 lg:grid-cols-[360px_1fr]">
          <div className="space-y-6">
            <Reveal className="rounded-2xl border border-ink-200 bg-ink-25 p-6">
              <div className="flex items-center gap-4">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-100 font-display text-2xl font-bold text-gold-700">H</span>
                <div>
                  <p className="font-display text-xl font-semibold">Our Hakeem</p>
                  <p className="text-sm text-ink-500">Unani practitioner</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2 text-sm text-ink-600">
                <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> 10+ years of experience</li>
                <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> Urdu, Punjabi & English</li>
                <li className="flex items-center gap-2"><Icon name="clock" size={16} className="text-herb-500" /> {S().contact.hours}</li>
              </ul>
            </Reveal>
            <Reveal delay={0.05} className="flex items-start gap-3 rounded-2xl bg-herb-50 p-5 text-sm text-herb-700">
              <Icon name="lock" size={20} className="shrink-0" />
              <p>Your information stays private and confidential. We never share your details.</p>
            </Reveal>
            <p className="text-sm text-ink-500">For emergencies or serious conditions, please visit a qualified doctor or hospital immediately.</p>
          </div>
          <Reveal delay={0.1} className="rounded-2xl border border-ink-200 bg-white p-6 md:p-8">
            <h2 className="mb-6 font-display text-2xl font-semibold">Request a consultation</h2>
            <ConsultForm />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site max-w-3xl">
          <SectionHeader title="Questions about consultations" />
          <FaqList items={[
            { q: "Is the consultation free?", a: "Yes. Advice from our hakeem is free, whether or not you buy anything." },
            { q: "How soon will I be contacted?", a: `Usually within a few hours during working hours (${S().contact.hours}).` },
            { q: "Can I consult for a family member?", a: "Yes — just share their age and concern in the form." },
            { q: "Will you replace my doctor's treatment?", a: "No. Herbal remedies can support your wellbeing, but they don't replace medical treatment. Please continue any prescribed medicines." },
          ]} />
        </div>
      </section>
    </>
  );
}
