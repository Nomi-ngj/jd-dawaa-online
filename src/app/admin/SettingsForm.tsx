"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useTransition } from "react";
import { ImageField } from "./ImageField";
import { BODY_FONTS, BUILT_IN_PAYMENTS, DEFAULT_SETTINGS, PAGE_IMAGES, type CategorySetting, type PageImage, HEADING_FONTS, MENS_THEMES, MENS_THEMES_ON, THEME_PRESETS, fontStack, googleFontsUrl, isPkMobile, toWhatsApp, type Palette, type SiteSettings, type ThemeSettings } from "@/lib/site-settings";
import { saveSettingsAction } from "./actions";
import { btnClass } from "@/components/ui";
import { Icon } from "@/components/Icon";

const TABS = [
  { id: "look", label: "Look & feel" },
  { id: "home", label: "Home page" },
  { id: "contact", label: "Contact" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "store", label: "Delivery, payment & points" },
  { id: "catalog", label: "Catalog" },
  { id: "pages", label: "Pages & pictures" },
] as const;

const COLOR_FIELDS: { k: keyof Palette; label: string; hint: string }[] = [
  { k: "bg", label: "Page background", hint: "Behind everything" },
  { k: "surface", label: "Surface", hint: "Header, panels, inputs" },
  { k: "ink", label: "Text & dark sections", hint: "Main text, footer, hero" },
  { k: "action", label: "Buttons", hint: "Add to cart, checkout" },
  { k: "primary", label: "Natural / trust", hint: "Ticks, 'pure' labels" },
  { k: "accent", label: "Highlight", hint: "Stars, points, sale tags" },
];

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink-200 bg-ink-0 p-6 md:p-8">
      <h2 className="font-display text-xl">{title}</h2>
      {sub ? <p className="mt-1 text-sm text-ink-500">{sub}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Text({ label, value, onChange, hint, area, type = "text" }: { label: string; value: string | number; onChange: (v: string) => void; hint?: string; area?: boolean; type?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {area ? <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className="input" /> : <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          // numbers: typing replaces the old amount, and "0500" is tidied to "500"
          onFocus={type === "number" ? (e) => e.currentTarget.select() : undefined}
          onBlur={type === "number" ? (e) => { const n = e.currentTarget.value; if (n !== "" && String(Number(n)) !== n) e.currentTarget.value = String(Number(n)); } : undefined}
          className="input"
          step="any"
        />}
      {hint ? <span className="mt-1.5 block text-xs text-ink-500">{hint}</span> : null}
    </label>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-3 text-left text-[15px]">
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-herb-500" : "bg-ink-300"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left] ${checked ? "left-6" : "left-1"}`} />
      </span>
      {label}
      <span className={`text-[13px] ${checked ? "text-herb-600" : "text-ink-500"}`}>{checked ? "Visible" : "Hidden"}</span>
    </button>
  );
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-full bg-ink-100 p-1">
      {options.map((o) => (
        <button key={o.v} type="button" onClick={() => onChange(o.v)} className={`relative rounded-full px-4 py-2 text-sm ${value === o.v ? "text-ink-0" : "text-ink-600"}`}>
          {value === o.v ? <motion.span layoutId={`seg-${options.map((x) => x.v).join("")}`} className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

const RAD = { sharp: ["6px", "10px", "8px"], soft: ["16px", "24px", "14px"], round: ["28px", "40px", "20px"] } as const;
const SERIF = ["Fraunces", "Playfair Display", "Cormorant Garamond", "DM Serif Display", "Lora"];

function Preview({ theme, palette, label }: { theme: ThemeSettings; palette: Palette; label: string }) {
  const [card, , img] = RAD[theme.radius];
  const style = {
    "--t-bg": palette.bg,
    "--t-surface": palette.surface,
    "--t-ink": palette.ink,
    "--t-primary": palette.primary,
    "--t-action": palette.action,
    "--t-accent": palette.accent,
    "--t-font-display": fontStack(theme.headingFont, SERIF.includes(theme.headingFont)),
    "--t-font-sans": fontStack(theme.bodyFont, false),
    "--radius-card": card,
    "--radius-img": img,
  } as React.CSSProperties;
  return (
    <div style={style} className="overflow-hidden rounded-[var(--radius-card)] border border-ink-200 bg-ink-50 font-sans text-ink-800">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={googleFontsUrl(theme)} />
      <p className="px-5 pt-4 text-xs text-ink-500">{label}</p>
      <div className="grid grid-cols-2 gap-4 p-5">
        {["/images/jd-almond-oil-60ml.jpg", "/images/jd-amla-hair-oil-120ml.jpg"].map((src, i) => (
          <div key={src}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-img)] bg-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              {i === 0 ? <span className="absolute left-2 top-2 rounded-full bg-gold-500 px-2 py-0.5 text-[11px] text-on-accent">Save 18%</span> : null}
            </div>
            <p className="mt-2 font-display text-[15px]">{i ? "Amla Oil" : "Almond Oil"}</p>
            <p className="text-xs text-ink-500">60ml • <span className="text-gold-500">★</span> 4.8</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-ink-200 bg-ink-0 p-4">
        <span className="flex-1 rounded-full bg-brand-500 py-2.5 text-center text-sm text-ink-0">Add to cart</span>
        <span className="rounded-full bg-herb-50 px-3 py-2 text-xs text-herb-700">✓ 100% pure</span>
      </div>
    </div>
  );
}

/** Cities with their own delivery charge. Renaming a city keeps its charge. */
function CityFees({ s, setS }: { s: SiteSettings; setS: React.Dispatch<React.SetStateAction<SiteSettings>> }) {
  const [filter, setFilter] = useState("");
  const fees = s.store.cityFees ?? {};
  const update = (cities: string[], cityFees: Record<string, number>) => setS((x) => ({ ...x, catalog: { ...x.catalog, cities }, store: { ...x.store, cityFees } }));
  const rename = (i: number, name: string) => {
    const old = s.catalog.cities[i];
    const next = { ...fees };
    if (old in next) {
      next[name] = next[old];
      delete next[old];
    }
    update(s.catalog.cities.map((c, j) => (j === i ? name : c)), next);
  };
  const setFee = (city: string, v: string) => {
    const next = { ...fees };
    if (v.trim() === "") delete next[city];
    else next[city] = Math.max(0, Number(v) || 0);
    update(s.catalog.cities, next);
  };
  const remove = (i: number) => {
    const next = { ...fees };
    delete next[s.catalog.cities[i]];
    update(s.catalog.cities.filter((_, j) => j !== i), next);
  };
  const q = filter.trim().toLowerCase();
  return (
    <div className="space-y-3">
      <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a city…" aria-label="Find a city" className="input max-w-xs" />
      <div className="grid grid-cols-[1fr_140px_auto] items-center gap-x-3 gap-y-2 text-sm">
        <span className="text-xs font-medium text-ink-500">City</span>
        <span className="text-xs font-medium text-ink-500">Delivery (Rs.)</span>
        <span />
        {s.catalog.cities.map((c, i) =>
          q && !c.toLowerCase().includes(q) ? null : (
            <div key={i} className="contents">
              <input value={c} onChange={(e) => rename(i, e.target.value)} aria-label={`City ${i + 1} name`} className="input" />
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={c in fees ? fees[c] : ""}
                placeholder={String(s.store.deliveryFee)}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setFee(c, e.target.value)}
                aria-label={`Delivery charge for ${c || "this city"} (empty = standard)`}
                className="input"
              />
              <button type="button" onClick={() => remove(i)} aria-label={`Remove ${c}`} className="h-11 rounded-xl border border-ink-200 px-3 text-sm text-danger">Remove</button>
            </div>
          ),
        )}
      </div>
      <button type="button" onClick={() => { setFilter(""); update([...s.catalog.cities, ""], fees); }} className={btnClass("secondary", "md")}>
        <Icon name="plus" size={16} /> Add a city
      </button>
      <p className="text-xs text-ink-500">{Object.keys(fees).length} of {s.catalog.cities.length} cities have their own charge; the rest (and &ldquo;Other&rdquo;) pay the standard charge.</p>
    </div>
  );
}

export function SettingsForm({ initial, products = [], images = [] }: { initial: SiteSettings; products?: { slug: string; name: string; active: boolean; category?: string }[]; images?: string[] }) {
  const router = useRouter();
  const [s, setS] = useState<SiteSettings>(initial);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("look");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(s) !== JSON.stringify(initial);

  const set = <K extends keyof SiteSettings>(group: K, patch: Partial<SiteSettings[K]>) => setS((x) => ({ ...x, [group]: { ...x[group], ...patch } }));
  const setTheme = (patch: Partial<ThemeSettings>) => set("theme", { ...patch, preset: patch.preset ?? "custom" });
  const [palMode, setPalMode] = useState<"light" | "dark">("light");
  const pal: Palette = palMode === "light" ? s.theme : s.theme.dark;
  const setColor = (k: keyof Palette, v: string) => (palMode === "light" ? setTheme({ [k]: v } as Partial<ThemeSettings>) : setTheme({ dark: { ...s.theme.dark, [k]: v } }));

  const save = () =>
    start(async () => {
      setMsg(null);
      const r = await saveSettingsAction(JSON.stringify(s));
      if (r && "error" in r && r.error) setMsg({ ok: false, text: r.error });
      else {
        setMsg({ ok: true, text: "Saved — the store is updated" });
        router.refresh();
      }
    });

  return (
    <div className="pb-28">
      <div className="no-scrollbar mb-6 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-medium ${tab === t.id ? "text-ink-0" : "text-ink-600 hover:text-ink-800"}`}>
            {tab === t.id ? <motion.span layoutId="settings-tab" className="absolute inset-0 rounded-full bg-ink-800" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {tab === "look" ? (
            <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
              <div className="space-y-6">
                <Section title="Start from a theme" sub="Pick one, then fine-tune the colours and fonts below.">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {THEME_PRESETS.map((p) => {
                      const on = s.theme.preset === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => set("theme", { ...p.theme, dark: { ...p.theme.dark }, preset: p.id })}
                          className={`rounded-2xl border p-4 text-left transition-colors ${on ? "border-ink-800 ring-2 ring-ink-800" : "border-ink-200 hover:border-ink-400"}`}
                        >
                          <span className="flex items-center gap-1.5">
                            {[p.theme.bg, p.theme.ink, p.theme.action, p.theme.accent].map((c) => (
                              <span key={c} className="h-6 w-6 rounded-full border border-black/10" style={{ background: c }} />
                            ))}
                            <span className="mx-1 h-5 w-px bg-ink-200" />
                            {[p.theme.dark.bg, p.theme.dark.ink, p.theme.dark.action, p.theme.dark.accent].map((c) => (
                              <span key={"d" + c} className="h-6 w-6 rounded-full border border-white/10" style={{ background: c }} />
                            ))}
                          </span>
                          <span className="mt-3 flex items-center justify-between font-medium">
                            {p.name} {on ? <Icon name="check" size={16} /> : null}
                          </span>
                          <span className="block text-sm text-ink-500">{p.note}</span>
                          <span className="mt-1 block text-xs text-ink-400">{p.theme.headingFont} + {p.theme.bodyFont}</span>
                        </button>
                      );
                    })}
                  </div>
                </Section>
                <Section title="Colours" sub="Every theme has a light and a dark set of colours.">
                  <div className="mb-5">
                    <Segmented value={palMode} onChange={setPalMode} options={[{ v: "light", label: "Light mode colours" }, { v: "dark", label: "Dark mode colours" }]} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {COLOR_FIELDS.map((f) => (
                      <label key={f.k} className="flex items-center gap-3 rounded-xl border border-ink-200 p-3">
                        <input type="color" value={pal[f.k]} onChange={(e) => setColor(f.k, e.target.value.toUpperCase())} className="h-11 w-11 cursor-pointer rounded-lg border-0 bg-transparent p-0" aria-label={f.label} />
                        <span className="flex-1">
                          <span className="block text-sm font-medium">{f.label}</span>
                          <span className="block text-xs text-ink-500">{f.hint}</span>
                        </span>
                        <input value={pal[f.k]} onChange={(e) => setColor(f.k, e.target.value)} className="w-24 rounded-lg border border-ink-200 px-2 py-1.5 font-mono text-xs" aria-label={`${f.label} hex`} />
                      </label>
                    ))}
                  </div>
                </Section>
                <Section title="Fonts">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="label">Headings</span>
                      <select value={s.theme.headingFont} onChange={(e) => setTheme({ headingFont: e.target.value })} className="input">
                        {HEADING_FONTS.map((f) => <option key={f}>{f}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <span className="label">Body text</span>
                      <select value={s.theme.bodyFont} onChange={(e) => setTheme({ bodyFont: e.target.value })} className="input">
                        {BODY_FONTS.map((f) => <option key={f}>{f}</option>)}
                      </select>
                    </label>
                  </div>
                </Section>
                <Section title="Shape and motion">
                  <div className="space-y-6">
                    <div>
                      <p className="label">Corners</p>
                      <Segmented value={s.theme.radius} onChange={(v) => setTheme({ radius: v })} options={[{ v: "sharp", label: "Sharp" }, { v: "soft", label: "Soft" }, { v: "round", label: "Round" }]} />
                    </div>
                    <div>
                      <p className="label">Light or dark for new visitors</p>
                      <Segmented value={s.theme.defaultMode} onChange={(v) => set("theme", { defaultMode: v })} options={[{ v: "light", label: "Light" }, { v: "dark", label: "Dark" }, { v: "system", label: "Follow their phone" }]} />
                      <label className="mt-3 flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={s.theme.allowToggle} onChange={(e) => set("theme", { allowToggle: e.target.checked })} className="h-4 w-4" />
                        Let visitors switch between light and dark
                      </label>
                      <label className="mt-2 flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={s.theme.allowPalettes !== false} onChange={(e) => set("theme", { allowPalettes: e.target.checked })} className="h-4 w-4" />
                        Let visitors pick one of the 6 themes (the one chosen above is shown first)
                      </label>
                    </div>
                    <div>
                      <p className="label">Animations</p>
                      <Segmented value={s.theme.motion} onChange={(v) => set("theme", { motion: v })} options={[{ v: "full", label: "Full" }, { v: "subtle", label: "Subtle" }, { v: "off", label: "Off" }]} />
                      <p className="mt-2 text-xs text-ink-500">Full: moving backgrounds and smooth animations. Subtle: slower, calmer motion. Off: no animation. Pages always open instantly with a shimmer while loading.</p>
                    </div>
                  </div>
                </Section>
              </div>
              <div className="xl:sticky xl:top-8 xl:self-start">
                <p className="label">Live preview</p>
                <div className="space-y-4">
                  <Preview theme={s.theme} palette={s.theme} label="Light mode" />
                  <Preview theme={s.theme} palette={s.theme.dark} label="Dark mode" />
                </div>
              </div>
            </div>
          ) : null}

          {tab === "home" ? (
            <div className="space-y-6">
              <Section title="Announcement bar" sub="The thin line at the very top of every page. Leave empty to hide it.">
                <Text label="Text" value={s.content.announcement} onChange={(v) => set("content", { announcement: v })} hint="Write {free_over} or {fee} and the site fills in the amounts from Store settings, so they always match the cart." />
              </Section>
              <Section title="Package banner" sub="The big banner at the top of the Home and Products pages. Pick the package or kit to show — its photo, price and saving come from the product.">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-ink-700">Package shown</span>
                    <select value={s.content.packageSlug} onChange={(e) => set("content", { packageSlug: e.target.value })} className="h-11 w-full rounded-xl border border-ink-200 bg-ink-0 px-3 text-[15px]">
                      {products.map((p) => (
                        <option key={p.slug} value={p.slug}>{p.name}{p.active ? "" : " (hidden in store)"}</option>
                      ))}
                    </select>
                    <span className="mt-1.5 block text-[13px] text-ink-500">A hidden product is skipped and the first visible kit is shown instead.</span>
                  </label>
                  <Text label="Small line above the name" value={s.content.packageLabel} onChange={(v) => set("content", { packageLabel: v })} hint="e.g. The complete package" />
                </div>
              </Section>
              <Section title="Promises" sub="One quiet line under the banner. One per line, 3 or 4 works best.">
                <Text label="Promises" area value={s.content.promises} onChange={(v) => set("content", { promises: v })} />
              </Section>
              <Section title="Men's Vitality section" sub="The dark section on the home page that opens the Men's Vitality page.">
                <div className="grid gap-4">
                  <Text label="Title" value={s.content.mensTitle} onChange={(v) => set("content", { mensTitle: v })} />
                  <Text label="Text" area value={s.content.mensText} onChange={(v) => set("content", { mensText: v })} />
                </div>
              </Section>
              <Section title="Motherhood section" sub="The section on the home page that opens the Motherhood Care page.">
                <div className="grid gap-4">
                  <Text label="Title" value={s.content.motherTitle} onChange={(v) => set("content", { motherTitle: v })} />
                  <Text label="Text" area value={s.content.motherText} onChange={(v) => set("content", { motherText: v })} />
                </div>
              </Section>
            </div>
          ) : null}

          {tab === "whatsapp" ? (
            <div className="space-y-6">
              <Section title="Messages" sub="The text that is already typed when a customer taps a WhatsApp button. They can still change it before sending.">
                <div className="grid gap-4">
                  <Text label="General questions" area value={s.whatsapp.general} onChange={(v) => set("whatsapp", { general: v })} hint="Talk to us in the footer, contact page, mobile menu and questions page" />
                  <Text label="Hakeem advice" area value={s.whatsapp.hakeem} onChange={(v) => set("whatsapp", { hakeem: v })} hint="Book a hakeem button in the footer and on the consultation page" />
                  <Text label="Track order help" area value={s.whatsapp.orderHelp} onChange={(v) => set("whatsapp", { orderHelp: v })} hint="{order} becomes the order number, e.g. JD-AB12CD" />
                  <Text label="Product review" area value={s.whatsapp.review} onChange={(v) => set("whatsapp", { review: v })} hint="{product} becomes the product name" />
                </div>
              </Section>
              <Section title="Round WhatsApp button" sub="The green button in the corner of every page.">
                <Switch label="Show the round button" checked={s.whatsapp.showFloating} onChange={(v) => set("whatsapp", { showFloating: v })} />
                <div className="mt-4"><Text label="Message" area value={s.whatsapp.floating} onChange={(v) => set("whatsapp", { floating: v })} /></div>
              </Section>
              <Section title="Men's Vitality: confidential guidance" sub="The WhatsApp button under “Confidential guidance, no judgement”. When hidden, customers use the form beside it instead.">
                <Switch label="Show the WhatsApp button" checked={s.whatsapp.showMens} onChange={(v) => set("whatsapp", { showMens: v })} />
                <div className="mt-4"><Text label="Message" area value={s.whatsapp.mens} onChange={(v) => set("whatsapp", { mens: v })} /></div>
              </Section>
              <Section title="Motherhood: private guidance" sub="The WhatsApp button under “Talk to our hakeem, privately” on the Motherhood page. When hidden, customers use the form beside it instead.">
                <Switch label="Show the WhatsApp button" checked={s.whatsapp.showMotherhood} onChange={(v) => set("whatsapp", { showMotherhood: v })} />
                <div className="mt-4"><Text label="Message" area value={s.whatsapp.motherhood} onChange={(v) => set("whatsapp", { motherhood: v })} /></div>
              </Section>
              <Section title="Note above the consultation forms" sub="Shown above the private forms on the Men's Vitality and Motherhood pages. Requests arrive in Admin → Consultations.">
                <Text label="Note" area value={s.whatsapp.formNote} onChange={(v) => set("whatsapp", { formNote: v })} />
              </Section>
            </div>
          ) : null}

          {tab === "contact" ? (
            <div className="space-y-6">
              <Section title="Shop name" sub="Used in the logo, page titles, Google results and emails. Other languages: Translations → Settings texts.">
                <div className="grid gap-4 md:grid-cols-3">
                  <Text label="Full name" value={s.brand.name} onChange={(v) => set("brand", { name: v })} hint="Page titles, Google, emails" />
                  <Text label="Name in the logo" value={s.brand.short} onChange={(v) => set("brand", { short: v })} />
                  <Text label="Letters in the logo circle" value={s.brand.initials} onChange={(v) => set("brand", { initials: v.slice(0, 3) })} hint="Up to 3" />
                </div>
              </Section>
              <Section title="Contact details" sub="Shown in the footer, contact page, mobile menu and every WhatsApp button. Changes show on the website as soon as you save.">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Text label="Contact & WhatsApp number" value={s.contact.phoneDisplay} onChange={(v) => set("contact", { phoneDisplay: v, whatsapp: toWhatsApp(v) })} hint="Write it the way customers should see it, e.g. 0345-8942580. Every call and WhatsApp button on the website uses this number." />
                    {s.contact.phoneDisplay && !isPkMobile(s.contact.phoneDisplay) ? (
                      <p className="mt-1.5 text-xs font-medium text-danger">This doesn&apos;t look like a mobile number (03XX-XXXXXXX). WhatsApp buttons may not open.</p>
                    ) : s.contact.phoneDisplay ? (
                      <p className="mt-1.5 text-xs text-herb-600">WhatsApp buttons will open a chat with +{toWhatsApp(s.contact.phoneDisplay)}</p>
                    ) : null}
                  </div>
                  <Text label="Email" value={s.contact.email} onChange={(v) => set("contact", { email: v })} />
                  <Text label="Opening hours" value={s.contact.hours} onChange={(v) => set("contact", { hours: v })} />
                  <div className="md:col-span-2"><Text label="Address" value={s.contact.address} onChange={(v) => set("contact", { address: v })} /></div>
                </div>
              </Section>
              <Section title="Social links" sub="Leave empty to hide.">
                <div className="grid gap-4 md:grid-cols-2">
                  <Text label="Facebook" value={s.contact.facebook} onChange={(v) => set("contact", { facebook: v })} />
                  <Text label="Instagram" value={s.contact.instagram} onChange={(v) => set("contact", { instagram: v })} />
                  <Text label="YouTube" value={s.contact.youtube} onChange={(v) => set("contact", { youtube: v })} />
                  <Text label="TikTok" value={s.contact.tiktok} onChange={(v) => set("contact", { tiktok: v })} />
                </div>
              </Section>
            </div>
          ) : null}

          {tab === "store" ? (
            <div className="space-y-6">
              <Section title="Delivery">
                <div className="grid gap-4 md:grid-cols-2">
                  <Text type="number" label="Free delivery on orders above (Rs.)" value={s.store.freeDeliveryOver} onChange={(v) => set("store", { freeDeliveryOver: Number(v) })} />
                  <Text type="number" label="Standard delivery charge below that (Rs.)" value={s.store.deliveryFee} onChange={(v) => set("store", { deliveryFee: Number(v) })} />
                </div>
              </Section>
              <Section title="Cities and delivery charges" sub={`City names in English for checkout and consultation forms ("Other" is always added at the end). Leave a charge empty to use the standard charge above (${s.store.deliveryFee ? "Rs. " + s.store.deliveryFee.toLocaleString("en-PK") : "not set"}). Orders above Rs. ${s.store.freeDeliveryOver.toLocaleString("en-PK")} are free everywhere. Translate names in Translations → Cities.`}>
                <CityFees s={s} setS={setS} />
              </Section>
              <Section title="Payment methods" sub="Turn methods on or off, or add your own (SadaPay, NayaPay, another bank…). Customers see the account at checkout. Tick “Screenshot required” and customers can't place the order until they upload one. You check every payment on the order. Translate names and notes in Translations → Payment methods.">
                <div className="space-y-4">
                  {s.catalog.payments.map((m, i) => {
                    const own = !BUILT_IN_PAYMENTS.includes(m.id);
                    const bank = own || m.id === "bank";
                    const upd = (patch: Partial<typeof m>) => set("catalog", { payments: s.catalog.payments.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                    return (
                      <div key={m.id} className="space-y-3 rounded-xl border border-ink-100 p-4">
                        <div className="grid items-end gap-3 md:grid-cols-[auto_1fr_2fr]">
                          <label className="flex h-11 items-center gap-2 text-sm"><input type="checkbox" checked={m.enabled} onChange={(e) => upd({ enabled: e.target.checked })} className="h-4 w-4" /> On</label>
                          <Text label={own ? "Name" : `Name (${m.id})`} value={m.name} onChange={(v) => upd({ name: v })} />
                          <Text label="Note under it" value={m.note} onChange={(v) => upd({ note: v })} />
                        </div>
                        {m.id !== "cod" ? (
                          <>
                            <div className={`grid gap-3 ${bank ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
                              {bank ? <Text label="Bank name" value={m.bank ?? ""} onChange={(v) => upd({ bank: v })} hint={own ? "Only for a bank account. Leave empty for a mobile wallet." : "e.g. Meezan Bank"} /> : null}
                              <Text label="Account title" value={m.title ?? ""} onChange={(v) => upd({ title: v })} hint="Name on the account" />
                              <Text label={bank ? "Account number / IBAN" : "Account number (mobile)"} value={m.account ?? ""} onChange={(v) => upd({ account: v })} />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={m.proof !== false} onChange={(e) => upd({ proof: e.target.checked })} className="h-4 w-4" /> Screenshot required to place the order</label>
                              {own ? <button type="button" onClick={() => set("catalog", { payments: s.catalog.payments.filter((_, j) => j !== i) })} className="h-11 rounded-lg border border-ink-200 px-4 text-sm font-medium text-brand-600 hover:border-brand-500">Remove {m.name}</button> : null}
                            </div>
                          </>
                        ) : null}
                      </div>
                    );
                  })}
                  <button type="button" onClick={() => set("catalog", { payments: [...s.catalog.payments, { id: `p-${Math.random().toString(36).slice(2, 8)}`, name: "", note: "", enabled: true, title: "", account: "", bank: "", proof: true }] })} className="h-11 rounded-xl border border-dashed border-ink-300 px-5 text-sm font-semibold text-ink-700 hover:border-ink-500">+ Add a payment method</button>
                </div>
              </Section>
              <Section title="Loyalty points" sub={`Example with these rules: a Rs. 2,000 order earns ${Math.floor(2000 * s.loyalty.pointsPerRupee).toLocaleString()} points, worth Rs. ${Math.floor(2000 * s.loyalty.pointsPerRupee * s.loyalty.pointValue).toLocaleString()} off a later order.`}>
                <label className="mb-6 flex items-center gap-3">
                  <input type="checkbox" checked={s.loyalty.enabled} onChange={(e) => set("loyalty", { enabled: e.target.checked })} className="h-5 w-5 accent-[var(--t-action)]" />
                  <span>Loyalty points are on</span>
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <Text type="number" label="Points per Rs. 1 spent" value={s.loyalty.pointsPerRupee} onChange={(v) => set("loyalty", { pointsPerRupee: Number(v) })} />
                  <Text type="number" label="Value of 1 point (Rs.)" value={s.loyalty.pointValue} onChange={(v) => set("loyalty", { pointValue: Number(v) })} hint="0.1 means 1,000 points = Rs. 100" />
                  <Text type="number" label="Minimum points to redeem" value={s.loyalty.minRedeem} onChange={(v) => set("loyalty", { minRedeem: Number(v) })} />
                  <Text type="number" label="Max share of an order paid by points" value={s.loyalty.maxShare} onChange={(v) => set("loyalty", { maxShare: Number(v) })} hint="0.5 = up to 50% of the products total" />
                </div>
              </Section>
            </div>
          ) : null}
          {tab === "catalog" ? (
            <div className="space-y-6">
              <Section title="Categories" sub="Shop sections. Each product belongs to one. Names here are English; translate them in Translations → Categories. Hidden categories keep their products but don't show in the shop.">
                <div className="space-y-4">
                  {s.catalog.categories.map((c, i) => {
                    const upd = (patch: Partial<CategorySetting>) => set("catalog", { categories: s.catalog.categories.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                    const move = (d: number) => {
                      const list = [...s.catalog.categories];
                      const [it] = list.splice(i, 1);
                      list.splice(Math.max(0, Math.min(list.length, i + d)), 0, it);
                      set("catalog", { categories: list });
                    };
                    const used = products.filter((p) => p.category === c.slug).length;
                    return (
                      <fieldset key={i} className="grid gap-4 rounded-xl border border-ink-200 p-4 md:grid-cols-2">
                        <legend className="px-1 text-sm font-semibold">{c.name || "New category"}</legend>
                        <Text label="Name" value={c.name} onChange={(v) => upd({ name: v })} />
                        <Text label="Web address" value={c.slug} onChange={(v) => upd({ slug: v.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })} hint={`/shop/${c.slug || "…"} — changing it breaks old links`} />
                        <div className="md:col-span-2"><Text area label="Short text" value={c.blurb} onChange={(v) => upd({ blurb: v })} /></div>
                        <div className="md:col-span-2"><ImageField label="Picture" value={c.image} onChange={(v) => upd({ image: v })} images={images} /></div>
                        <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!c.hidden} onChange={(e) => upd({ hidden: !e.target.checked })} className="h-4 w-4" /> Show in shop</label>
                          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(c.dark)} onChange={(e) => upd({ dark: e.target.checked })} className="h-4 w-4" /> Dark product pages</label>
                          <span className="ms-auto flex gap-2">
                            <button type="button" onClick={() => move(-1)} disabled={i === 0} className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm disabled:opacity-40" aria-label={`Move ${c.name} up`}>↑</button>
                            <button type="button" onClick={() => move(1)} disabled={i === s.catalog.categories.length - 1} className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm disabled:opacity-40" aria-label={`Move ${c.name} down`}>↓</button>
                            <button type="button" disabled={used > 0} title={used ? `${used} products use it: move them first, or hide it` : ""} onClick={() => set("catalog", { categories: s.catalog.categories.filter((_, j) => j !== i) })} className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm text-danger disabled:opacity-40">Remove</button>
                          </span>
                        </div>
                      </fieldset>
                    );
                  })}
                  <button type="button" onClick={() => set("catalog", { categories: [...s.catalog.categories, { slug: "", name: "", blurb: "", image: "" }] })} className={btnClass("secondary", "md")}>
                    <Icon name="plus" size={16} /> Add a category
                  </button>
                </div>
              </Section>
              <Section title="Health concerns" sub="The 'Health concern' filter in the shop, and the boxes you tick on each product. The id is saved on products: don't change it once used.">
                <div className="space-y-3">
                  {s.catalog.tags.map((x, i) => (
                    <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
                      <Text label={i === 0 ? "Name" : ""} value={x.label} onChange={(v) => set("catalog", { tags: s.catalog.tags.map((y, j) => (j === i ? { ...y, label: v } : y)) })} />
                      <Text label={i === 0 ? "Id" : ""} value={x.tag} onChange={(v) => set("catalog", { tags: s.catalog.tags.map((y, j) => (j === i ? { ...y, tag: v.toLowerCase().replace(/[^a-z0-9-]+/g, "-") } : y)) })} />
                      <button type="button" onClick={() => set("catalog", { tags: s.catalog.tags.filter((_, j) => j !== i) })} className="h-11 rounded-xl border border-ink-200 px-3 text-sm text-danger" aria-label={`Remove ${x.label}`}>Remove</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => set("catalog", { tags: [...s.catalog.tags, { tag: "", label: "" }] })} className={btnClass("secondary", "md")}><Icon name="plus" size={16} /> Add a health concern</button>
                </div>
              </Section>
            </div>
          ) : null}

          {tab === "pages" ? (
            <div className="space-y-6">
              <Section title="Pictures" sub="Upload a new one or pick one already on the site. Wide pictures (about 1600 px) look best.">
                <div className="grid gap-5 md:grid-cols-2">
                  {(Object.keys(PAGE_IMAGES) as PageImage[]).map((k) => (
                    <ImageField key={k} label={PAGE_IMAGES[k]} value={s.pages.images[k]} onChange={(v) => set("pages", { images: { ...s.pages.images, [k]: v } })} images={images} />
                  ))}
                </div>
              </Section>
              <Section title="About page numbers" sub="Shown as counters, with a + after each.">
                <div className="grid gap-4 md:grid-cols-3">
                  <Text type="number" label="Customers served" value={s.pages.stats.customers} onChange={(v) => set("pages", { stats: { ...s.pages.stats, customers: Number(v) } })} />
                  <Text type="number" label="Pure products" value={s.pages.stats.products} onChange={(v) => set("pages", { stats: { ...s.pages.stats, products: Number(v) } })} />
                  <Text type="number" label="Cities delivered to" value={s.pages.stats.cities} onChange={(v) => set("pages", { stats: { ...s.pages.stats, cities: Number(v) } })} />
                </div>
              </Section>
              <Section title="Hakeem" sub="Photo on the Consult page. The name, title, experience and languages are texts: change them in Translations (our_hakeem, unani_practitioner, years_of_experience, languages_spoken).">
                <ImageField label="Photo (optional)" value={s.pages.hakeemPhoto} onChange={(v) => set("pages", { hakeemPhoto: v })} images={images} hint="Leave empty to show the first letter of the name instead." />
              </Section>
              <Section title="Men's Vitality page" sub="The product shown large on the page.">
                {MENS_THEMES_ON ? (
                <label className="mb-4 block">
                  <span className="label">Colours</span>
                  <select value={s.theme.mens} onChange={(e) => set("theme", { mens: e.target.value })} className="input">
                    {MENS_THEMES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <span className="mt-1 block text-sm text-ink-500">Used on the Men&apos;s Vitality page, its products and its part of the home page. Visitors can pick another one on the page.</span>
                </label>
                ) : null}
                <label className="block">
                  <span className="label">Featured product</span>
                  <select value={s.pages.mensSpotlight} onChange={(e) => set("pages", { mensSpotlight: e.target.value })} className="input">
                    {products.filter((p) => p.active).map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
                  </select>
                </label>
              </Section>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      {/* Save bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-200 bg-ink-0/95 backdrop-blur lg:left-[240px]">
        <div className="flex flex-wrap items-center gap-3 px-4 py-4 md:px-8">
          <AnimatePresence mode="wait">
            {msg ? (
              <motion.p key={msg.text} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`text-sm ${msg.ok ? "text-herb-700" : "text-danger"}`}>
                {msg.text}
              </motion.p>
            ) : dirty ? (
              <motion.p key="dirty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-ink-500">You have unsaved changes</motion.p>
            ) : null}
          </AnimatePresence>
          <div className="ml-auto flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setS(initial)} disabled={!dirty || pending} className={btnClass("ghost", "md")}>Discard</button>
            {tab === "look" ? <button type="button" onClick={() => setS({ ...s, theme: DEFAULT_SETTINGS.theme })} className={btnClass("secondary", "md")}>Reset look to default</button> : null}
            <button type="button" onClick={save} disabled={pending || !dirty} className={btnClass("primary", "md")}>{pending ? "Saving…" : "Save changes"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
