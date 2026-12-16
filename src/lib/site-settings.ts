/** Site-wide settings editable from Admin → Appearance & Settings. Shared by server and browser. */

export type ThemeSettings = {
  preset: string;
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
  store: { freeDeliveryOver: number; deliveryFee: number };
  loyalty: { enabled: boolean; pointsPerRupee: number; pointValue: number; minRedeem: number; maxShare: number };
};

export const HEADING_FONTS = ["Bricolage Grotesque", "Fraunces", "Playfair Display", "Cormorant Garamond", "DM Serif Display", "Outfit", "Syne", "Lora"];
export const BODY_FONTS = ["Figtree", "DM Sans", "Manrope", "Plus Jakarta Sans", "Nunito Sans", "Work Sans", "Lato"];

export const THEME_PRESETS: { id: string; name: string; note: string; theme: Omit<ThemeSettings, "preset" | "motion"> }[] = [
  {
    id: "bottle-glass",
    name: "Bottle Glass",
    note: "Deep bottle green with warm oil-amber light",
    theme: { bg: "#EEF0E9", surface: "#F9FAF6", ink: "#15201A", primary: "#3E7B54", action: "#17352A", accent: "#C98A2E", headingFont: "Bricolage Grotesque", bodyFont: "Figtree", radius: "round" },
  },
  {
    id: "classic-apothecary",
    name: "Classic Apothecary",
    note: "The original cream, JD red and gold",
    theme: { bg: "#FBF7EF", surface: "#FFFFFF", ink: "#1F2A1F", primary: "#2F7D32", action: "#C8202B", accent: "#C9A24A", headingFont: "Fraunces", bodyFont: "DM Sans", radius: "soft" },
  },
  {
    id: "midnight-oud",
    name: "Midnight Oud",
    note: "Plum and smoked brass, quiet luxury",
    theme: { bg: "#F2EFEA", surface: "#FBFAF7", ink: "#1C1720", primary: "#5D7A5B", action: "#3B1F3A", accent: "#B8935A", headingFont: "Playfair Display", bodyFont: "Manrope", radius: "soft" },
  },
  {
    id: "rose-water",
    name: "Rose Water",
    note: "Soft rose clay with sage — gentle and fresh",
    theme: { bg: "#F6EFEC", surface: "#FFFBF9", ink: "#2A1F1E", primary: "#6E8B6A", action: "#8E3B46", accent: "#C9966B", headingFont: "Cormorant Garamond", bodyFont: "Nunito Sans", radius: "round" },
  },
  {
    id: "saffron-clay",
    name: "Saffron Clay",
    note: "Terracotta earth and saffron — warm and bold",
    theme: { bg: "#F3EEE6", surface: "#FCFAF6", ink: "#231A14", primary: "#5F7B4A", action: "#9A4A21", accent: "#E0A030", headingFont: "Syne", bodyFont: "Work Sans", radius: "sharp" },
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  theme: { preset: "bottle-glass", ...THEME_PRESETS[0].theme, motion: "full" },
  content: {
    announcement: "Free delivery on orders above Rs. 2,000 — Cash on Delivery all over Pakistan",
    heroTitle: "Pure oils and old remedies, made for today",
    heroSubtitle: "Cold-pressed oils and Unani formulas from JD — bottled by hand, checked by our hakeem, delivered to your door.",
    heroImage: "/images/jd-hero-oils-lineup.jpg",
    heroPrimaryLabel: "Shop the oils",
    heroPrimaryHref: "/shop/herbal-oils",
    heroSecondaryLabel: "Ask our hakeem",
    heroSecondaryHref: "/consult",
    promises: "100% pure, nothing added\nCash on Delivery\n2–5 day delivery across Pakistan",
    storyTitle: "From the dawakhana shelf to your doorstep",
    storyText: "For generations families trusted the local dawakhana for pure oils. We keep that promise: single-ingredient oils with nothing mixed in, formulas made the traditional way, and a hakeem a message away when you're unsure.",
    storyImage: "/images/jd-about-herbs-apothecary.jpg",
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
  store: { freeDeliveryOver: 2000, deliveryFee: 200 },
  loyalty: { enabled: true, pointsPerRupee: 1, pointValue: 0.1, minRedeem: 500, maxShare: 0.5 },
};

/** Deep-merge saved settings over the defaults so new fields always have a value. */
export function mergeSettings(saved: Partial<SiteSettings> | null | undefined): SiteSettings {
  const s = saved ?? {};
  return {
    theme: { ...DEFAULT_SETTINGS.theme, ...(s.theme ?? {}) },
    content: { ...DEFAULT_SETTINGS.content, ...(s.content ?? {}) },
    contact: { ...DEFAULT_SETTINGS.contact, ...(s.contact ?? {}) },
    store: { ...DEFAULT_SETTINGS.store, ...(s.store ?? {}) },
    loyalty: { ...DEFAULT_SETTINGS.loyalty, ...(s.loyalty ?? {}) },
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
const RADII = { sharp: ["6px", "10px", "8px"], soft: ["16px", "24px", "14px"], round: ["28px", "40px", "20px"] } as const;

export function fontStack(name: string, serifFallback: boolean) {
  return `"${name}", ${serifFallback ? "ui-serif, Georgia, serif" : "ui-sans-serif, system-ui, sans-serif"}`;
}
const SERIFS = new Set(["Fraunces", "Playfair Display", "Cormorant Garamond", "DM Serif Display", "Lora"]);

export function themeCss(t: ThemeSettings) {
  const [card, banner, img] = RADII[t.radius] ?? RADII.round;
  return `:root{--t-bg:${t.bg};--t-surface:${t.surface};--t-ink:${t.ink};--t-primary:${t.primary};--t-action:${t.action};--t-accent:${t.accent};--t-font-display:${fontStack(t.headingFont, SERIFS.has(t.headingFont))};--t-font-sans:${fontStack(t.bodyFont, false)};--radius-card:${card};--radius-banner:${banner};--radius-img:${img};--heading-weight:${SERIFS.has(t.headingFont) ? 500 : 600};}`;
}

export function googleFontsUrl(t: ThemeSettings) {
  const fam = (n: string, spec: string) => `family=${n.replace(/ /g, "+")}:${spec}`;
  const heading = SERIFS.has(t.headingFont) ? fam(t.headingFont, "ital,wght@0,400;0,500;0,600;0,700;1,400") : fam(t.headingFont, "wght@400;500;600;700");
  const body = fam(t.bodyFont, "ital,wght@0,400;0,500;0,600;0,700;1,400");
  return `https://fonts.googleapis.com/css2?${heading}&${body}&display=swap`;
}
