import { S } from "./site-settings";

export { S };

export function waLink(text: string) {
  return `https://wa.me/${S().contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

type WaKey = "general" | "hakeem" | "floating" | "mens" | "motherhood" | "stage" | "orderHelp" | "review";
/** WhatsApp link with the message set in Admin → Settings → WhatsApp. {stage}, {order}, {product} are filled in. */
export function waMsg(key: WaKey, vars: Record<string, string> = {}) {
  const text = (S().whatsapp[key] || "").replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
  return waLink(text);
}

export function formatPrice(n: number) {
  return "Rs. " + Math.round(n).toLocaleString("en-PK");
}

export function deliveryFor(subtotal: number) {
  const { freeDeliveryOver, deliveryFee } = S().store;
  return subtotal >= freeDeliveryOver || subtotal === 0 ? 0 : deliveryFee;
}

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  image: string;
  dark?: boolean;
};

export const CATEGORIES: Category[] = [
  { slug: "herbal-oils", name: "Herbal Oils", blurb: "Pure, cold-pressed oils for hair, skin and everyday wellness — bottled the traditional way.", image: "/images/jd-hero-oils-lineup.jpg" },
  { slug: "hair-care", name: "Hair Care", blurb: "Time-tested herbal oils and blends for stronger, shinier hair.", image: "/images/jd-herbal-hair-oil-blend.jpg" },
  { slug: "syrups", name: "Herbal Syrups", blurb: "Traditional Unani syrups prepared from carefully chosen herbs.", image: "/images/jd-herbal-digestive-syrup.jpg" },
  { slug: "mens-vitality", name: "Men's Vitality", blurb: "Discreet, time-tested herbal formulas for strength and stamina.", image: "/images/jd-mens-vitality-jar-roots.jpg", dark: true },
  { slug: "motherhood", name: "Motherhood Care", blurb: "Gentle herbal support while trying to conceive and through pregnancy — with a hakeem to guide you.", image: "/images/jd-rose-oil.jpg" },
  { slug: "bundles", name: "Bundles & Kits", blurb: "Curated sets of our best sellers at a better price.", image: "/images/jd-hero-oils-lineup.jpg" },
];

/** Categories that have their own landing page instead of the generic shop page */
const SPECIAL_PAGES: Record<string, string> = { "mens-vitality": "/mens-vitality", motherhood: "/motherhood" };
export function categoryHref(slug: string) {
  return SPECIAL_PAGES[slug] ?? `/shop/${slug}`;
}

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export type Concern = {
  slug: string;
  tag: string;
  name: string;
  icon: string;
  intro: string;
  understanding: string;
  facts: { title: string; text: string }[];
  routine: { when: string; text: string }[];
  tips: { title: string; text: string }[];
  image: string;
};

export const CONCERNS: Concern[] = [
  {
    slug: "hair-fall",
    tag: "hair",
    name: "Hair Fall & Hair Care",
    icon: "leaf",
    image: "/images/jd-amla-hair-oil-120ml.jpg",
    intro: "Thinning or falling hair is common and often linked to diet, stress, weather and how we care for our scalp. Traditional oiling is one of the gentlest ways to nourish hair from the root.",
    understanding: "In Unani tradition, a well-nourished scalp is the foundation of healthy hair. Regular massage with warm herbal oils improves circulation, softens dryness and helps reduce breakage.",
    facts: [
      { title: "Routine matters", text: "Consistent oiling 2–3 times a week works better than occasional heavy use." },
      { title: "Diet shows up", text: "Protein, iron and seasonal fruits like amla support hair from within." },
      { title: "Be gentle", text: "Harsh shampoos, tight styles and very hot water all add to breakage." },
    ],
    routine: [
      { when: "Morning", text: "Rinse with lukewarm water and comb gently with a wide-tooth comb." },
      { when: "Night", text: "Warm a few drops of Amla or Taramira oil and massage the scalp for 5 minutes." },
      { when: "Weekly", text: "Leave a richer blend (Almond + Coconut) overnight, then wash with a mild shampoo." },
    ],
    tips: [
      { title: "Eat amla", text: "Fresh or dried amla is a traditional hair tonic rich in vitamin C." },
      { title: "Sleep well", text: "Stress and poor sleep are among the most common triggers for hair fall." },
      { title: "Silk or cotton", text: "Soft pillow covers reduce friction and breakage overnight." },
    ],
  },
  {
    slug: "dry-skin",
    tag: "skin",
    name: "Dry Skin & Glow",
    icon: "drop",
    image: "/images/jd-rose-oil.jpg",
    intro: "Weather changes, hard water and harsh soaps can leave skin dry and dull. Pure plant oils have been used for generations to restore softness.",
    understanding: "Natural oils like almond, olive and rose help seal in moisture and soothe rough patches when applied to slightly damp skin.",
    facts: [
      { title: "Damp skin absorbs better", text: "Apply oil right after a bath for best results." },
      { title: "A little goes far", text: "A few drops are enough for face; more for body." },
      { title: "Patch test", text: "Always test a new oil on a small area first." },
    ],
    routine: [
      { when: "Morning", text: "A drop of Rose oil mixed with your moisturiser for a gentle glow." },
      { when: "Night", text: "Massage Almond oil on face and hands before sleep." },
      { when: "Weekly", text: "An Olive oil body massage before bathing." },
    ],
    tips: [
      { title: "Drink water", text: "Hydration from within shows on your skin." },
      { title: "Mild soap", text: "Switch to a gentle, low-foam cleanser in winter." },
      { title: "Lips & heels", text: "Almond or coconut oil works well on cracked lips and heels." },
    ],
  },
  {
    slug: "joint-pain",
    tag: "joints",
    name: "Joint & Muscle Comfort",
    icon: "joint",
    image: "/images/jd-sweet-almond-oil-120ml.jpg",
    intro: "Aches in knees, back and shoulders affect daily life. Warm herbal oil massage is a time-honoured way to relax stiff muscles and joints.",
    understanding: "Traditional oils like Malkangni, Clove and Alsi are massaged warm over the affected area to ease stiffness and support comfort.",
    facts: [
      { title: "Warmth helps", text: "Slightly warmed oil spreads better and feels soothing." },
      { title: "Gentle pressure", text: "Use slow circular strokes, never hard pressure on a swollen joint." },
      { title: "See a doctor", text: "For sudden, severe or swollen joint pain, consult a doctor." },
    ],
    routine: [
      { when: "Morning", text: "Light stretching and a short walk to loosen joints." },
      { when: "Night", text: "Massage warm Pain Relief or Malkangni oil for 10 minutes and keep the area covered." },
      { when: "Weekly", text: "A full-body Olive oil massage followed by a warm bath." },
    ],
    tips: [
      { title: "Stay active", text: "Gentle daily movement keeps joints supple." },
      { title: "Healthy weight", text: "Less weight means less strain on knees." },
      { title: "Warm compress", text: "A warm towel after massage adds comfort." },
    ],
  },
  {
    slug: "digestion",
    tag: "digestion",
    name: "Digestion & Liver Care",
    icon: "leaf",
    image: "/images/jd-herbal-digestive-syrup.jpg",
    intro: "Heaviness, acidity and irregular digestion are everyday complaints. Traditional herbal syrups and mindful eating can make a real difference.",
    understanding: "Unani medicine places great importance on digestion. Herbal syrups are traditionally taken to support the stomach and liver as part of a balanced routine.",
    facts: [
      { title: "Eat on time", text: "Regular meal times help your digestion settle into a rhythm." },
      { title: "Less oily food", text: "Heavy, fried meals are harder on the stomach and liver." },
      { title: "Get checked", text: "Persistent pain, yellowing of eyes or dark urine needs a doctor's attention." },
    ],
    routine: [
      { when: "Morning", text: "A glass of lukewarm water on waking." },
      { when: "After meals", text: "Take your herbal syrup as directed on the pack or by your hakeem." },
      { when: "Weekly", text: "Plan one light, home-cooked day with plenty of vegetables." },
    ],
    tips: [
      { title: "Walk after meals", text: "A 10-minute walk helps digestion." },
      { title: "Fibre", text: "Add seasonal fruits, vegetables and whole grains." },
      { title: "Consult", text: "Talk to our hakeem for a routine suited to you." },
    ],
  },
  {
    slug: "energy-stamina",
    tag: "energy",
    name: "Energy & Stamina",
    icon: "bolt",
    image: "/images/jd-roots-and-honey.jpg",
    intro: "Feeling tired or low on energy can come from poor sleep, stress or diet. Traditional tonics have long been used to support strength and vitality.",
    understanding: "Herbal tonics made with ingredients like shilajit, honey, dates and nuts are a traditional part of Unani care for strength and stamina, alongside good food and rest.",
    facts: [
      { title: "Rest first", text: "7–8 hours of sleep is the foundation of good energy." },
      { title: "Food is fuel", text: "Dates, nuts, milk and honey are traditional energy foods." },
      { title: "Check health", text: "Long-term tiredness can have medical causes — get it checked." },
    ],
    routine: [
      { when: "Morning", text: "Start the day with dates, nuts and a glass of milk." },
      { when: "Evening", text: "Take your tonic as directed, ideally at the same time daily." },
      { when: "Weekly", text: "Three sessions of brisk walking or exercise." },
    ],
    tips: [
      { title: "Limit late nights", text: "Screens late at night reduce sleep quality." },
      { title: "Stay hydrated", text: "Mild dehydration often feels like fatigue." },
      { title: "Private consult", text: "Speak privately with our hakeem for personal guidance." },
    ],
  },
  {
    slug: "sleep-calm",
    tag: "sleep",
    name: "Sleep & Calm",
    icon: "moon",
    image: "/images/jd-about-herbs-apothecary.jpg",
    intro: "Restless nights and headaches can drain your day. Calming oils and a simple evening routine help the mind and body unwind.",
    understanding: "Traditionally, oils like Rose, Coriander (Dhania) and Jasmine (Chambeli) are massaged on the scalp and temples to cool the head and encourage restful sleep.",
    facts: [
      { title: "Same time daily", text: "Going to bed at the same time trains your body clock." },
      { title: "Cool the head", text: "A gentle scalp massage is a classic calming ritual." },
      { title: "Less caffeine", text: "Avoid tea and coffee in the evening." },
    ],
    routine: [
      { when: "Evening", text: "Dim lights and put away screens an hour before bed." },
      { when: "Bedtime", text: "Massage a few drops of Rose or Dhania oil on scalp and temples." },
      { when: "Weekly", text: "A relaxing warm-oil head massage on the weekend." },
    ],
    tips: [
      { title: "Fresh air", text: "A short evening walk helps you wind down." },
      { title: "Light dinner", text: "Heavy late meals can disturb sleep." },
      { title: "Breathe", text: "Slow breathing for 2 minutes before sleep calms the mind." },
    ],
  },
];

export function concernBySlug(slug: string) {
  return CONCERNS.find((c) => c.slug === slug);
}

export const CONCERN_TAGS: { tag: string; label: string }[] = [
  { tag: "hair", label: "Hair" },
  { tag: "skin", label: "Skin" },
  { tag: "joints", label: "Joints & Muscles" },
  { tag: "digestion", label: "Digestion" },
  { tag: "sleep", label: "Sleep & Calm" },
  { tag: "energy", label: "Energy & Stamina" },
  { tag: "fertility", label: "Trying to conceive" },
  { tag: "pregnancy", label: "During pregnancy" },
];

export const CITIES = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Hyderabad", "Peshawar",
  "Quetta", "Sialkot", "Gujranwala", "Sukkur", "Larkana", "Bahawalpur", "Sargodha", "Abbottabad",
  "Mardan", "Mirpur Khas", "Nawabshah", "Rahim Yar Khan", "Sahiwal", "Jhang", "Okara", "Other",
];

export const PAYMENT_METHODS = [
  { id: "cod", name: "Cash on Delivery", note: "Pay when your parcel arrives", popular: true },
  { id: "jazzcash", name: "JazzCash", note: "We'll share account details on WhatsApp" },
  { id: "easypaisa", name: "Easypaisa", note: "We'll share account details on WhatsApp" },
  { id: "bank", name: "Bank Transfer", note: "We'll share bank details on WhatsApp" },
];

export const NAV_LINKS = [
  { href: "/shop/herbal-oils", label: "Herbal Oils" },
  { href: "/shop/hair-care", label: "Hair Care" },
  { href: "/shop/syrups", label: "Syrups" },
  { href: "/mens-vitality", label: "Men's Vitality" },
  { href: "/shop/bundles", label: "Bundles" },
  { href: "/concern/hair-fall", label: "Remedies" },
  { href: "/consult", label: "Consult a Hakeem" },
  { href: "/blog", label: "Herbal Wisdom" },
];

/* ---------------- Loyalty points (rules come from Admin → Settings) ---------------- */

export function pointsFor(amount: number) {
  const l = S().loyalty;
  return l.enabled ? Math.floor(Math.max(0, amount) * l.pointsPerRupee) : 0;
}
export function pointsValue(points: number) {
  return Math.floor(points * S().loyalty.pointValue);
}
/** most points a customer can use on this subtotal */
export function maxRedeemable(balance: number, subtotal: number) {
  const l = S().loyalty;
  if (!l.enabled || l.pointValue <= 0) return 0;
  const capByOrder = Math.floor((subtotal * l.maxShare) / l.pointValue);
  const usable = Math.min(balance, capByOrder);
  return usable >= l.minRedeem ? usable : 0;
}
