/** Starting content, copied into the database the first time the site runs. After that, edit it in Admin → Articles, Questions and Remedies. */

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

export const SEED_POSTS: Post[] = [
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


/** `id`s keep translations attached when a group or question is renamed or moved. */
export type FaqGroup = { id?: string; group: string; items: { id?: string; q: string; a: string }[] };

export const SEED_FAQS: FaqGroup[] = [
  {
    group: "Orders",
    items: [
      { q: "How do I place an order?", a: "Add products to your cart and check out with your name, phone and address." },
      { q: "Can I change or cancel my order?", a: "Yes — message us on WhatsApp with your order number before it is shipped." },
    ],
  },
  {
    group: "Delivery",
    items: [
      { q: "How long does delivery take?", a: "Usually 2–5 working days across Pakistan. Major cities are often faster." },
      { q: "How much is delivery?", a: "Delivery is free on orders above {free_over}. Below that, the charge depends on your city (usually {fee}); you see it at checkout before ordering." },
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

export const SEED_CONCERNS: Concern[] = [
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

