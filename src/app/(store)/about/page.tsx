import { Icon } from "@/components/Icon";
import { CountUp, Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ConsultBand, Reviews } from "@/components/sections";
import { Breadcrumb, LeafDecor, SectionHeader } from "@/components/ui";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <LeafDecor className="absolute -right-10 -top-10 h-80 w-80 text-herb-200/50" />
        <div className="container-site relative py-12 text-center md:py-20">
          <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "About" }]} />
          <Reveal>
            <p className="text-overline mb-3 mt-8 text-herb-500">Our story</p>
            <h1 className="text-display mx-auto max-w-3xl">Rooted in Tradition, Made with Care</h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-500">JD Dawaa Online brings the trusted remedies of the Unani tradition to modern Pakistani homes — pure, honest and delivered to your door.</p>
          </Reveal>
        </div>
      </section>
      <section className="section">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-banner)]">
            <Parallax className="absolute -inset-y-6 inset-x-0" distance={30}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/products/oils-collection.jpg" alt="JD oils collection" className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>
          <Reveal delay={0.1} className="space-y-4 text-[17px] leading-relaxed text-ink-600">
            <h2 className="text-h2 text-ink-800">From the dawakhana to your doorstep</h2>
            <p>For generations, families have trusted the local dawakhana for pure oils and time-tested remedies. But finding genuine, unadulterated products has become harder every year.</p>
            <p>JD was started to change that. We source carefully, keep our oils single-ingredient and free of fillers, and prepare our formulas the traditional way — then pack them hygienically and deliver them anywhere in Pakistan.</p>
            <p>And because every person is different, our hakeem is just a WhatsApp message away for free, honest guidance.</p>
          </Reveal>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-site">
          <SectionHeader center overline="Our values" title="What we stand for" />
          <Stagger className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
            {[
              { i: "leaf", t: "Purity", d: "Nothing added. What's on the label is what's in the bottle." },
              { i: "sparkle", t: "Tradition", d: "Formulas rooted in centuries of Unani practice." },
              { i: "shield", t: "Hygiene", d: "Clean preparation and sealed, tamper-proof packaging." },
              { i: "chat", t: "Honesty", d: "No miracle claims — just honest guidance and fair prices." },
            ].map((v) => (
              <StaggerItem key={v.t} className="rounded-2xl border border-ink-200 bg-ink-25 p-6">
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-gold-100 text-gold-700"><Icon name={v.i} size={24} /></span>
                <p className="font-display text-xl font-semibold">{v.t}</p>
                <p className="mt-1 text-sm text-ink-500">{v.d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className="section">
        <div className="container-site">
          <SectionHeader center overline="Our process" title="How our oils are made" />
          <Stagger className="grid gap-5 md:grid-cols-4">
            {[
              { t: "Sourcing", d: "We select quality seeds, nuts and herbs from trusted suppliers." },
              { t: "Pressing", d: "Oils are pressed and prepared using traditional methods." },
              { t: "Filtering", d: "Carefully filtered for clarity — never diluted or mixed." },
              { t: "Bottling", d: "Hygienically bottled, sealed and labelled for you." },
            ].map((s, i) => (
              <StaggerItem key={s.t} className="relative rounded-2xl border border-ink-200 bg-white p-6">
                <span className="font-display text-5xl font-bold text-herb-100">0{i + 1}</span>
                <p className="mt-2 font-display text-xl font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-ink-500">{s.d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className="bg-ink-800 text-white">
        <div className="container-site grid grid-cols-1 gap-8 py-14 text-center sm:grid-cols-3">
          {[{ n: 25000, s: "+", l: "Customers served" }, { n: 20, s: "+", l: "Pure products" }, { n: 120, s: "+", l: "Cities delivered" }].map((x) => (
            <div key={x.l}>
              <CountUp to={x.n} suffix={x.s} className="font-display text-5xl font-bold text-gold-300" />
              <p className="mt-1 text-ink-200">{x.l}</p>
            </div>
          ))}
        </div>
      </section>
      <Reviews />
      <div className="section"><ConsultBand /></div>
    </>
  );
}
