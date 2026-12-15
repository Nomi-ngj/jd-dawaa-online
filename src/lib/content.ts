export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  readTime: string;
  date: string;
  author: string;
  products: string[];
  body: { h?: string; p?: string; list?: string[]; quote?: string }[];
};

export const POSTS: Post[] = [
  {
    slug: "uses-of-almond-oil",
    title: "5 Everyday Uses of Almond Oil",
    excerpt: "From hair oiling to cracked heels — why Roghan Badam deserves a place in every home.",
    category: "Skin Care",
    image: "/images/jd-almonds-with-oil.jpg",
    readTime: "4 min read",
    date: "2026-11-28",
    author: "JD Herbal Team",
    products: ["almond-oil", "pure-oils-collection"],
    body: [
      { p: "Roghan Badam has been part of South Asian homes for generations. Light, gentle and versatile, it's one of the easiest natural oils to add to your routine." },
      { h: "1. Overnight hair oiling", p: "Warm a few drops between your palms and massage into the scalp. Leave it overnight and wash in the morning for softer, shinier hair." },
      { h: "2. Soft hands and face", p: "Apply 2–3 drops on slightly damp skin after washing. It absorbs easily and doesn't feel heavy." },
      { h: "3. Under-eye care", p: "A tiny drop gently patted under the eyes at night is a traditional favourite." },
      { quote: "A few drops, used regularly, work better than a lot used occasionally." },
      { h: "4. Cracked lips and heels", p: "Massage into heels before bed and wear socks. Use on lips through dry winter months." },
      { h: "5. Baby massage", p: "Many families use almond oil for gentle baby massage. Always patch test first and avoid if there is any nut allergy in the family." },
    ],
  },
  {
    slug: "castor-oil-for-hair",
    title: "Castor Oil for Hair: How to Use It Right",
    excerpt: "Thick, rich and traditional — the right way to use Roghan Arand for scalp, brows and lashes.",
    category: "Hair Care",
    image: "/images/jd-castor-oil.jpg",
    readTime: "5 min read",
    date: "2026-11-15",
    author: "JD Herbal Team",
    products: ["castor-oil", "coconut-oil"],
    body: [
      { p: "Castor oil is much thicker than most oils, which is why it's best mixed with a lighter carrier oil for scalp massage." },
      { h: "The simple mix", p: "Combine 1 part castor oil with 2 parts coconut or almond oil. Warm slightly and massage into the scalp for 5 minutes." },
      { h: "For brows and lashes", p: "Use a clean mascara brush or cotton bud to apply a tiny amount at night. Keep it out of the eyes." },
      { h: "How often?", list: ["Scalp: 2 times a week", "Brows: nightly", "Wash out with a mild shampoo"] },
      { p: "Consistency is key — give any routine at least 6–8 weeks." },
    ],
  },
  {
    slug: "taramira-oil-traditional-hair-tonic",
    title: "Taramira Oil: The Traditional Hair Tonic",
    excerpt: "Why grandmothers swore by Kadwa Tail — and how to use it today.",
    category: "Hair Care",
    image: "/images/jd-herbal-hair-oil-blend.jpg",
    readTime: "3 min read",
    date: "2026-10-30",
    author: "JD Herbal Team",
    products: ["taramira-oil", "amla-oil", "kesudraz-hair-oil"],
    body: [
      { p: "Taramira, known in many homes as Kadwa Tail, comes from the seeds of the Eruca sativa plant. Its strong, earthy aroma is instantly recognisable." },
      { h: "How to use", p: "Warm slightly and massage into the scalp before bed. Wash out the next morning. If you find the aroma strong, mix it 1:1 with coconut oil." },
      { h: "Pair it with amla", p: "Alternate Taramira and Amla oil through the week for a complete traditional routine." },
    ],
  },
  {
    slug: "warm-oil-massage-for-joints",
    title: "Warm Oil Massage for Stiff Joints",
    excerpt: "A simple evening ritual with Malkangni, Clove and Alsi oils for winter aches.",
    category: "Home Remedies",
    image: "/images/jd-olive-oil.jpg",
    readTime: "4 min read",
    date: "2026-10-12",
    author: "JD Herbal Team",
    products: ["pain-relief-oil", "malkangni-oil", "flaxseed-oil"],
    body: [
      { p: "Cold weather often brings stiffness to knees, back and shoulders. A warm oil massage is one of the oldest ways to ease it." },
      { h: "Step by step", list: ["Warm the oil slightly (never hot)", "Massage in slow circles for 5–10 minutes", "Cover the area with a warm cloth", "Repeat in the evening"] },
      { quote: "If a joint is swollen, red or very painful, please see a doctor before massaging." },
    ],
  },
];

export function postBySlug(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}

export const TESTIMONIALS = [
  { name: "Ayesha K.", city: "Lahore", rating: 5, text: "The almond oil is so pure — no smell of chemicals at all. My hair feels softer after just two weeks." },
  { name: "Muhammad Usman", city: "Karachi", rating: 5, text: "Ordered COD, parcel came in 3 days, packed very neatly. The Roghan Badam is exactly like the old desi quality." },
  { name: "Sana R.", city: "Islamabad", rating: 5, text: "Spoke to the hakeem on WhatsApp — very patient and helpful. The amla + taramira routine really works for me." },
  { name: "Bilal A.", city: "Multan", rating: 4, text: "Pain relief oil is great for my father's knees in winter. Will order again." },
];

export const FAQS: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: "Orders",
    items: [
      { q: "How do I place an order?", a: "Add products to your cart and check out with your name, phone and address. You can also order directly on WhatsApp." },
      { q: "Can I change or cancel my order?", a: "Yes — message us on WhatsApp with your order number before it is shipped." },
    ],
  },
  {
    group: "Delivery",
    items: [
      { q: "How long does delivery take?", a: "Usually 2–5 working days across Pakistan. Major cities are often faster." },
      { q: "How much is delivery?", a: "Delivery is free on orders above Rs. 2,000. Otherwise a flat Rs. 200 applies." },
    ],
  },
  {
    group: "Payments",
    items: [
      { q: "Do you offer Cash on Delivery?", a: "Yes, COD is available all over Pakistan." },
      { q: "Can I pay with JazzCash or Easypaisa?", a: "Yes. Choose it at checkout and we'll share account details on WhatsApp." },
    ],
  },
  {
    group: "Returns",
    items: [
      { q: "What if my product arrives damaged?", a: "Send us a photo on WhatsApp within 48 hours and we'll replace it free of charge." },
      { q: "Can I return an opened product?", a: "For hygiene reasons opened products can't be returned, unless they arrived damaged or incorrect." },
    ],
  },
  {
    group: "Products",
    items: [
      { q: "Are your oils really 100% pure?", a: "Yes. Our single-ingredient oils contain only that oil — no mineral oil, fillers or added fragrance." },
      { q: "Is packaging discreet for men's products?", a: "Yes. Men's vitality products are shipped in plain packaging with no product name on the outside." },
    ],
  },
];
