/** Site-wide settings editable from Admin → Appearance & Settings. Shared by server and browser. */

export type Palette = { bg: string; surface: string; ink: string; primary: string; action: string; accent: string };

export type ThemeSettings = {
  preset: string;
  dark: Palette; // colours used in dark mode
  defaultMode: "light" | "dark" | "system"; // what visitors see first
  allowToggle: boolean; // show the sun/moon switch in the header
  allowPalettes?: boolean; // let visitors pick one of the theme presets (saved on their device)
  bg: string; // page background
  surface: string; // cards, header
  ink: string; // main text + dark sections
  primary: string; // trust / positive colour (checks, "pure" tags)
  action: string; // buttons and prices
  accent: string; // highlights, ratings, points
  headingFont: string;
  bodyFont: string;
  radius: "sharp" | "soft" | "round";
  motion: "full" | "subtle" | "off";
  mens: string; // colours of the men's section (id in MENS_THEMES)
};

export type SiteSettings = {
  theme: ThemeSettings;
  content: {
    announcement: string;
    heroTitle: string;
    heroSubtitle: string;
    heroImage: string;
    heroPrimaryLabel: string;
    heroPrimaryHref: string;
    heroSecondaryLabel: string;
    heroSecondaryHref: string;
    promises: string; // one per line
    storyTitle: string;
    storyText: string;
    storyImage: string;
    packageSlug: string; // product shown in the big banner on Home and Products
    packageLabel: string;
    mensTitle: string;
    mensText: string;
    motherTitle: string;
    motherText: string;
  };
  contact: {
    whatsapp: string; // international, digits only e.g. 923458942580
    phoneDisplay: string;
    email: string;
    address: string;
    hours: string;
    facebook: string;
    instagram: string;
    youtube: string;
    tiktok: string;
  };
  whatsapp: {
    general: string; // contact page, footer number, mobile menu, FAQ
    hakeem: string; // "Book a hakeem" / consult buttons
    floating: string; // round button in the corner
    showFloating: boolean;
    mens: string; // Men's Vitality: confidential guidance
    showMens: boolean;
    motherhood: string; // Motherhood: private guidance
    showMotherhood: boolean;
    stage: string; // Motherhood stage box — {stage} is replaced
    orderHelp: string; // Track order help — {order} is replaced
    review: string; // Product review — {product} is replaced
    formNote: string; // shown above the private consultation forms
  };
  store: {
    freeDeliveryOver: number;
    deliveryFee: number; // standard charge: cities without their own charge, and "Other"
    cityFees: Record<string, number>; // delivery charge per city (English city name → Rs.)
  };
  loyalty: { enabled: boolean; pointsPerRupee: number; pointValue: number; minRedeem: number; maxShare: number };
  seo: {
    siteUrl: string; // e.g. https://jadeeddawaa.com — used for links Google and WhatsApp previews see
    shareImage: string; // picture shown when a page is shared
    indexing: boolean; // off = ask search engines not to list the site (for a test copy)
  };
  /** The shop's name. Other languages: Translations → Settings texts (brand_name, brand_short). */
  brand: { name: string; short: string; initials: string };
  /** Lists the shop is built from. Names are English; other languages come from Admin → Translations. */
  catalog: {
    categories: CategorySetting[];
    tags: { tag: string; label: string }[]; // health concerns used to filter products
    cities: string[]; // checkout and consultation city lists ("Other" is added at the end)
    payments: PaymentSetting[];
  };
  /** Pictures and numbers on the pages. */
  pages: {
    images: Record<PageImage, string>;
    stats: { customers: number; products: number; cities: number }; // About page counters ("+" is added)
    hakeemPhoto: string; // empty = a letter in a circle
    mensSpotlight: string; // product slug featured on the Men's Vitality page
  };
  analytics: {
    enabled: boolean; // our own visit counter (no personal data)
    ga4: string; // Google Analytics 4 id, e.g. G-XXXXXXX (optional)
    metaPixel: string; // Facebook/Instagram pixel id (optional)
    tiktokPixel: string; // TikTok pixel id (optional)
  };
};

/** "0345-8942580" → "923458942580" (the format WhatsApp links need). */
export function toWhatsApp(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("0092")) return d.slice(2);
  if (d.startsWith("0")) return "92" + d.slice(1);
  if (d.length === 10 && d.startsWith("3")) return "92" + d;
  return d;
}

/** True for a Pakistani mobile number written any common way. */
export function isPkMobile(phone: string) {
  return /^923\d{9}$/.test(toWhatsApp(phone));
}

export type CategorySetting = { slug: string; name: string; blurb: string; image: string; dark?: boolean; hidden?: boolean };
/** Payment methods that always exist (they can be switched off). Others are added and removed in Admin → Settings. */
export const BUILT_IN_PAYMENTS = ["cod", "jazzcash", "easypaisa", "bank"];
/** For everything but cash: where customers send money, shown at checkout. `proof: false` = don't ask for a payment screenshot. */
export type PaymentSetting = { id: string; name: string; note: string; enabled: boolean; popular?: boolean; title?: string; account?: string; bank?: string; proof?: boolean };
export const asksProof = (m?: PaymentSetting) => Boolean(m && m.id !== "cod" && m.proof !== false);
export const PAGE_IMAGES = {
  homeMens: "Home: Men's Vitality section",
  homeMotherhood: "Home: Motherhood section",
  mensHero: "Men's Vitality page: top picture",
  motherhoodHero: "Motherhood page: top picture",
  about: "About page: story picture",
  consult: "Consult page: top picture",
  orderConfirmed: "Order confirmed page",
  notFound: "Page not found",
} as const;
export type PageImage = keyof typeof PAGE_IMAGES;

export const HEADING_FONTS = ["Bodoni Moda", "Bricolage Grotesque", "Fraunces", "Playfair Display", "Cormorant Garamond", "DM Serif Display", "Outfit", "Syne", "Lora"];
export const BODY_FONTS = ["Jost", "Figtree", "DM Sans", "Manrope", "Plus Jakarta Sans", "Nunito Sans", "Work Sans", "Lato"];

/** The theme with see-through surfaces: <html data-glass> turns on the .glass rules at the end of globals.css. */
export const GLASS_THEME = "liquid-glass";

export const THEME_PRESETS: { id: string; name: string; note: string; theme: Omit<ThemeSettings, "preset" | "motion" | "defaultMode" | "allowToggle" | "mens"> }[] = [
  {
    id: "shahi-dawakhana",
    name: "Shahi Dawakhana",
    note: "Deep oxblood, aged brass and bone paper — the old royal apothecary",
    theme: { bg: "#F1ECE3", surface: "#FAF7F1", ink: "#1D1416", primary: "#5B6E4E", action: "#4E1420", accent: "#B48A4E", headingFont: "Bodoni Moda", bodyFont: "Jost", radius: "sharp", dark: { bg: "#120D0E", surface: "#1B1415", ink: "#EEE6DC", primary: "#9CB08C", action: "#E7C9A0", accent: "#CFA466" } },
  },
  {
    id: "bottle-glass",
    name: "Emerald Glass",
    note: "Deep bottle green with warm oil-amber light",
    theme: { bg: "#EEEFE8", surface: "#F9FAF5", ink: "#14201A", primary: "#3E7B54", action: "#143326", accent: "#BE8A3A", headingFont: "Fraunces", bodyFont: "Manrope", radius: "soft", dark: { bg: "#0E1511", surface: "#152019", ink: "#E6EBE4", primary: "#86C29A", action: "#CFE5D4", accent: "#E2AE58" } },
  },
  {
    id: "classic-apothecary",
    name: "Classic Apothecary",
    note: "The original cream, JD red and gold",
    theme: { bg: "#FBF7EF", surface: "#FFFFFF", ink: "#1F2A1F", primary: "#3F6E3F", action: "#8E1B24", accent: "#BF9B4E", headingFont: "DM Serif Display", bodyFont: "DM Sans", radius: "soft", dark: { bg: "#14110E", surface: "#1E1A15", ink: "#F2EBDD", primary: "#7CC07F", action: "#EF5A60", accent: "#D9B860" } },
  },
  {
    id: "midnight-oud",
    name: "Midnight Oud",
    note: "Plum and smoked brass, quiet luxury",
    theme: { bg: "#F2EFEA", surface: "#FBFAF7", ink: "#1C1720", primary: "#5D7A5B", action: "#3B1F3A", accent: "#B8935A", headingFont: "Playfair Display", bodyFont: "Manrope", radius: "soft", dark: { bg: "#120F14", surface: "#1C171F", ink: "#ECE6EE", primary: "#93B391", action: "#DCC08F", accent: "#C9A26B" } },
  },
  {
    id: "rose-water",
    name: "Rose Water",
    note: "Soft rose clay with sage — gentle and fresh",
    theme: { bg: "#F6EFEC", surface: "#FFFBF9", ink: "#2A1F1E", primary: "#6E8B6A", action: "#8E3B46", accent: "#C9966B", headingFont: "Cormorant Garamond", bodyFont: "Nunito Sans", radius: "round", dark: { bg: "#171112", surface: "#22191A", ink: "#F3E8E6", primary: "#9DB89A", action: "#EBB0B8", accent: "#D9A97C" } },
  },
  {
    id: "saffron-clay",
    name: "Saffron Clay",
    note: "Terracotta earth and saffron — warm and bold",
    theme: { bg: "#F3EEE6", surface: "#FCFAF6", ink: "#231A14", primary: "#5F7B4A", action: "#7A3517", accent: "#D19A3C", headingFont: "Lora", bodyFont: "Work Sans", radius: "soft", dark: { bg: "#16110C", surface: "#211A13", ink: "#F1E7DB", primary: "#97B585", action: "#EB9462", accent: "#F0B544" } },
  },
  {
    id: GLASS_THEME,
    name: "Liquid Glass",
    note: "Clear glass bars, cards and buttons over soft moving-water light, like the newest iPhones",
    theme: { bg: "#E4EEF0", surface: "#FBFEFF", ink: "#0E1C22", primary: "#2C7355", action: "#0B5560", accent: "#DB9430", headingFont: "Outfit", bodyFont: "Figtree", radius: "round", dark: { bg: "#071217", surface: "#142730", ink: "#EAF5F7", primary: "#86D6AC", action: "#97E4E8", accent: "#FFC778" } },
  },
];

/** Hidden for now at the owner's request (1 Jan 2027): the men's section stays black and gold. Set to true to bring the themes, the colour dots and the admin choice back. */
export const MENS_THEMES_ON: boolean = false;

/**
 * Colours of the men's section only: 60% near-black (main), 30% a deep second colour, 10% one bright accent.
 * "classic" keeps the shop's own black and gold.
 */
export const MENS_THEMES = [
  { id: "classic", name: "Black & gold", main: "#17100F", second: "#4E1420", accent: "#B48A4E" },
  { id: "ocean", name: "Ocean green", main: "#091415", second: "#238687", accent: "#3DF2F0", ink: "#111F21", button: "#1A6869" },
  { id: "forest", name: "Forest green", main: "#0C1810", second: "#1F5A3B", accent: "#45F592", ink: "#14251A", button: "#1F5A3B" },
  { id: "royal", name: "Royal purple", main: "#0E0B13", second: "#2D1058", accent: "#F73194", ink: "#17121F", button: "#4A1C8C" },
] as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  theme: { preset: "shahi-dawakhana", ...THEME_PRESETS[0].theme, motion: "full", defaultMode: "light", allowToggle: true, allowPalettes: true, mens: "ocean" },
  content: {
    announcement: "Free delivery on orders above {free_over} — Cash on Delivery all over Pakistan",
    heroTitle: "Pure oils and old remedies, made for today",
    heroSubtitle: "Cold-pressed oils and Unani formulas from JD — bottled by hand, checked by our hakeem, delivered to your door.",
    heroImage: "/images/jd-boxes-oils.webp",
    heroPrimaryLabel: "Shop the oils",
    heroPrimaryHref: "/shop/herbal-oils",
    heroSecondaryLabel: "Ask our hakeem",
    heroSecondaryHref: "/consult",
    promises: "100% pure, nothing added\nCash on Delivery\n2–5 day delivery across Pakistan",
    storyTitle: "From the dawakhana shelf to your doorstep",
    storyText: "For generations families trusted the local dawakhana for pure oils. We keep that promise: single-ingredient oils with nothing mixed in, formulas made the traditional way, and a hakeem a message away when you're unsure.",
    storyImage: "/images/jd-about-herbs-apothecary.jpg",
    packageSlug: "pure-oils-collection",
    packageLabel: "The complete package",
    mensTitle: "Strength, the way the hakeems made it",
    mensText: "Syrups and majoon from old Unani recipes, for stamina and energy. Packed in plain boxes, with a private word from our hakeem whenever you need one.",
    motherTitle: "Care for the months that matter most",
    motherText: "Gentle herbal support while you try to conceive and through pregnancy, always with our hakeem and your doctor beside you.",
  },
  contact: {
    whatsapp: "923458942580",
    phoneDisplay: "0345-8942580",
    email: "",
    address: "Pakistan — nationwide delivery",
    hours: "Mon–Sat, 10am – 8pm",
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
  },
  store: { freeDeliveryOver: 2000, deliveryFee: 200, cityFees: {} },
  loyalty: { enabled: true, pointsPerRupee: 1, pointValue: 0.1, minRedeem: 500, maxShare: 0.5 },
  seo: { siteUrl: "", shareImage: "/images/jd-boxes-share.jpg", indexing: true },
  analytics: { enabled: true, ga4: "", metaPixel: "", tiktokPixel: "" },
  brand: { name: "Jadeed Dawaa", short: "Jadeed Dawaa", initials: "JD" },
  catalog: {
    categories: [
      { slug: "herbal-oils", name: "Herbal Oils", blurb: "Pure, cold-pressed oils for hair, skin and everyday wellness — bottled the traditional way.", image: "/images/jd-box-pure-oils-collection.webp" },
      { slug: "hair-care", name: "Hair Care", blurb: "Time-tested herbal oils and blends for stronger, shinier hair.", image: "/images/jd-box-kesudraz-hair-oil.webp" },
      { slug: "syrups", name: "Herbal Syrups", blurb: "Traditional Unani syrups prepared from carefully chosen herbs.", image: "/images/jd-box-levotus-syrup.webp" },
      { slug: "mens-vitality", name: "Men's Vitality", blurb: "Discreet, time-tested herbal formulas for strength and stamina.", image: "/images/jd-box-king-power-majoon.webp", dark: true },
      { slug: "motherhood", name: "Motherhood Care", blurb: "Gentle herbal support while trying to conceive and through pregnancy — with a hakeem to guide you.", image: "/images/jd-rose-oil.jpg" },
      { slug: "bundles", name: "Bundles & Kits", blurb: "Curated sets of our best sellers at a better price.", image: "/images/jd-box-pure-oils-collection.webp" },
    ],
    tags: [
      { tag: "hair", label: "Hair" },
      { tag: "skin", label: "Skin" },
      { tag: "joints", label: "Joints & Muscles" },
      { tag: "digestion", label: "Digestion" },
      { tag: "sleep", label: "Sleep & Calm" },
      { tag: "energy", label: "Energy & Stamina" },
      { tag: "fertility", label: "Trying to conceive" },
      { tag: "pregnancy", label: "During pregnancy" },
    ],
    cities: [
      "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Hyderabad", "Peshawar",
      "Quetta", "Sialkot", "Gujranwala", "Sukkur", "Larkana", "Bahawalpur", "Sargodha", "Abbottabad",
      "Mardan", "Mirpur Khas", "Nawabshah", "Rahim Yar Khan", "Sahiwal", "Jhang", "Okara",
    ],
    payments: [
      { id: "cod", name: "Cash on Delivery", note: "Pay when your parcel arrives", enabled: true, popular: true },
      { id: "jazzcash", name: "JazzCash", note: "Send to our JazzCash account", enabled: true, title: "", account: "03458942580" },
      { id: "easypaisa", name: "Easypaisa", note: "Send to our Easypaisa account", enabled: true, title: "", account: "03458942580" },
      { id: "bank", name: "Bank Transfer", note: "Transfer to our bank account", enabled: true, title: "", account: "995601012308868", bank: "" },
    ],
  },
  pages: {
    images: {
      homeMens: "/images/jd-box-vitality-kit.webp",
      homeMotherhood: "/images/jd-motherhood-habb-e-hamal.webp",
      mensHero: "/images/jd-box-king-power-syrup.webp",
      motherhoodHero: "/images/jd-box-habb-e-hamal.webp",
      about: "/images/jd-boxes-oils.webp",
      consult: "/images/jd-about-herbs-apothecary.jpg",
      orderConfirmed: "/images/jd-box-courier.webp",
      notFound: "/images/jd-404-illustration.webp",
    },
    stats: { customers: 25000, products: 20, cities: 120 },
    hakeemPhoto: "",
    mensSpotlight: "king-power-syrup",
  },
  whatsapp: {
    general: "Assalam o Alaikum, I have a question.",
    hakeem: "Assalam o Alaikum, I'd like advice from the hakeem.",
    floating: "Assalam o Alaikum, I'd like some help choosing a product.",
    showFloating: true,
    mens: "Assalam o Alaikum, I'd like a private consultation about men's health.",
    showMens: true,
    motherhood: "Assalam o Alaikum, I'd like private guidance about motherhood care.",
    showMotherhood: true,
    stage: "Assalam o Alaikum, I'd like help with {stage}.",
    orderHelp: "Assalam o Alaikum, I need help with order {order}.",
    review: "Review for {product}: ",
    formNote: "Our hakeem or a representative will contact you. Write your problem in this form and send it — we reply in the order requests arrive.",
  },
};

/** Deep-merge saved settings over the defaults so new fields always have a value. */
export function mergeSettings(saved: Partial<SiteSettings> | null | undefined): SiteSettings {
  const s = saved ?? {};
  return {
    theme: {
      ...DEFAULT_SETTINGS.theme,
      ...(s.theme ?? {}),
      dark: { ...(THEME_PRESETS.find((p) => p.id === s.theme?.preset)?.theme.dark ?? DEFAULT_SETTINGS.theme.dark), ...(s.theme?.dark ?? {}) },
    },
    content: { ...DEFAULT_SETTINGS.content, ...(s.content ?? {}) },
    contact: { ...DEFAULT_SETTINGS.contact, ...(s.contact ?? {}) },
    store: { ...DEFAULT_SETTINGS.store, ...(s.store ?? {}) },
    loyalty: { ...DEFAULT_SETTINGS.loyalty, ...(s.loyalty ?? {}) },
    whatsapp: { ...DEFAULT_SETTINGS.whatsapp, ...(s.whatsapp ?? {}) },
    seo: { ...DEFAULT_SETTINGS.seo, ...(s.seo ?? {}) },
    analytics: { ...DEFAULT_SETTINGS.analytics, ...(s.analytics ?? {}) },
    brand: { ...DEFAULT_SETTINGS.brand, ...(s.brand ?? {}) },
    catalog: {
      ...DEFAULT_SETTINGS.catalog,
      ...(s.catalog ?? {}),
      // every method keeps the fields added later (account number, title…)
      payments: (s.catalog?.payments ?? DEFAULT_SETTINGS.catalog.payments).map((m) => ({ ...(DEFAULT_SETTINGS.catalog.payments.find((d) => d.id === m.id) ?? {}), ...m })),
    },
    pages: {
      ...DEFAULT_SETTINGS.pages,
      ...(s.pages ?? {}),
      images: { ...DEFAULT_SETTINGS.pages.images, ...(s.pages?.images ?? {}) },
      stats: { ...DEFAULT_SETTINGS.pages.stats, ...(s.pages?.stats ?? {}) },
    },
  };
}

/* ---- runtime holder: set by the server on load and by SettingsProvider in the browser ---- */
declare global {
  // eslint-disable-next-line no-var
  var __jdSettings: SiteSettings | undefined;
}
export function S(): SiteSettings {
  return globalThis.__jdSettings ?? DEFAULT_SETTINGS;
}
export function setRuntimeSettings(s: SiteSettings) {
  globalThis.__jdSettings = s;
}

/* ---- theme → CSS variables ---- */
const RADII = { sharp: ["6px", "10px", "8px", "3px"], soft: ["16px", "24px", "14px", "14px"], round: ["28px", "40px", "20px", "999px"] } as const;

export function fontStack(name: string, serifFallback: boolean) {
  return `"${name}", ${serifFallback ? "ui-serif, Georgia, serif" : "ui-sans-serif, system-ui, sans-serif"}`;
}
const SERIFS = new Set(["Bodoni Moda", "Fraunces", "Playfair Display", "Cormorant Garamond", "DM Serif Display", "Lora"]);

function vars(p: Palette) {
  return `--t-bg:${p.bg};--t-surface:${p.surface};--t-ink:${p.ink};--t-primary:${p.primary};--t-action:${p.action};--t-accent:${p.accent};`;
}
const lightPalette = (t: ThemeSettings): Palette => ({ bg: t.bg, surface: t.surface, ink: t.ink, primary: t.primary, action: t.action, accent: t.accent });

export function themeCss(t: ThemeSettings) {
  const [card, banner, img, btn] = RADII[t.radius] ?? RADII.round;
  const base = `--t-font-display:${fontStack(t.headingFont, SERIFS.has(t.headingFont))};--t-font-sans:${fontStack(t.bodyFont, false)};--radius-card:${card};--radius-banner:${banner};--radius-img:${img};--radius-btn:${btn};--heading-weight:${SERIFS.has(t.headingFont) ? 500 : 600};`;
  const light = vars(lightPalette(t));
  const dark = vars(t.dark);
  let css = `:root{${base}${light}color-scheme:light;}`;
  css += `html[data-theme="dark"]{${dark}color-scheme:dark;}`;
  if (t.defaultMode === "system") css += `@media (prefers-color-scheme: dark){html:not([data-theme="light"]){${dark}color-scheme:dark;}}`;
  // regions that are always dark-on-light-text (hero, footer, men's section) keep their light-mode colours
  css += `.tone-fixed{${light}color-scheme:dark;}`;
  // visitor-chosen themes: <html data-palette="id">
  if (t.allowPalettes !== false) {
    for (const p of THEME_PRESETS) {
      const pt = p.theme;
      const [c2, b2, i2, btn2] = RADII[pt.radius] ?? RADII.round;
      const pBase = `--t-font-display:${fontStack(pt.headingFont, SERIFS.has(pt.headingFont))};--t-font-sans:${fontStack(pt.bodyFont, false)};--radius-card:${c2};--radius-banner:${b2};--radius-img:${i2};--radius-btn:${btn2};--heading-weight:${SERIFS.has(pt.headingFont) ? 500 : 600};`;
      const pl = vars({ bg: pt.bg, surface: pt.surface, ink: pt.ink, primary: pt.primary, action: pt.action, accent: pt.accent });
      css += `html[data-palette="${p.id}"]{${pBase}${pl}}`;
      css += `html[data-palette="${p.id}"][data-theme="dark"]{${vars(pt.dark)}}`;
      if (t.defaultMode === "system") css += `@media (prefers-color-scheme: dark){html[data-palette="${p.id}"]:not([data-theme="light"]){${vars(pt.dark)}}}`;
      css += `html[data-palette="${p.id}"] .tone-fixed{${pl}}`;
    }
  }
  // the men's section: the shop's choice, or the visitor's own (<html data-mens="id">)
  for (const m of MENS_THEMES) {
    if (!MENS_THEMES_ON || !("ink" in m)) continue;
    const v = `--t-bg:#EDF2F1;--t-surface:#FAFCFB;--t-ink:${m.ink};--t-primary:${m.button};--t-action:${m.button};--t-accent:${m.accent};--mens-second:${m.second};--mens-shot:url(/images/jd-mens-${m.id}.webp);`;
    const at = (x: string) => `html[data-mens="${m.id}"] ${x}${t.mens === m.id ? `,html:not([data-mens]) ${x}` : ""}`;
    css += `${at(".tone-fixed.mens-theme")}{${v}}`;
    css += `${at(".mens-theme .text-gold-300")}{color:color-mix(in oklab,var(--t-accent) 14%,white)}`;
    css += `${at(".mens-theme .bg-ink-800")}{background-color:color-mix(in oklab,var(--mens-second) 26%,var(--t-ink))}`;
    css += `${at(".mens-theme .mens-glow")}{background:radial-gradient(70% 90% at 82% 30%,color-mix(in oklab,var(--mens-second) 78%,transparent),transparent 72%),radial-gradient(45% 60% at 0% 100%,color-mix(in oklab,var(--mens-second) 38%,transparent),transparent 75%)}`;
    css += `${at(".mens-theme .mens-shot")}{background-image:var(--mens-shot)}`;
    css += `${at(".mens-theme .mens-shot > img")}{opacity:0}`;
  }
  return css;
}

/** Google Fonts address for each preset, so a visitor's chosen theme loads only its own fonts. */
export function paletteFonts(): Record<string, string> {
  return Object.fromEntries(THEME_PRESETS.map((p) => [p.id, googleFontsUrl({ ...DEFAULT_SETTINGS.theme, ...p.theme })]));
}

/** Runs before the page paints so there's no flash of the wrong mode. */
export function modeScript(t: ThemeSettings) {
  const fonts = t.allowPalettes !== false ? paletteFonts() : {};
  return `(function(){try{var h=document.documentElement,d=${JSON.stringify(t.defaultMode)},a=${t.allowToggle ? "true" : "false"},m=a?localStorage.getItem("jd-mode"):null;if(m!=="light"&&m!=="dark")m=d;if(m==="system")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";h.setAttribute("data-theme",m);var F=${JSON.stringify(fonts)},p=localStorage.getItem("jd-palette");if(p&&F[p]&&p!==${JSON.stringify(t.preset)}){h.setAttribute("data-palette",p);var l=document.createElement("link");l.rel="stylesheet";l.href=F[p];l.id="jd-palette-font";document.head.appendChild(l);}if((h.getAttribute("data-palette")||${JSON.stringify(t.preset)})===${JSON.stringify(GLASS_THEME)}&&!/^\\/admin/.test(location.pathname))h.setAttribute("data-glass","");var M=localStorage.getItem("jd-mens");if(M&&${JSON.stringify(MENS_THEMES.map((m) => m.id))}.indexOf(M)>=0)h.setAttribute("data-mens",M);}catch(e){}})();`;
}

export function googleFontsUrl(t: ThemeSettings) {
  const fam = (n: string, spec: string) => `family=${n.replace(/ /g, "+")}:${spec}`;
  const heading = SERIFS.has(t.headingFont) ? fam(t.headingFont, "ital,wght@0,400;0,500;0,600;0,700;1,400") : fam(t.headingFont, "wght@400;500;600;700");
  const body = fam(t.bodyFont, "ital,wght@0,400;0,500;0,600;0,700;1,400");
  return `https://fonts.googleapis.com/css2?${heading}&${body}&display=swap`;
}

/** The site's public address with no trailing slash: Admin → Search engines (an old NEXT_PUBLIC_SITE_URL is copied there once, see db.ts). */
export function siteUrl(s: SiteSettings = S()) {
  const u = (s.seo.siteUrl || "http://localhost:3000").trim();
  return u.replace(/\/+$/, "");
}
