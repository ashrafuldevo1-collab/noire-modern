// NOIRÉ — Bundled demo content.
//
// Serves as a graceful fallback when the database is not configured (e.g. a
// serverless deployment without a reachable DATABASE_URL). Public read
// endpoints serve this data so the deployed site stays fully browsable with
// all imagery, while write endpoints report a clear configuration error
// instead of a silent failure. Local/dev deployments with a seeded database
// always use the real database instead.

import type {
  Category,
  GalleryImage,
  MenuItem,
  Offer,
  Review,
  Settings,
} from "./types";

const OPENING_HOURS_JSON = JSON.stringify({
  monday: { open: "12:00", close: "23:00" },
  tuesday: { open: "12:00", close: "23:00" },
  wednesday: { open: "12:00", close: "23:00" },
  thursday: { open: "12:00", close: "23:30" },
  friday: { open: "12:00", close: "23:30" },
  saturday: { open: "12:00", close: "23:30" },
  sunday: { open: "12:00", close: "23:00" },
});

export const DEMO_SETTINGS: Settings = {
  id: "main",
  siteNameEn: "NOIRÉ",
  siteNameBn: "নোয়ারে",
  taglineEn: "Modern Dining",
  taglineBn: "আধুনিক ডাইনিং",
  logoUrl: null,
  faviconUrl: null,
  phone: "+880 1712-345678",
  email: "hello@noire-dining.com",
  addressEn: "House 42, Road 11, Banani, Dhaka 1213, Bangladesh",
  addressBn: "বাড়ি ৪২, রোড ১১, বনানী, ঢাকা ১২১৩, বাংলাদেশ",
  mapEmbedUrl: null,
  openingHours: OPENING_HOURS_JSON,
  socialFacebook: "https://facebook.com/noire.dining",
  socialInstagram: "https://instagram.com/noire.dining",
  socialTwitter: "https://x.com/noiredining",
  socialYoutube: "https://youtube.com/@noiredining",
  heroTitleEn: "A Symphony of Taste & Elegance",
  heroTitleBn: "স্বাদ ও কমনীয়তার সমন্বয়",
  heroSubtitleEn:
    "Where culinary artistry meets timeless sophistication — an unforgettable fine-dining experience in the heart of Dhaka.",
  heroSubtitleBn:
    "যেখানে রন্ধনশিল্প মিশেছে কালজয়ী কমনীয়তার সাথে — ঢাকার প্রাণকেন্দ্রে এক অবিস্মরণীয় ফাইন-ডাইনিং অভিজ্ঞতা।",
  heroImage: "/images/a35eb0c42da5.jpg",
  aboutTitleEn: "The Art of Modern Dining",
  aboutTitleBn: "আধুনিক ডাইনিংয়ের শিল্প",
  aboutTextEn:
    "Established in 2015, NOIRÉ redefines luxury dining. Our chefs compose seasonal menus from the finest local and imported ingredients, paired with a curated cellar and served in an atmosphere of quiet, cinematic elegance.",
  aboutTextBn:
    "২০১৫ সালে প্রতিষ্ঠিত, নোয়ারে বিলাসবহুল ডাইনিংয়ের সংজ্ঞা নতুন করে লেখে। আমাদের শেফরা সেরা স্থানীয় ও আমদানিকৃত উপকরণ থেকে ঋতুভিত্তিক মেনু রচনা করেন, যা নির্বাচিত ওয়াইন এবং শান্ত, সিনেম্যাটিক কমনীয় পরিবেশে পরিবেশন করা হয়।",
  aboutImage: "/images/0f9a1fbbde4f.jpg",
  seoTitleEn: "NOIRÉ — Modern Dining | Premium Fine Dining Restaurant in Dhaka",
  seoTitleBn: "নোয়ারে — আধুনিক ডাইনিং | ঢাকার প্রিমিয়াম ফাইন ডাইনিং রেস্তোরাঁ",
  seoDescriptionEn:
    "Experience culinary excellence at NOIRÉ. Fine dining, curated wines, chef's signature dishes and an unforgettable candlelit ambiance in Banani, Dhaka.",
  seoDescriptionBn:
    "নোয়ারে-তে রন্ধনশিল্পের শ্রেষ্ঠ অভিজ্ঞতা নিন। ফাইন ডাইনিং, নির্বাচিত ওয়াইন, শেফের সিগনেচার পদ এবং বনানীতে মোমবাতিজ্বালা অবিস্মরণীয় পরিবেশ।",
  currency: "BDT",
  currencySymbol: "৳",
  deliveryFee: 80,
  taxPercent: 0,
  onlinePaymentEnabled: false,
  reservationSlotMinutes: 60,
  updatedAt: "2025-01-15T10:00:00.000Z",
};

export const DEMO_CATEGORIES: (Category & { itemCount: number })[] = [
  {
    id: "demo-cat-starters",
    slug: "starters",
    nameEn: "Starters",
    nameBn: "স্টার্টার",
    descriptionEn: "Openers that set the tone — delicate, crisp, unforgettable.",
    descriptionBn: "মুহূর্তের সূচনা — কোমল, মুচমুচে, অবিস্মরণীয়।",
    image: "/images/7214a7cc0527.jpg",
    sortOrder: 1,
    isActive: true,
    itemCount: 4,
  },
  {
    id: "demo-cat-main-courses",
    slug: "main-courses",
    nameEn: "Main Courses",
    nameBn: "মূল পদ",
    descriptionEn: "Hearty signatures from grill, flame and pan.",
    descriptionBn: "গ্রিল, আগুন ও প্যান থেকে আসা বিলাসবহুল সিগনেচার পদ।",
    image: "/images/b9417b2cacb3.jpg",
    sortOrder: 2,
    isActive: true,
    itemCount: 6,
  },
  {
    id: "demo-cat-signature",
    slug: "signature",
    nameEn: "Chef's Signature",
    nameBn: "শেফের সিগনেচার",
    descriptionEn: "The plates our chef is famous for — rare, bold, exclusive.",
    descriptionBn: "যে পদগুলোর জন্য আমাদের শেফ বিখ্যাত — বিরল, সাহসী, একচেটিয়া।",
    image: "/images/d1d54751ef44.jpg",
    sortOrder: 3,
    isActive: true,
    itemCount: 3,
  },
  {
    id: "demo-cat-sushi-seafood",
    slug: "sushi-seafood",
    nameEn: "Sushi & Seafood",
    nameBn: "সুশি ও সীফুড",
    descriptionEn: "Ocean-fresh precision — flown in, crafted daily.",
    descriptionBn: "সমুদ্র থেকে সরাসরি — প্রতিদিন তাজা, নিখুঁত শিল্পে তৈরি।",
    image: "/images/206379dce6b2.jpg",
    sortOrder: 4,
    isActive: true,
    itemCount: 3,
  },
  {
    id: "demo-cat-desserts",
    slug: "desserts",
    nameEn: "Desserts",
    nameBn: "ডেজার্ট",
    descriptionEn: "A sweet finale worth lingering over.",
    descriptionBn: "মিষ্টি সমাপ্তি, যা সময় থামিয়ে দেয়।",
    image: "/images/97a32a0530d2.jpg",
    sortOrder: 5,
    isActive: true,
    itemCount: 3,
  },
  {
    id: "demo-cat-beverages",
    slug: "beverages",
    nameEn: "Beverages",
    nameBn: "পানীয়",
    descriptionEn: "Signature cocktails, zero-proof elixirs and rare pours.",
    descriptionBn: "সিগনেচার ককটেল, অ্যালকোহল-মুক্ত এলিক্সির ও বিরল পানীয়।",
    image: "/images/eef166c57615.jpg",
    sortOrder: 6,
    isActive: true,
    itemCount: 3,
  },
];

function item(
  id: string,
  catSlug: string,
  data: {
    nameEn: string;
    nameBn: string;
    descriptionEn: string;
    descriptionBn: string;
    price: number;
    discountedPrice?: number;
    image: string;
    prepTime: number;
    calories: number;
    isPopular?: boolean;
    isFeatured?: boolean;
    isChefsSpecial?: boolean;
    tags?: string[];
    ingredientsEn: string;
    ingredientsBn: string;
    sortOrder: number;
  }
): MenuItem {
  const cat = DEMO_CATEGORIES.find((c) => c.slug === catSlug)!;
  return {
    id,
    categoryId: cat.id,
    category: { id: cat.id, nameEn: cat.nameEn, nameBn: cat.nameBn, slug: cat.slug },
    isAvailable: true,
    isPopular: data.isPopular ?? false,
    isFeatured: data.isFeatured ?? false,
    isChefsSpecial: data.isChefsSpecial ?? false,
    tags: data.tags ? JSON.stringify(data.tags) : null,
    discountedPrice: data.discountedPrice ?? null,
    ...data,
    createdAt: "2025-01-15T10:00:00.000Z",
  };
}

export const DEMO_MENU_ITEMS: MenuItem[] = [
  // ---------- Starters ----------
  item("demo-item-bruschetta", "starters", {
    nameEn: "Bruschetta Classica",
    nameBn: "ব্রুস্কেত্তা ক্লাসিকা",
    descriptionEn: "Charred sourdough, heirloom tomatoes, basil oil and aged balsamic pearls.",
    descriptionBn: "চার্ক করা সাওয়ারডো, হেরলুম টমেটো, বেসিল অয়েল ও এজড বালসামিক পার্লস।",
    price: 450,
    image: "/images/d809a1f8504f.jpg",
    prepTime: 12,
    calories: 280,
    tags: ["vegetarian"],
    ingredientsEn: "Sourdough, tomatoes, basil, garlic, olive oil, balsamic",
    ingredientsBn: "সাওয়ারডো, টমেটো, বেসিল, রসুন, অলিভ অয়েল, বালসামিক",
    sortOrder: 1,
  }),
  item("demo-item-calamari", "starters", {
    nameEn: "Crispy Calamari Noir",
    nameBn: "ক্রিস্পি ক্যালামারি নোয়ার",
    descriptionEn: "Golden squid rings, smoked paprika aioli, charred lemon.",
    descriptionBn: "সোনালি স্কুইড রিংস, স্মোকড পাপরিকা আইওলি, চার্ক লেবু।",
    price: 650,
    image: "/images/f233d2184aa9.jpg",
    prepTime: 15,
    calories: 420,
    isPopular: true,
    tags: ["seafood"],
    ingredientsEn: "Squid, panko, paprika aioli, lemon",
    ingredientsBn: "স্কুইড, পানকো, পাপরিকা আইওলি, লেবু",
    sortOrder: 2,
  }),
  item("demo-item-caesar", "starters", {
    nameEn: "Caesar Noiré Salad",
    nameBn: "সিজার নোয়ারে সালাদ",
    descriptionEn: "Charred romaine, parmesan crisp, white anchovy, black-garlic dressing.",
    descriptionBn: "চার্ক রোমাইন, পারমেসান ক্রিস্প, সাদা অ্যানকোভি, ব্ল্যাক-গার্লিক ড্রেসিং।",
    price: 550,
    image: "/images/8b977f360743.jpg",
    prepTime: 10,
    calories: 310,
    isPopular: true,
    ingredientsEn: "Romaine, parmesan, anchovy, black garlic, croutons",
    ingredientsBn: "রোমাইন, পারমেসান, অ্যানকোভি, ব্ল্যাক গার্লিক, ক্রুটন",
    sortOrder: 3,
  }),
  item("demo-item-tandoori", "starters", {
    nameEn: "Tandoori Skewers",
    nameBn: "তন্দুরি স্কিওয়ার্স",
    descriptionEn: "Charcoal-kissed chicken tikka, mint chutney, pickled onions.",
    descriptionBn: "কয়লার আঁচে রান্না চিকেন টিক্কা, পুদিনা চাটনি, আচারি পেঁয়াজ।",
    price: 590,
    image: "/images/abf6f9b12200.jpg",
    prepTime: 18,
    calories: 390,
    tags: ["spicy"],
    ingredientsEn: "Chicken, yogurt marinade, tandoori spices, mint",
    ingredientsBn: "মুরগি, দই মেরিনেড, তন্দুরি মসলা, পুদিনা",
    sortOrder: 4,
  }),
  // ---------- Main courses ----------
  item("demo-item-ribeye", "main-courses", {
    nameEn: "Char-Grilled Ribeye",
    nameBn: "চার-গ্রিলড রিবআই",
    descriptionEn: "28-day aged ribeye, smoked bone marrow butter, truffle pommes purée.",
    descriptionBn: "২৮ দিন এজড রিবআই, স্মোকড বোন ম্যারো বাটার, ট্রাফল পোম পুরি।",
    price: 2850,
    discountedPrice: 2450,
    image: "/images/ab57bc852bd0.jpg",
    prepTime: 25,
    calories: 880,
    isPopular: true,
    isFeatured: true,
    ingredientsEn: "Ribeye, bone marrow, truffle, potato, thyme",
    ingredientsBn: "রিবআই, বোন ম্যারো, ট্রাফল, আলু, থাইম",
    sortOrder: 1,
  }),
  item("demo-item-tagliatelle", "main-courses", {
    nameEn: "Truffle Tagliatelle",
    nameBn: "ট্রাফল তাইয়াতেলে",
    descriptionEn: "Hand-cut pasta, black truffle cream, 24-month parmesan.",
    descriptionBn: "হাতে কাটা পাস্তা, ব্ল্যাক ট্রাফল ক্রিম, ২৪ মাসের পারমেসান।",
    price: 1250,
    image: "/images/a6af132aa45e.jpg",
    prepTime: 20,
    calories: 640,
    isPopular: true,
    tags: ["vegetarian"],
    ingredientsEn: "Tagliatelle, black truffle, cream, parmesan",
    ingredientsBn: "তাইয়াতেলে, ব্ল্যাক ট্রাফল, ক্রিম, পারমেসান",
    sortOrder: 2,
  }),
  item("demo-item-salmon", "main-courses", {
    nameEn: "Herb-Crusted Salmon",
    nameBn: "হার্ব-ক্রাস্টেড স্যামন",
    descriptionEn: "Norwegian salmon, dill-mustard crust, champagne beurre blanc, asparagus.",
    descriptionBn: "নরওয়েজিয়ান স্যামন, ডিল-মাস্টার্ড ক্রাস্ট, শ্যাম্পেন বোর ব্লাং, অ্যাসপারাগাস।",
    price: 1650,
    image: "/images/66921bbae869.jpg",
    prepTime: 22,
    calories: 560,
    isFeatured: true,
    tags: ["seafood"],
    ingredientsEn: "Salmon, dill, mustard, butter, asparagus",
    ingredientsBn: "স্যামন, ডিল, মাস্টার্ড, বাটার, অ্যাসপারাগাস",
    sortOrder: 3,
  }),
  item("demo-item-burger", "main-courses", {
    nameEn: "Noiré Signature Burger",
    nameBn: "নোয়ারে সিগনেচার বার্গার",
    descriptionEn: "Wagyu-blend patty, aged cheddar, black-garlic aioli, brioche, truffle fries.",
    descriptionBn: "ওয়াগিউ-ব্লেন্ড প্যাটি, এজড চেডার, ব্ল্যাক-গার্লিক আইওলি, ব্রিওশ, ট্রাফল ফ্রাইজ।",
    price: 890,
    discountedPrice: 750,
    image: "/images/71d2a114ce33.jpeg",
    prepTime: 18,
    calories: 790,
    isPopular: true,
    ingredientsEn: "Wagyu beef, cheddar, brioche, truffle fries",
    ingredientsBn: "ওয়াগিউ বিফ, চেডার, ব্রিওশ, ট্রাফল ফ্রাইজ",
    sortOrder: 4,
  }),
  item("demo-item-biryani", "main-courses", {
    nameEn: "Royal Kacchi Biryani",
    nameBn: "রয়্যাল কাচ্চি বিরিয়ানি",
    descriptionEn: "Aged basmati, slow-cooked mutton, saffron, kewra — our heritage recipe.",
    descriptionBn: "এজড বাসমতী, ধীর আঁচে রান্না খাসির মাংস, জাফরান, কেওড়া — আমাদের ঐতিহ্যবাহী রেসিপি।",
    price: 950,
    image: "/images/a3ca2a065c85.jpg",
    prepTime: 35,
    calories: 720,
    isPopular: true,
    isChefsSpecial: true,
    tags: ["spicy"],
    ingredientsEn: "Basmati rice, mutton, saffron, kewra, spices",
    ingredientsBn: "বাসমতী চাল, খাসির মাংস, জাফরান, কেওড়া, মসলা",
    sortOrder: 5,
  }),
  item("demo-item-risotto", "main-courses", {
    nameEn: "Garden Risotto Verde",
    nameBn: "গার্ডেন রিসোত্তো ভার্দে",
    descriptionEn: "Carnaroli rice, wild mushrooms, pea velouté, pecorino snow.",
    descriptionBn: "কারনারোলি চাল, বুনো মাশরুম, মটর ভেলুতে, পেকোরিনো স্নো।",
    price: 1100,
    image: "/images/10c26e22f4e8.jpg",
    prepTime: 24,
    calories: 520,
    tags: ["vegetarian"],
    ingredientsEn: "Carnaroli rice, mushrooms, peas, pecorino",
    ingredientsBn: "কারনারোলি চাল, মাশরুম, মটর, পেকোরিনো",
    sortOrder: 6,
  }),
  // ---------- Signature ----------
  item("demo-item-lobster-tail", "signature", {
    nameEn: "Butter-Poached Lobster Tail",
    nameBn: "বাটার-পোচড লবস্টার টেইল",
    descriptionEn: "Maine lobster, saffron beurre monté, caviar pearls, charred lime.",
    descriptionBn: "মেইন লবস্টার, জাফরান বোর মঁতে, ক্যাভিয়ার পার্লস, চার্ক লাইম।",
    price: 3200,
    image: "/images/d1d54751ef44.jpg",
    prepTime: 28,
    calories: 480,
    isPopular: true,
    isFeatured: true,
    isChefsSpecial: true,
    tags: ["signature", "seafood"],
    ingredientsEn: "Lobster, saffron butter, caviar, lime",
    ingredientsBn: "লবস্টার, জাফরান বাটার, ক্যাভিয়ার, লাইম",
    sortOrder: 1,
  }),
  item("demo-item-wagyu", "signature", {
    nameEn: "Wagyu Rossini",
    nameBn: "ওয়াগিউ রোসিনি",
    descriptionEn: "A5 wagyu medallion, seared foie gras, Madeira reduction, truffle shard.",
    descriptionBn: "A5 ওয়াগিউ মেডেলিয়ন, সিয়ারড ফোয়া গ্রা, মাদেইরা রিডাকশন, ট্রাফল শার্ড।",
    price: 4500,
    image: "/images/18cbe6c1c3b8.jpg",
    prepTime: 30,
    calories: 940,
    isChefsSpecial: true,
    tags: ["signature"],
    ingredientsEn: "A5 Wagyu, foie gras, Madeira, truffle",
    ingredientsBn: "A5 ওয়াগিউ, ফোয়া গ্রা, মাদেইরা, ট্রাফল",
    sortOrder: 2,
  }),
  item("demo-item-lobster-noire", "signature", {
    nameEn: "Grilled Lobster Noiré",
    nameBn: "গ্রিলড লবস্টার নোয়ারে",
    descriptionEn: "Whole lobster, blackened butter, smoked chili glaze, herb salad.",
    descriptionBn: "সম্পূর্ণ লবস্টার, ব্ল্যাকেনড বাটার, স্মোকড চিলি গ্লেজ, ভেষজ সালাদ।",
    price: 3400,
    discountedPrice: 2999,
    image: "/images/fd82fe70e957.jpg",
    prepTime: 30,
    calories: 520,
    isFeatured: true,
    isChefsSpecial: true,
    tags: ["signature", "spicy"],
    ingredientsEn: "Lobster, butter, chili glaze, herbs",
    ingredientsBn: "লবস্টার, বাটার, চিলি গ্লেজ, ভেষজ",
    sortOrder: 3,
  }),
  // ---------- Sushi & Seafood ----------
  item("demo-item-dragon-maki", "sushi-seafood", {
    nameEn: "Dragon Maki Roll",
    nameBn: "ড্রাগন মাকি রোল",
    descriptionEn: "Eel, cucumber, avocado ribbon, torched salmon, unagi glaze.",
    descriptionBn: "ইল, শসা, অ্যাভোকাডো রিবন, টর্চড স্যামন, উনাগি গ্লেজ।",
    price: 1150,
    image: "/images/933133b8d987.jpg",
    prepTime: 20,
    calories: 460,
    isPopular: true,
    tags: ["seafood"],
    ingredientsEn: "Eel, avocado, salmon, sushi rice, nori",
    ingredientsBn: "ইল, অ্যাভোকাডো, স্যামন, সুশি চাল, নোরি",
    sortOrder: 1,
  }),
  item("demo-item-sashimi", "sushi-seafood", {
    nameEn: "Sashimi Prestige Platter",
    nameBn: "সাশিমি প্রেস্টিজ প্ল্যাটার",
    descriptionEn: "Chef's daily selection — bluefin tuna, hamachi, salmon, scallop.",
    descriptionBn: "শেফের দৈনিক নির্বাচন — ব্লুফিন টুনা, হামাচি, স্যামন, স্ক্যালপ।",
    price: 2200,
    image: "/images/206379dce6b2.jpg",
    prepTime: 25,
    calories: 380,
    isFeatured: true,
    tags: ["seafood", "signature"],
    ingredientsEn: "Bluefin tuna, hamachi, salmon, scallop",
    ingredientsBn: "ব্লুফিন টুনা, হামাচি, স্যামন, স্ক্যালপ",
    sortOrder: 2,
  }),
  item("demo-item-nigiri", "sushi-seafood", {
    nameEn: "Salmon Nigiri Set",
    nameBn: "স্যামন নিগিরি সেট",
    descriptionEn: "Six pieces of hand-pressed nigiri, fresh wasabi, barrel-aged shoyu.",
    descriptionBn: "হাতে চাপা ছয় পিস নিগিরি, তাজা ওয়াসাবি, ব্যারেল-এজড শোয়ু।",
    price: 980,
    image: "/images/914fba9f581b.jpg",
    prepTime: 15,
    calories: 320,
    tags: ["seafood"],
    ingredientsEn: "Salmon, sushi rice, wasabi, shoyu",
    ingredientsBn: "স্যামন, সুশি চাল, ওয়াসাবি, শোয়ু",
    sortOrder: 3,
  }),
  // ---------- Desserts ----------
  item("demo-item-fondant", "desserts", {
    nameEn: "Noiré Chocolate Fondant",
    nameBn: "নোয়ারে চকলেট ফন্ডান্ট",
    descriptionEn: "70% Valrhona molten center, gold leaf, vanilla bean gelato.",
    descriptionBn: "৭০% ভালরোনা মলটেন সেন্টার, গোল্ড লিফ, ভ্যানিলা বিন জেলাতো।",
    price: 680,
    image: "/images/97a32a0530d2.jpg",
    prepTime: 14,
    calories: 540,
    isPopular: true,
    isChefsSpecial: true,
    tags: ["vegetarian"],
    ingredientsEn: "Valrhona chocolate, butter, egg, vanilla gelato",
    ingredientsBn: "ভালরোনা চকলেট, বাটার, ডিম, ভ্যানিলা জেলাতো",
    sortOrder: 1,
  }),
  item("demo-item-brulee", "desserts", {
    nameEn: "Classic Crème Brûlée",
    nameBn: "ক্লাসিক ক্রিম ব্রুলে",
    descriptionEn: "Tahitian vanilla custard, torched caramel glass, macerated berries.",
    descriptionBn: "তাহিতিয়ান ভ্যানিলা কাস্টার্ড, টর্চড ক্যারামেল গ্লাস, ম্যাসারেটেড বেরি।",
    price: 550,
    image: "/images/5ee431a804ce.jpg",
    prepTime: 12,
    calories: 420,
    tags: ["vegetarian"],
    ingredientsEn: "Cream, vanilla, egg yolk, sugar, berries",
    ingredientsBn: "ক্রিম, ভ্যানিলা, ডিমের কুসুম, চিনি, বেরি",
    sortOrder: 2,
  }),
  item("demo-item-berry-velvet", "desserts", {
    nameEn: "Berry Velvet Noir",
    nameBn: "বেরি ভেলভেট নোয়ার",
    descriptionEn: "Dark chocolate velvet cake, blackberry coulis, cocoa nib crumble.",
    descriptionBn: "ডার্ক চকলেট ভেলভেট কেক, ব্ল্যাকবেরি কুলি, কোকো নিব ক্রাম্বল।",
    price: 620,
    image: "/images/e3d7992fd6c9.jpg",
    prepTime: 10,
    calories: 490,
    isFeatured: true,
    tags: ["vegetarian"],
    ingredientsEn: "Dark chocolate, blackberry, cocoa nib, cream",
    ingredientsBn: "ডার্ক চকলেট, ব্ল্যাকবেরি, কোকো নিব, ক্রিম",
    sortOrder: 3,
  }),
  // ---------- Beverages ----------
  item("demo-item-old-fashioned", "beverages", {
    nameEn: "Smoked Noiré Old Fashioned",
    nameBn: "স্মোকড নোয়ারে ওল্ড ফ্যাশনড",
    descriptionEn: "Oak-smoked bourbon, demerara, orange oil, cherrywood mist.",
    descriptionBn: "ওক-স্মোকড বারবন, ডেমেরারা, অরেঞ্জ অয়েল, চেরিউড মিস্ট।",
    price: 750,
    image: "/images/eef166c57615.jpg",
    prepTime: 8,
    calories: 180,
    isPopular: true,
    isChefsSpecial: true,
    tags: ["signature"],
    ingredientsEn: "Bourbon, demerara sugar, bitters, orange",
    ingredientsBn: "বারবন, ডেমেরারা চিনি, বিটার, কমলা",
    sortOrder: 1,
  }),
  item("demo-item-espresso-martini", "beverages", {
    nameEn: "Velvet Espresso Martini",
    nameBn: "ভেলভেট এসপ্রেসো মার্টিনি",
    descriptionEn: "Single-origin espresso, coffee liqueur, vanilla caviar foam.",
    descriptionBn: "সিঙ্গেল-অরিজিন এসপ্রেসো, কফি লিকার, ভ্যানিলা ক্যাভিয়ার ফোম।",
    price: 720,
    image: "/images/e4f559bd9bb8.jpg",
    prepTime: 7,
    calories: 210,
    ingredientsEn: "Espresso, coffee liqueur, vodka, vanilla",
    ingredientsBn: "এসপ্রেসো, কফি লিকার, ভোদকা, ভ্যানিলা",
    sortOrder: 2,
  }),
  item("demo-item-mocktail", "beverages", {
    nameEn: "Golden Sunset Mocktail",
    nameBn: "গোল্ডেন সানসেট মকটেইল",
    descriptionEn: "Zero-proof elixir — passionfruit, citrus cordial, saffron sparkle.",
    descriptionBn: "অ্যালকোহল-মুক্ত এলিক্সির — প্যাশনফ্রুট, সিট্রাস কর্ডিয়াল, জাফরান স্পার্কল।",
    price: 450,
    image: "/images/4fb39b179d75.webp",
    prepTime: 6,
    calories: 140,
    tags: ["vegetarian"],
    ingredientsEn: "Passionfruit, citrus, saffron, soda",
    ingredientsBn: "প্যাশনফ্রুট, সিট্রাস, জাফরান, সোডা",
    sortOrder: 3,
  }),
];

function offer(
  id: string,
  data: {
    titleEn: string;
    titleBn: string;
    descriptionEn: string;
    descriptionBn: string;
    discountPercent?: number;
    promoTextEn?: string;
    promoTextBn?: string;
    code?: string;
    image: string;
  }
): Offer {
  const validUntil = new Date();
  validUntil.setMonth(validUntil.getMonth() + 2); // demo offers stay valid
  return {
    id,
    isActive: true,
    discountPercent: data.discountPercent ?? null,
    promoTextEn: data.promoTextEn ?? null,
    promoTextBn: data.promoTextBn ?? null,
    code: data.code ?? null,
    validFrom: null,
    validUntil: validUntil.toISOString(),
    createdAt: "2025-01-15T10:00:00.000Z",
    ...data,
  };
}

export const DEMO_OFFERS: Offer[] = [
  offer("demo-offer-midweek", {
    titleEn: "Midweek Noir — 20% Off Main Courses",
    titleBn: "মিডউইক নোয়ার — মূল পদে ২০% ছাড়",
    descriptionEn:
      "Every Wednesday and Thursday, enjoy 20% off all main courses. The perfect excuse for an elegant midweek escape.",
    descriptionBn:
      "প্রতি বুধ ও বৃহস্পতিবার সব মূল পদে ২০% ছাড়। সপ্তাহের মাঝে কমনীয় ছুটির নিখুঁত অজুহাত।",
    discountPercent: 20,
    promoTextEn: "Dine Wed & Thu",
    promoTextBn: "বুধ ও বৃহস্পতিবার ডাইন",
    code: "NOIR20",
    image: "/images/ab57bc852bd0.jpg",
  }),
  offer("demo-offer-golden-hour", {
    titleEn: "Golden Hour Desserts",
    titleBn: "গোল্ডেন আওয়ার ডেজার্ট",
    descriptionEn:
      "Spend ৳3,000 or more and receive a complimentary chef's dessert for your table. Because every great evening ends in gold.",
    descriptionBn:
      "৳৩,০০০ বা তার বেশি খরচ করলে আপনার টেবিলের জন্য ফ্রি শেফের ডেজার্ট। কারণ প্রতিটি দারুণ সন্ধ্যা শেষ হয় সোনায়।",
    promoTextEn: "Complimentary dessert over ৳3,000",
    promoTextBn: "৳৩,০০০+ অর্ডারে ফ্রি ডেজার্ট",
    image: "/images/6fe09772a27e.jpg",
  }),
  offer("demo-offer-family", {
    titleEn: "Family Feast Friday — 15% Off",
    titleBn: "ফ্যামিলি ফিস্ট ফ্রাইডে — ১৫% ছাড়",
    descriptionEn:
      "Bring the whole family this Friday — 15% off the entire bill for tables of 5 or more guests.",
    descriptionBn:
      "এই শুক্রবার পুরো পরিবারকে নিয়ে আসুন — ৫ বা তার বেশি অতিথির টেবিলে সম্পূর্ণ বিলে ১৫% ছাড়।",
    discountPercent: 15,
    promoTextEn: "Tables of 5+ guests",
    promoTextBn: "৫+ অতিথির টেবিল",
    code: "FAMILY15",
    image: "/images/9983c535f04d.jpg",
  }),
  offer("demo-offer-sushi-sunday", {
    titleEn: "Sushi Sundays — 25% Off Platters",
    titleBn: "সুশি সানডে — প্ল্যাটারে ২৫% ছাড়",
    descriptionEn:
      "Every Sunday, all sushi & sashimi platters are 25% off. Ocean-fresh precision, golden prices.",
    descriptionBn:
      "প্রতি রবিবার সব সুশি ও সাশিমি প্ল্যাটারে ২৫% ছাড়। সমুদ্র-তাজা নিখুঁত স্বাদ, সোনালি দাম।",
    discountPercent: 25,
    promoTextEn: "Every Sunday",
    promoTextBn: "প্রতি রবিবার",
    image: "/images/9f031b0dd360.jpg",
  }),
];

export const DEMO_GALLERY: GalleryImage[] = [
  { id: "demo-gal-01", titleEn: "The Dining Hall", titleBn: "ডাইনিং হল", image: "/images/8c6786c4a50b.jpg", category: "interior", sortOrder: 1, isActive: true },
  { id: "demo-gal-02", titleEn: "Candlelit Evenings", titleBn: "মোমবাতিজ্বালা সন্ধ্যা", image: "/images/a35eb0c42da5.jpg", category: "interior", sortOrder: 2, isActive: true },
  { id: "demo-gal-03", titleEn: "The Marble Bar", titleBn: "মার্বেল বার", image: "/images/a631820902be.jpg", category: "interior", sortOrder: 3, isActive: true },
  { id: "demo-gal-04", titleEn: "Private Dining Room", titleBn: "প্রাইভেট ডাইনিং রুম", image: "/images/78906b43bef6.jpg", category: "interior", sortOrder: 4, isActive: true },
  { id: "demo-gal-05", titleEn: "Golden Accents", titleBn: "সোনালি আভা", image: "/images/be39e902cce9.jpg", category: "interior", sortOrder: 5, isActive: true },
  { id: "demo-gal-06", titleEn: "The Chef's Counter", titleBn: "শেফের কাউন্টার", image: "/images/36b151af3f0a.jpg", category: "team", sortOrder: 6, isActive: true },
  { id: "demo-gal-07", titleEn: "Our Culinary Team", titleBn: "আমাদের রন্ধনশিল্পী দল", image: "/images/38c09bb85b68.jpg", category: "team", sortOrder: 7, isActive: true },
  { id: "demo-gal-08", titleEn: "Plating in Silence", titleBn: "নীরবে প্লেটিং", image: "/images/8f8c91b0e89c.jpg", category: "team", sortOrder: 8, isActive: true },
  { id: "demo-gal-09", titleEn: "Char-Grilled Ribeye", titleBn: "চার-গ্রিলড রিবআই", image: "/images/b9417b2cacb3.jpg", category: "food", sortOrder: 9, isActive: true },
  { id: "demo-gal-10", titleEn: "Signature Sushi", titleBn: "সিগনেচার সুশি", image: "/images/5e7747e6c9b3.jpg", category: "food", sortOrder: 10, isActive: true },
  { id: "demo-gal-11", titleEn: "Dessert in Gold", titleBn: "সোনায় ডেজার্ট", image: "/images/8628ee947087.jpg", category: "food", sortOrder: 11, isActive: true },
  { id: "demo-gal-12", titleEn: "Evening Table Setting", titleBn: "সন্ধ্যার টেবিল সাজ", image: "/images/d1665805d691.jpg", category: "interior", sortOrder: 12, isActive: true },
  { id: "demo-gal-13", titleEn: "Wine & Candlelight", titleBn: "ওয়াইন ও মোমবাতি", image: "/images/db9ecf875c7b.jpg", category: "events", sortOrder: 13, isActive: true },
  { id: "demo-gal-14", titleEn: "Celebration Nights", titleBn: "উদযাপনের রাত", image: "/images/0815c20066d9.jpg", category: "events", sortOrder: 14, isActive: true },
  { id: "demo-gal-15", titleEn: "The Lounge Corner", titleBn: "লাউঞ্জ কর্নার", image: "/images/2bad1dd56e1e.jpg", category: "interior", sortOrder: 15, isActive: true },
];

function review(
  id: string,
  data: {
    customerName: string;
    email?: string;
    rating: number;
    title: string;
    comment: string;
    menuItemId?: string | null;
  }
): Review {
  const menuItem = data.menuItemId
    ? DEMO_MENU_ITEMS.find((m) => m.id === data.menuItemId) ?? null
    : null;
  return {
    id,
    isApproved: true,
    email: data.email ?? null,
    menuItem: menuItem
      ? { id: menuItem.id, nameEn: menuItem.nameEn, nameBn: menuItem.nameBn, image: menuItem.image }
      : null,
    createdAt: "2025-01-15T10:00:00.000Z",
    ...data,
    menuItemId: data.menuItemId ?? null,
  };
}

export const DEMO_REVIEWS: Review[] = [
  review("demo-rev-01", {
    customerName: "Ayesha Rahman",
    email: "ayesha.r@example.com",
    rating: 5,
    title: "Beyond every expectation",
    comment:
      "The ribeye was cooked to perfection and the candlelit ambiance is genuinely cinematic. Service felt personal from the moment we walked in. NOIRÉ is now our anniversary tradition.",
    menuItemId: "demo-item-ribeye",
  }),
  review("demo-rev-02", {
    customerName: "Tanvir Hasan",
    email: "tanvir.h@example.com",
    rating: 5,
    title: "Best fine dining in Dhaka",
    comment:
      "অসাধারণ পরিবেশ আর খাবার! Kacchi biryani with this level of elegance is rare. The staff explained every course beautifully.",
    menuItemId: "demo-item-biryani",
  }),
  review("demo-rev-03", {
    customerName: "Priya Chowdhury",
    rating: 5,
    title: "The lobster is a masterpiece",
    comment:
      "Butter-poached lobster literally melts. We booked the private room for my mother's birthday and the team decorated it with gold candles. Flawless evening.",
    menuItemId: "demo-item-lobster-tail",
  }),
  review("demo-rev-04", {
    customerName: "David Kim",
    rating: 4,
    title: "Excellent sushi, worth the price",
    comment:
      "The sashimi platter was impressively fresh for Dhaka. Slight wait between courses, but the quality more than compensates.",
    menuItemId: "demo-item-sashimi",
  }),
  review("demo-rev-05", {
    customerName: "Nusrat Jahan",
    rating: 5,
    title: "Chocolate fondant perfection",
    comment:
      "That molten center with gold leaf — pure theatre. The espresso martini paired beautifully. Dessert alone is worth the visit.",
    menuItemId: "demo-item-fondant",
  }),
  review("demo-rev-06", {
    customerName: "Imran Kabir",
    rating: 4,
    title: "Great business dinner spot",
    comment:
      "Quiet, elegant, and the staff respect conversation. The truffle tagliatelle is consistently excellent — my third visit this month.",
    menuItemId: "demo-item-tagliatelle",
  }),
  review("demo-rev-07", {
    customerName: "Farhana Ahmed",
    rating: 5,
    title: "A visual and culinary delight",
    comment:
      "Every plate looks like art and tastes even better. The salmon nigiri set with barrel-aged shoyu is a detail few places in Dhaka bother with.",
    menuItemId: "demo-item-nigiri",
  }),
  review("demo-rev-08", {
    customerName: "Mahmudul Karim",
    rating: 4,
    title: "Sunday sushi deal is unbeatable",
    comment:
      "25% off the platters on Sundays — we came twice this month. Fresh, generous and the service is warm without being intrusive.",
    menuItemId: "demo-item-dragon-maki",
  }),
  review("demo-rev-09", {
    customerName: "Shireen Akter",
    rating: 5,
    title: "Our go-to for celebrations",
    comment:
      "From reservation to the last dessert, everything is seamless. The crème brûlée caramel glass cracks like a dream.",
    menuItemId: "demo-item-brulee",
  }),
  review("demo-rev-10", {
    customerName: "Rafiq Islam",
    rating: 4,
    title: "Refined and consistent",
    comment:
      "The old fashioned with cherrywood mist is the best cocktail presentation in the city. Moderately priced for this caliber.",
    menuItemId: "demo-item-old-fashioned",
  }),
];

// ---------- Query helpers (mirror the real API query semantics) ----------

export function demoMenuItems(opts: {
  category?: string | null;
  search?: string | null;
  featured?: boolean;
  popular?: boolean;
  special?: boolean;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, opts.page || 1);
  const limit = Math.min(100, Math.max(1, opts.limit || 24));

  let items = DEMO_MENU_ITEMS.filter((m) => m.isAvailable);
  if (opts.category) {
    const cat = DEMO_CATEGORIES.find((c) => c.slug === opts.category);
    items = cat ? items.filter((m) => m.categoryId === cat.id) : [];
  }
  if (opts.featured) items = items.filter((m) => m.isFeatured);
  if (opts.popular) items = items.filter((m) => m.isPopular);
  if (opts.special) items = items.filter((m) => m.isChefsSpecial);
  if (opts.search) {
    const q = opts.search.toLowerCase();
    items = items.filter((m) =>
      [m.nameEn, m.nameBn, m.descriptionEn, m.descriptionBn]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }

  items = [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || (b.createdAt || "").localeCompare(a.createdAt || "")
  );
  const total = items.length;
  const start = (page - 1) * limit;
  return { items: items.slice(start, start + limit), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export function demoMenuItemDetail(id: string) {
  const itemRow = DEMO_MENU_ITEMS.find((m) => m.id === id);
  if (!itemRow) return null;
  const related = DEMO_MENU_ITEMS.filter(
    (m) => m.categoryId === itemRow.categoryId && m.id !== itemRow.id && m.isAvailable
  )
    .sort((a, b) => Number(b.isPopular) - Number(a.isPopular))
    .slice(0, 4);
  const reviews = DEMO_REVIEWS.filter((r) => r.menuItemId === id);
  return { item: itemRow, related, reviews };
}

export function demoReviews(page = 1, limit = 9) {
  page = Math.max(1, page);
  limit = Math.min(50, Math.max(1, limit));
  const reviews = [...DEMO_REVIEWS].sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );
  const total = reviews.length;
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let weighted = 0;
  for (const r of reviews) {
    distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    weighted += r.rating;
  }
  const avg = total > 0 ? Math.round((weighted / total) * 10) / 10 : 0;
  const start = (page - 1) * limit;
  return {
    reviews: reviews.slice(start, start + limit),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    stats: { avg, count: total, distribution },
  };
}

export function demoOffers() {
  const now = new Date();
  return DEMO_OFFERS.filter(
    (o) => o.isActive && (!o.validUntil || new Date(o.validUntil) >= now)
  );
}

/** Capacity mirrors the seeded floor plan (10 tables, combined 58 seats). */
export function demoAvailability(date: string) {
  const weekday = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][
    new Date(`${date}T12:00:00`).getDay()
  ];
  const hours = (JSON.parse(OPENING_HOURS_JSON) as Record<string, { open: string; close: string } | undefined>)[weekday];
  if (!hours) return { slots: [], closed: true };

  const toMin = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const totalCapacity = 58;
  const slots: { time: string; remaining: number; total: number }[] = [];
  const todayStr = new Date().toISOString().slice(0, 10);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  for (let t = toMin(hours.open); t + 60 <= toMin(hours.close); t += 60) {
    const time = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    if (date === todayStr && t <= nowMin + 30) continue;
    slots.push({ time, remaining: totalCapacity, total: totalCapacity });
  }
  return { slots, closed: false };
}
