/**
 * NOIRÉ — Demo seed script
 * Run:  bun run scripts/seed.ts
 * Idempotent: existing rows are kept; use --force to reseed menu/gallery/offers/reviews/orders.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const CDN = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt";
const IMG = {
  interior1: `${CDN}/8c6786c4a50b.jpg`,
  interior2: `${CDN}/a35eb0c42da5.jpg`,
  interior3: `${CDN}/0f9a1fbbde4f.jpg`,
  interior4: `${CDN}/a631820902be.jpg`,
  interior5: `${CDN}/78906b43bef6.jpg`,
  interior6: `${CDN}/be39e902cce9.jpg`,
  interior7: `${CDN}/2bad1dd56e1e.jpg`,
  interior8: `${CDN}/eec318fe49de.jpg`,
  table1: `${CDN}/d1665805d691.jpg`,
  table2: `${CDN}/db9ecf875c7b.jpg`,
  table3: `${CDN}/0815c20066d9.jpg`,
  table4: `${CDN}/ddc05bd9bd56.png`,
  table5: `${CDN}/8c702c5fca86.jpg`,
  chef1: `${CDN}/36b151af3f0a.jpg`,
  chef2: `${CDN}/38c09bb85b68.jpg`,
  chef3: `${CDN}/8f8c91b0e89c.jpg`,
  chef4: `${CDN}/18ad1922eb48.jpg`,
  cocktail1: `${CDN}/eef166c57615.jpg`,
  cocktail2: `${CDN}/e4f559bd9bb8.jpg`,
  cocktail3: `${CDN}/4fb39b179d75.webp`,
  salmon1: `${CDN}/66921bbae869.jpg`,
  salmon2: `${CDN}/914fba9f581b.jpg`,
  salmon3: `${CDN}/9b55cfdfd0ba.jpg`,
  biryani1: `${CDN}/a3ca2a065c85.jpg`,
  biryani2: `${CDN}/85a00889c0d3.jpg`,
  biryani3: `${CDN}/aaf3cc92abf5.jpg`,
  appetizer1: `${CDN}/7214a7cc0527.jpg`,
  appetizer2: `${CDN}/d809a1f8504f.jpg`,
  appetizer3: `${CDN}/f233d2184aa9.jpg`,
  appetizer4: `${CDN}/0411be8fffb1.jpg`,
  creme1: `${CDN}/5ee431a804ce.jpg`,
  creme2: `${CDN}/966b89eb6894.jpg`,
  creme3: `${CDN}/72040dadbfe3.jpg`,
  lobster1: `${CDN}/d1d54751ef44.jpg`,
  lobster2: `${CDN}/fd82fe70e957.jpg`,
  lobster3: `${CDN}/80645c6bbedf.jpg`,
  burger1: `${CDN}/71d2a114ce33.jpeg`,
  burger2: `${CDN}/9983c535f04d.jpg`,
  burger3: `${CDN}/4fe8b66ff58a.png`,
  tandoori1: `${CDN}/abf6f9b12200.jpg`,
  tandoori2: `${CDN}/be0526f8ad3a.jpg`,
  tandoori3: `${CDN}/297b8edea20a.jpg`,
  salad1: `${CDN}/8b977f360743.jpg`,
  salad2: `${CDN}/b67e2a9f01ea.jpg`,
  salad3: `${CDN}/de600019ddaa.jpg`,
  sushi1: `${CDN}/206379dce6b2.jpg`,
  sushi2: `${CDN}/933133b8d987.jpg`,
  sushi3: `${CDN}/5e7747e6c9b3.jpg`,
  sushi4: `${CDN}/9f031b0dd360.jpg`,
  pasta1: `${CDN}/a6af132aa45e.jpg`,
  pasta2: `${CDN}/10c26e22f4e8.jpg`,
  pasta3: `${CDN}/4cc79a07f7c4.jpg`,
  pasta4: `${CDN}/e809f87d1277.jpg`,
  dessert1: `${CDN}/97a32a0530d2.jpg`,
  dessert2: `${CDN}/e3d7992fd6c9.jpg`,
  dessert3: `${CDN}/8628ee947087.jpg`,
  dessert4: `${CDN}/6fe09772a27e.jpg`,
  steak1: `${CDN}/b9417b2cacb3.jpg`,
  steak2: `${CDN}/ab57bc852bd0.jpg`,
  steak3: `${CDN}/18cbe6c1c3b8.jpg`,
};

const force = process.argv.includes("--force");

const OPENING_HOURS = {
  monday: { open: "12:00", close: "23:00" },
  tuesday: { open: "12:00", close: "23:00" },
  wednesday: { open: "12:00", close: "23:00" },
  thursday: { open: "12:00", close: "23:30" },
  friday: { open: "12:00", close: "23:30" },
  saturday: { open: "12:00", close: "23:30" },
  sunday: { open: "12:00", close: "23:00" },
};

async function main() {
  console.log("★ NOIRÉ seed started");

  // ---------- Settings ----------
  const settingsData = {
    siteNameEn: "NOIRÉ",
    siteNameBn: "নোয়ারে",
    taglineEn: "Modern Dining",
    taglineBn: "আধুনিক ডাইনিং",
    phone: "+880 1712-345678",
    email: "hello@noire-dining.com",
    addressEn: "House 42, Road 11, Banani, Dhaka 1213, Bangladesh",
    addressBn: "বাড়ি ৪২, রোড ১১, বনানী, ঢাকা ১২১৩, বাংলাদেশ",
    openingHours: JSON.stringify(OPENING_HOURS),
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
    heroImage: IMG.interior2,
    aboutTitleEn: "The Art of Modern Dining",
    aboutTitleBn: "আধুনিক ডাইনিংয়ের শিল্প",
    aboutTextEn:
      "Established in 2015, NOIRÉ redefines luxury dining. Our chefs compose seasonal menus from the finest local and imported ingredients, paired with a curated cellar and served in an atmosphere of quiet, cinematic elegance.",
    aboutTextBn:
      "২০১৫ সালে প্রতিষ্ঠিত, নোয়ারে বিলাসবহুল ডাইনিংয়ের সংজ্ঞা নতুন করে লেখে। আমাদের শেফরা সেরা স্থানীয় ও আমদানিকৃত উপকরণ থেকে ঋতুভিত্তিক মেনু রচনা করেন, যা নির্বাচিত ওয়াইন এবং শান্ত, সিনেম্যাটিক কমনীয় পরিবেশে পরিবেশন করা হয়।",
    aboutImage: IMG.interior3,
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
  };
  await db.websiteSettings.upsert({
    where: { id: "main" },
    update: settingsData,
    create: { id: "main", ...settingsData },
  });
  console.log("✓ settings");

  // ---------- Admin users ----------
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Noire@Admin2024";
  const adminHash = await bcrypt.hash(adminPassword, 12);
  await db.adminUser.upsert({
    where: { email: "admin@noire.com" },
    update: { passwordHash: adminHash, isActive: true },
    create: {
      email: "admin@noire.com",
      passwordHash: adminHash,
      name: "Noiré Admin",
      role: "SUPER_ADMIN",
    },
  });
  const staffHash = await bcrypt.hash("Staff@Noire2024", 12);
  await db.adminUser.upsert({
    where: { email: "manager@noire.com" },
    update: {},
    create: {
      email: "manager@noire.com",
      passwordHash: staffHash,
      name: "Floor Manager",
      role: "ADMIN",
    },
  });
  console.log("✓ admin users (admin@noire.com / manager@noire.com)");

  // ---------- Categories ----------
  const categoriesData = [
    {
      slug: "starters",
      nameEn: "Starters",
      nameBn: "স্টার্টার",
      descriptionEn: "Openers that set the tone — delicate, crisp, unforgettable.",
      descriptionBn: "মুহূর্তের সূচনা — কোমল, মুচমুচে, অবিস্মরণীয়।",
      image: IMG.appetizer1,
      sortOrder: 1,
    },
    {
      slug: "main-courses",
      nameEn: "Main Courses",
      nameBn: "মূল পদ",
      descriptionEn: "Hearty signatures from grill, flame and pan.",
      descriptionBn: "গ্রিল, আগুন ও প্যান থেকে আসা বিলাসবহুল সিগনেচার পদ।",
      image: IMG.steak1,
      sortOrder: 2,
    },
    {
      slug: "signature",
      nameEn: "Chef's Signature",
      nameBn: "শেফের সিগনেচার",
      descriptionEn: "The plates our chef is famous for — rare, bold, exclusive.",
      descriptionBn: "যে পদগুলোর জন্য আমাদের শেফ বিখ্যাত — বিরল, সাহসী, একচেটিয়া।",
      image: IMG.lobster1,
      sortOrder: 3,
    },
    {
      slug: "sushi-seafood",
      nameEn: "Sushi & Seafood",
      nameBn: "সুশি ও সীফুড",
      descriptionEn: "Ocean-fresh precision — flown in, crafted daily.",
      descriptionBn: "সমুদ্র থেকে সরাসরি — প্রতিদিন তাজা, নিখুঁত শিল্পে তৈরি।",
      image: IMG.sushi1,
      sortOrder: 4,
    },
    {
      slug: "desserts",
      nameEn: "Desserts",
      nameBn: "ডেজার্ট",
      descriptionEn: "A sweet finale worth lingering over.",
      descriptionBn: "মিষ্টি সমাপ্তি, যা সময় থামিয়ে দেয়।",
      image: IMG.dessert1,
      sortOrder: 5,
    },
    {
      slug: "beverages",
      nameEn: "Beverages",
      nameBn: "পানীয়",
      descriptionEn: "Signature cocktails, zero-proof elixirs and rare pours.",
      descriptionBn: "সিগনেচার ককটেল, অ্যালকোহল-মুক্ত এলিক্সির ও বিরল পানীয়।",
      image: IMG.cocktail1,
      sortOrder: 6,
    },
  ];
  for (const c of categoriesData) {
    await db.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  const cats = await db.category.findMany();
  const catId = (slug: string) => cats.find((c) => c.slug === slug)!.id;
  console.log("✓ categories");

  // ---------- Menu items ----------
  const existingItems = await db.menuItem.count();
  if (existingItems > 0 && !force) {
    console.log("• menu items already exist — skipping (use --force to reseed)");
  } else if (existingItems > 0 && force) {
    await db.menuItem.deleteMany({});
  }

  const itemsData = [
    // Starters
    {
      nameEn: "Bruschetta Classica",
      nameBn: "ব্রুস্কেত্তা ক্লাসিকা",
      descriptionEn: "Charred sourdough, heirloom tomatoes, basil oil and aged balsamic pearls.",
      descriptionBn: "চার্ক করা সাওয়ারডো, হেরলুম টমেটো, বেসিল অয়েল ও এজড বালসামিক পার্লস।",
      price: 450, image: IMG.appetizer2, categoryId: catId("starters"), prepTime: 12, calories: 280,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Sourdough, tomatoes, basil, garlic, olive oil, balsamic",
      ingredientsBn: "সাওয়ারডো, টমেটো, বেসিল, রসুন, অলিভ অয়েল, বালসামিক",
      sortOrder: 1,
    },
    {
      nameEn: "Crispy Calamari Noir",
      nameBn: "ক্রিস্পি ক্যালামারি নোয়ার",
      descriptionEn: "Golden squid rings, smoked paprika aioli, charred lemon.",
      descriptionBn: "সোনালি স্কুইড রিংস, স্মোকড পাপরিকা আইওলি, চার্ক লেবু।",
      price: 650, image: IMG.appetizer3, categoryId: catId("starters"), prepTime: 15, calories: 420,
      isPopular: true, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["seafood"]),
      ingredientsEn: "Squid, panko, paprika aioli, lemon",
      ingredientsBn: "স্কুইড, পানকো, পাপরিকা আইওলি, লেবু",
      sortOrder: 2,
    },
    {
      nameEn: "Caesar Noiré Salad",
      nameBn: "সিজার নোয়ারে সালাদ",
      descriptionEn: "Charred romaine, parmesan crisp, white anchovy, black-garlic dressing.",
      descriptionBn: "চার্ক রোমাইন, পারমেসান ক্রিস্প, সাদা অ্যানকোভি, ব্ল্যাক-গার্লিক ড্রেসিং।",
      price: 550, image: IMG.salad1, categoryId: catId("starters"), prepTime: 10, calories: 310,
      isPopular: true, isFeatured: false, isChefsSpecial: false, tags: null,
      ingredientsEn: "Romaine, parmesan, anchovy, black garlic, croutons",
      ingredientsBn: "রোমাইন, পারমেসান, অ্যানকোভি, ব্ল্যাক গার্লিক, ক্রুটন",
      sortOrder: 3,
    },
    {
      nameEn: "Tandoori Skewers",
      nameBn: "তন্দুরি স্কিওয়ার্স",
      descriptionEn: "Charcoal-kissed chicken tikka, mint chutney, pickled onions.",
      descriptionBn: "কয়লার আঁচে রান্না চিকেন টিক্কা, পুদিনা চাটনি, আচারি পেঁয়াজ।",
      price: 590, image: IMG.tandoori1, categoryId: catId("starters"), prepTime: 18, calories: 390,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["spicy"]),
      ingredientsEn: "Chicken, yogurt marinade, tandoori spices, mint",
      ingredientsBn: "মুরগি, দই মেরিনেড, তন্দুরি মসলা, পুদিনা",
      sortOrder: 4,
    },
    // Main courses
    {
      nameEn: "Char-Grilled Ribeye",
      nameBn: "চার-গ্রিলড রিবআই",
      descriptionEn: "28-day aged ribeye, smoked bone marrow butter, truffle pommes purée.",
      descriptionBn: "২৮ দিন এজড রিবআই, স্মোকড বোন ম্যারো বাটার, ট্রাফল পোম পুরি।",
      price: 2850, discountedPrice: 2450, image: IMG.steak2, categoryId: catId("main-courses"),
      prepTime: 25, calories: 880, isPopular: true, isFeatured: true, isChefsSpecial: false, tags: null,
      ingredientsEn: "Ribeye, bone marrow, truffle, potato, thyme",
      ingredientsBn: "রিবআই, বোন ম্যারো, ট্রাফল, আলু, থাইম",
      sortOrder: 1,
    },
    {
      nameEn: "Truffle Tagliatelle",
      nameBn: "ট্রাফল তাইয়াতেলে",
      descriptionEn: "Hand-cut pasta, black truffle cream, 24-month parmesan.",
      descriptionBn: "হাতে কাটা পাস্তা, ব্ল্যাক ট্রাফল ক্রিম, ২৪ মাসের পারমেসান।",
      price: 1250, image: IMG.pasta1, categoryId: catId("main-courses"), prepTime: 20, calories: 640,
      isPopular: true, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Tagliatelle, black truffle, cream, parmesan",
      ingredientsBn: "তাইয়াতেলে, ব্ল্যাক ট্রাফল, ক্রিম, পারমেসান",
      sortOrder: 2,
    },
    {
      nameEn: "Herb-Crusted Salmon",
      nameBn: "হার্ব-ক্রাস্টেড স্যামন",
      descriptionEn: "Norwegian salmon, dill-mustard crust, champagne beurre blanc, asparagus.",
      descriptionBn: "নরওয়েজিয়ান স্যামন, ডিল-মাস্টার্ড ক্রাস্ট, শ্যাম্পেন বোর ব্লাং, অ্যাসপারাগাস।",
      price: 1650, image: IMG.salmon1, categoryId: catId("main-courses"), prepTime: 22, calories: 560,
      isPopular: false, isFeatured: true, isChefsSpecial: false, tags: JSON.stringify(["seafood"]),
      ingredientsEn: "Salmon, dill, mustard, butter, asparagus",
      ingredientsBn: "স্যামন, ডিল, মাস্টার্ড, বাটার, অ্যাসপারাগাস",
      sortOrder: 3,
    },
    {
      nameEn: "Noiré Signature Burger",
      nameBn: "নোয়ারে সিগনেচার বার্গার",
      descriptionEn: "Wagyu-blend patty, aged cheddar, black-garlic aioli, brioche, truffle fries.",
      descriptionBn: "ওয়াগিউ-ব্লেন্ড প্যাটি, এজড চেডার, ব্ল্যাক-গার্লিক আইওলি, ব্রিওশ, ট্রাফল ফ্রাইজ।",
      price: 890, discountedPrice: 750, image: IMG.burger1, categoryId: catId("main-courses"),
      prepTime: 18, calories: 790, isPopular: true, isFeatured: false, isChefsSpecial: false, tags: null,
      ingredientsEn: "Wagyu beef, cheddar, brioche, truffle fries",
      ingredientsBn: "ওয়াগিউ বিফ, চেডার, ব্রিওশ, ট্রাফল ফ্রাইজ",
      sortOrder: 4,
    },
    {
      nameEn: "Royal Kacchi Biryani",
      nameBn: "রয়্যাল কাচ্চি বিরিয়ানি",
      descriptionEn: "Aged basmati, slow-cooked mutton, saffron, kewra — our heritage recipe.",
      descriptionBn: "এজড বাসমতী, ধীর আঁচে রান্না খাসির মাংস, জাফরান, কেওড়া — আমাদের ঐতিহ্যবাহী রেসিপি।",
      price: 950, image: IMG.biryani1, categoryId: catId("main-courses"), prepTime: 35, calories: 720,
      isPopular: true, isFeatured: false, isChefsSpecial: true, tags: JSON.stringify(["spicy"]),
      ingredientsEn: "Basmati rice, mutton, saffron, kewra, spices",
      ingredientsBn: "বাসমতী চাল, খাসির মাংস, জাফরান, কেওড়া, মসলা",
      sortOrder: 5,
    },
    {
      nameEn: "Garden Risotto Verde",
      nameBn: "গার্ডেন রিসোত্তো ভার্দে",
      descriptionEn: "Carnaroli rice, wild mushrooms, pea velouté, pecorino snow.",
      descriptionBn: "কারনারোলি চাল, বুনো মাশরুম, মটর ভেলুতে, পেকোরিনো স্নো।",
      price: 1100, image: IMG.pasta2, categoryId: catId("main-courses"), prepTime: 24, calories: 520,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Carnaroli rice, mushrooms, peas, pecorino",
      ingredientsBn: "কারনারোলি চাল, মাশরুম, মটর, পেকোরিনো",
      sortOrder: 6,
    },
    // Signature
    {
      nameEn: "Butter-Poached Lobster Tail",
      nameBn: "বাটার-পোচড লবস্টার টেইল",
      descriptionEn: "Maine lobster, saffron beurre monté, caviar pearls, charred lime.",
      descriptionBn: "মেইন লবস্টার, জাফরান বোর মঁতে, ক্যাভিয়ার পার্লস, চার্ক লাইম।",
      price: 3200, image: IMG.lobster1, categoryId: catId("signature"), prepTime: 28, calories: 480,
      isPopular: true, isFeatured: true, isChefsSpecial: true, tags: JSON.stringify(["signature", "seafood"]),
      ingredientsEn: "Lobster, saffron butter, caviar, lime",
      ingredientsBn: "লবস্টার, জাফরান বাটার, ক্যাভিয়ার, লাইম",
      sortOrder: 1,
    },
    {
      nameEn: "Wagyu Rossini",
      nameBn: "ওয়াগিউ রোসিনি",
      descriptionEn: "A5 wagyu medallion, seared foie gras, Madeira reduction, truffle shard.",
      descriptionBn: "A5 ওয়াগিউ মেডেলিয়ন, সিয়ারড ফোয়া গ্রা, মাদেইরা রিডাকশন, ট্রাফল শার্ড।",
      price: 4500, image: IMG.steak3, categoryId: catId("signature"), prepTime: 30, calories: 940,
      isPopular: false, isFeatured: false, isChefsSpecial: true, tags: JSON.stringify(["signature"]),
      ingredientsEn: "A5 Wagyu, foie gras, Madeira, truffle",
      ingredientsBn: "A5 ওয়াগিউ, ফোয়া গ্রা, মাদেইরা, ট্রাফল",
      sortOrder: 2,
    },
    {
      nameEn: "Grilled Lobster Noiré",
      nameBn: "গ্রিলড লবস্টার নোয়ারে",
      descriptionEn: "Whole lobster, blackened butter, smoked chili glaze, herb salad.",
      descriptionBn: "সম্পূর্ণ লবস্টার, ব্ল্যাকেনড বাটার, স্মোকড চিলি গ্লেজ, ভেষজ সালাদ।",
      price: 3400, discountedPrice: 2999, image: IMG.lobster2, categoryId: catId("signature"),
      prepTime: 30, calories: 520, isPopular: false, isFeatured: true, isChefsSpecial: true,
      tags: JSON.stringify(["signature", "spicy"]),
      ingredientsEn: "Lobster, butter, chili glaze, herbs",
      ingredientsBn: "লবস্টার, বাটার, চিলি গ্লেজ, ভেষজ",
      sortOrder: 3,
    },
    // Sushi & Seafood
    {
      nameEn: "Dragon Maki Roll",
      nameBn: "ড্রাগন মাকি রোল",
      descriptionEn: "Eel, cucumber, avocado ribbon, torched salmon, unagi glaze.",
      descriptionBn: "ইল, শসা, অ্যাভোকাডো রিবন, টর্চড স্যামন, উনাগি গ্লেজ।",
      price: 1150, image: IMG.sushi2, categoryId: catId("sushi-seafood"), prepTime: 20, calories: 460,
      isPopular: true, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["seafood"]),
      ingredientsEn: "Eel, avocado, salmon, sushi rice, nori",
      ingredientsBn: "ইল, অ্যাভোকাডো, স্যামন, সুশি চাল, নোরি",
      sortOrder: 1,
    },
    {
      nameEn: "Sashimi Prestige Platter",
      nameBn: "সাশিমি প্রেস্টিজ প্ল্যাটার",
      descriptionEn: "Chef's daily selection — bluefin tuna, hamachi, salmon, scallop.",
      descriptionBn: "শেফের দৈনিক নির্বাচন — ব্লুফিন টুনা, হামাচি, স্যামন, স্ক্যালপ।",
      price: 2200, image: IMG.sushi1, categoryId: catId("sushi-seafood"), prepTime: 25, calories: 380,
      isPopular: false, isFeatured: true, isChefsSpecial: false, tags: JSON.stringify(["seafood", "signature"]),
      ingredientsEn: "Bluefin tuna, hamachi, salmon, scallop",
      ingredientsBn: "ব্লুফিন টুনা, হামাচি, স্যামন, স্ক্যালপ",
      sortOrder: 2,
    },
    {
      nameEn: "Salmon Nigiri Set",
      nameBn: "স্যামন নিগিরি সেট",
      descriptionEn: "Six pieces of hand-pressed nigiri, fresh wasabi, barrel-aged shoyu.",
      descriptionBn: "হাতে চাপা ছয় পিস নিগিরি, তাজা ওয়াসাবি, ব্যারেল-এজড শোয়ু।",
      price: 980, image: IMG.salmon2, categoryId: catId("sushi-seafood"), prepTime: 15, calories: 320,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["seafood"]),
      ingredientsEn: "Salmon, sushi rice, wasabi, shoyu",
      ingredientsBn: "স্যামন, সুশি চাল, ওয়াসাবি, শোয়ু",
      sortOrder: 3,
    },
    // Desserts
    {
      nameEn: "Noiré Chocolate Fondant",
      nameBn: "নোয়ারে চকলেট ফন্ডান্ট",
      descriptionEn: "70% Valrhona molten center, gold leaf, vanilla bean gelato.",
      descriptionBn: "৭০% ভালরোনা মলটেন সেন্টার, গোল্ড লিফ, ভ্যানিলা বিন জেলাতো।",
      price: 680, image: IMG.dessert1, categoryId: catId("desserts"), prepTime: 14, calories: 540,
      isPopular: true, isFeatured: false, isChefsSpecial: true, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Valrhona chocolate, butter, egg, vanilla gelato",
      ingredientsBn: "ভালরোনা চকলেট, বাটার, ডিম, ভ্যানিলা জেলাতো",
      sortOrder: 1,
    },
    {
      nameEn: "Classic Crème Brûlée",
      nameBn: "ক্লাসিক ক্রিম ব্রুলে",
      descriptionEn: "Tahitian vanilla custard, torched caramel glass, macerated berries.",
      descriptionBn: "তাহিতিয়ান ভ্যানিলা কাস্টার্ড, টর্চড ক্যারামেল গ্লাস, ম্যাসারেটেড বেরি।",
      price: 550, image: IMG.creme1, categoryId: catId("desserts"), prepTime: 12, calories: 420,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Cream, vanilla, egg yolk, sugar, berries",
      ingredientsBn: "ক্রিম, ভ্যানিলা, ডিমের কুসুম, চিনি, বেরি",
      sortOrder: 2,
    },
    {
      nameEn: "Berry Velvet Noir",
      nameBn: "বেরি ভেলভেট নোয়ার",
      descriptionEn: "Dark chocolate velvet cake, blackberry coulis, cocoa nib crumble.",
      descriptionBn: "ডার্ক চকলেট ভেলভেট কেক, ব্ল্যাকবেরি কুলি, কোকো নিব ক্রাম্বল।",
      price: 620, image: IMG.dessert2, categoryId: catId("desserts"), prepTime: 10, calories: 490,
      isPopular: false, isFeatured: true, isChefsSpecial: false, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Dark chocolate, blackberry, cocoa nib, cream",
      ingredientsBn: "ডার্ক চকলেট, ব্ল্যাকবেরি, কোকো নিব, ক্রিম",
      sortOrder: 3,
    },
    // Beverages
    {
      nameEn: "Smoked Noiré Old Fashioned",
      nameBn: "স্মোকড নোয়ারে ওল্ড ফ্যাশনড",
      descriptionEn: "Oak-smoked bourbon, demerara, orange oil, cherrywood mist.",
      descriptionBn: "ওক-স্মোকড বারবন, ডেমেরারা, অরেঞ্জ অয়েল, চেরিউড মিস্ট।",
      price: 750, image: IMG.cocktail1, categoryId: catId("beverages"), prepTime: 8, calories: 180,
      isPopular: true, isFeatured: false, isChefsSpecial: true, tags: JSON.stringify(["signature"]),
      ingredientsEn: "Bourbon, demerara sugar, bitters, orange",
      ingredientsBn: "বারবন, ডেমেরারা চিনি, বিটার, কমলা",
      sortOrder: 1,
    },
    {
      nameEn: "Velvet Espresso Martini",
      nameBn: "ভেলভেট এসপ্রেসো মার্টিনি",
      descriptionEn: "Single-origin espresso, coffee liqueur, vanilla caviar foam.",
      descriptionBn: "সিঙ্গেল-অরিজিন এসপ্রেসো, কফি লিকার, ভ্যানিলা ক্যাভিয়ার ফোম।",
      price: 720, image: IMG.cocktail2, categoryId: catId("beverages"), prepTime: 7, calories: 210,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: null,
      ingredientsEn: "Espresso, coffee liqueur, vodka, vanilla",
      ingredientsBn: "এসপ্রেসো, কফি লিকার, ভোদকা, ভ্যানিলা",
      sortOrder: 2,
    },
    {
      nameEn: "Golden Sunset Mocktail",
      nameBn: "গোল্ডেন সানসেট মকটেইল",
      descriptionEn: "Zero-proof elixir — passionfruit, citrus cordial, saffron sparkle.",
      descriptionBn: "অ্যালকোহল-মুক্ত এলিক্সির — প্যাশনফ্রুট, সিট্রাস কর্ডিয়াল, জাফরান স্পার্কল।",
      price: 450, image: IMG.cocktail3, categoryId: catId("beverages"), prepTime: 6, calories: 140,
      isPopular: false, isFeatured: false, isChefsSpecial: false, tags: JSON.stringify(["vegetarian"]),
      ingredientsEn: "Passionfruit, citrus, saffron, soda",
      ingredientsBn: "প্যাশনফ্রুট, সিট্রাস, জাফরান, সোডা",
      sortOrder: 3,
    },
  ];

  if (existingItems === 0 || force) {
    for (const it of itemsData) {
      await db.menuItem.create({ data: it });
    }
    console.log(`✓ menu items (${itemsData.length})`);
  }
  const menuItems = await db.menuItem.findMany();
  const itemByName = (n: string) => menuItems.find((m) => m.nameEn === n)!;

  // ---------- Tables ----------
  const tablesCount = await db.table.count();
  if (tablesCount === 0) {
    const tableRows = [
      { name: "T1", capacity: 2, location: "Window" },
      { name: "T2", capacity: 2, location: "Window" },
      { name: "T3", capacity: 4, location: "Main Hall" },
      { name: "T4", capacity: 4, location: "Main Hall" },
      { name: "T5", capacity: 4, location: "Terrace" },
      { name: "T6", capacity: 6, location: "Main Hall" },
      { name: "T7", capacity: 6, location: "Terrace" },
      { name: "T8", capacity: 8, location: "Private" },
      { name: "T9", capacity: 10, location: "Private" },
      { name: "T10", capacity: 12, location: "Private" },
    ];
    for (const t of tableRows) await db.table.create({ data: t });
    console.log(`✓ tables (${tableRows.length})`);
  } else {
    console.log("• tables already exist — skipping");
  }

  // ---------- Offers ----------
  if ((await db.offer.count()) === 0) {
    const validUntil = new Date();
    validUntil.setMonth(validUntil.getMonth() + 2);
    await db.offer.createMany({
      data: [
        {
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
          image: IMG.steak2,
          validUntil,
        },
        {
          titleEn: "Golden Hour Desserts",
          titleBn: "গোল্ডেন আওয়ার ডেজার্ট",
          descriptionEn:
            "Spend ৳3,000 or more and receive a complimentary chef's dessert for your table. Because every great evening ends in gold.",
          descriptionBn:
            "৳৩,০০০ বা তার বেশি খরচ করলে আপনার টেবিলের জন্য ফ্রি শেফের ডেজার্ট। কারণ প্রতিটি দারুণ সন্ধ্যা শেষ হয় সোনায়।",
          promoTextEn: "Complimentary dessert over ৳3,000",
          promoTextBn: "৳৩,০০০+ অর্ডারে ফ্রি ডেজার্ট",
          image: IMG.dessert4,
          validUntil,
        },
        {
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
          image: IMG.burger2,
          validUntil,
        },
        {
          titleEn: "Sushi Sundays — 25% Off Platters",
          titleBn: "সুশি সানডে — প্ল্যাটারে ২৫% ছাড়",
          descriptionEn:
            "Every Sunday, all sushi & sashimi platters are 25% off. Ocean-fresh precision, golden prices.",
          descriptionBn:
            "প্রতি রবিবার সব সুশি ও সাশিমি প্ল্যাটারে ২৫% ছাড়। সমুদ্র-তাজা নিখুঁত স্বাদ, সোনালি দাম।",
          discountPercent: 25,
          promoTextEn: "Every Sunday",
          promoTextBn: "প্রতি রবিবার",
          image: IMG.sushi4,
          validUntil,
        },
      ],
    });
    console.log("✓ offers (4)");
  }

  // ---------- Gallery ----------
  if ((await db.gallery.count()) === 0) {
    const galleryRows: {
      titleEn: string; titleBn: string; image: string; category: string; sortOrder: number;
    }[] = [
      { titleEn: "The Dining Hall", titleBn: "ডাইনিং হল", image: IMG.interior1, category: "interior", sortOrder: 1 },
      { titleEn: "Candlelit Evenings", titleBn: "মোমবাতিজ্বালা সন্ধ্যা", image: IMG.interior2, category: "interior", sortOrder: 2 },
      { titleEn: "The Marble Bar", titleBn: "মার্বেল বার", image: IMG.interior4, category: "interior", sortOrder: 3 },
      { titleEn: "Private Dining Room", titleBn: "প্রাইভেট ডাইনিং রুম", image: IMG.interior5, category: "interior", sortOrder: 4 },
      { titleEn: "Golden Accents", titleBn: "সোনালি আভা", image: IMG.interior6, category: "interior", sortOrder: 5 },
      { titleEn: "The Chef's Counter", titleBn: "শেফের কাউন্টার", image: IMG.chef1, category: "team", sortOrder: 6 },
      { titleEn: "Our Culinary Team", titleBn: "আমাদের রন্ধনশিল্পী দল", image: IMG.chef2, category: "team", sortOrder: 7 },
      { titleEn: "Plating in Silence", titleBn: "নীরবে প্লেটিং", image: IMG.chef3, category: "team", sortOrder: 8 },
      { titleEn: "Char-Grilled Ribeye", titleBn: "চার-গ্রিলড রিবআই", image: IMG.steak1, category: "food", sortOrder: 9 },
      { titleEn: "Signature Sushi", titleBn: "সিগনেচার সুশি", image: IMG.sushi3, category: "food", sortOrder: 10 },
      { titleEn: "Dessert in Gold", titleBn: "সোনায় ডেজার্ট", image: IMG.dessert3, category: "food", sortOrder: 11 },
      { titleEn: "Evening Table Setting", titleBn: "সন্ধ্যার টেবিল সাজ", image: IMG.table1, category: "interior", sortOrder: 12 },
      { titleEn: "Wine & Candlelight", titleBn: "ওয়াইন ও মোমবাতি", image: IMG.table2, category: "events", sortOrder: 13 },
      { titleEn: "Celebration Nights", titleBn: "উদযাপনের রাত", image: IMG.table3, category: "events", sortOrder: 14 },
      { titleEn: "The Lounge Corner", titleBn: "লাউঞ্জ কর্নার", image: IMG.interior7, category: "interior", sortOrder: 15 },
    ];
    await db.gallery.createMany({ data: galleryRows });
    console.log(`✓ gallery (${galleryRows.length})`);
  }

  // ---------- Reviews ----------
  if ((await db.review.count()) === 0) {
    const reviewRows = [
      {
        customerName: "Ayesha Rahman",
        email: "ayesha.r@example.com",
        rating: 5,
        title: "Beyond every expectation",
        comment:
          "The ribeye was cooked to perfection and the candlelit ambiance is genuinely cinematic. Service felt personal from the moment we walked in. NOIRÉ is now our anniversary tradition.",
        menuItemId: itemByName("Char-Grilled Ribeye")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Tanvir Hasan",
        email: "tanvir.h@example.com",
        rating: 5,
        title: "Best fine dining in Dhaka",
        comment:
          "অসাধারণ পরিবেশ আর খাবার! Kacchi biryani with this level of elegance is rare. The staff explained every course beautifully.",
        menuItemId: itemByName("Royal Kacchi Biryani")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Priya Chowdhury",
        rating: 5,
        title: "The lobster is a masterpiece",
        comment:
          "Butter-poached lobster literally melts. We booked the private room for my mother's birthday and the team decorated it with gold candles. Flawless evening.",
        menuItemId: itemByName("Butter-Poached Lobster Tail")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "David Kim",
        rating: 4,
        title: "Excellent sushi, worth the price",
        comment:
          "The sashimi platter was impressively fresh for Dhaka. Slight wait between courses, but the quality more than compensates.",
        menuItemId: itemByName("Sashimi Prestige Platter")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Nusrat Jahan",
        rating: 5,
        title: "Chocolate fondant perfection",
        comment:
          "That molten center with gold leaf — pure theatre. The espresso martini paired beautifully. Dessert alone is worth the visit.",
        menuItemId: itemByName("Noiré Chocolate Fondant")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Imran Kabir",
        rating: 4,
        title: "Great business dinner spot",
        comment:
          "Quiet, elegant, and the staff respect conversation. The truffle tagliatelle is consistently excellent — my third visit this month.",
        menuItemId: itemByName("Truffle Tagliatelle")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Farhana Ahmed",
        rating: 5,
        title: "A visual and culinary delight",
        comment:
          "Every plate looks like art and tastes even better. The salmon nigiri set with barrel-aged shoyu is a detail few places in Dhaka bother with.",
        menuItemId: itemByName("Salmon Nigiri Set")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Mahmudul Karim",
        rating: 4,
        title: "Sunday sushi deal is unbeatable",
        comment:
          "25% off the platters on Sundays — we came twice this month. Fresh, generous and the service is warm without being intrusive.",
        menuItemId: itemByName("Dragon Maki Roll")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Shireen Akter",
        rating: 5,
        title: "Our go-to for celebrations",
        comment:
          "From reservation to the last dessert, everything is seamless. The crème brûlée caramel glass cracks like a dream.",
        menuItemId: itemByName("Classic Crème Brûlée")?.id ?? null,
        isApproved: true,
      },
      {
        customerName: "Rafiq Islam",
        rating: 4,
        title: "Refined and consistent",
        comment:
          "The old fashioned with cherrywood mist is the best cocktail presentation in the city. Moderately priced for this caliber.",
        menuItemId: itemByName("Smoked Noiré Old Fashioned")?.id ?? null,
        isApproved: true,
      },
    ];
    await db.review.createMany({ data: reviewRows });
    console.log(`✓ reviews (${reviewRows.length})`);
  }

  // ---------- Demo orders & reservations (activity for dashboard) ----------
  if ((await db.order.count()) === 0) {
    const now = new Date();
    const daysAgo = (n: number, h = 12) => {
      const d = new Date(now);
      d.setDate(d.getDate() - n);
      d.setHours(h, 0, 0, 0);
      return d;
    };
    const dateStr = (d: Date) => d.toISOString().slice(0, 10);
    const timeStr = "19:00";

    const customersSeed = [
      { name: "Ayesha Rahman", phone: "+880 1711-111111", email: "ayesha.r@example.com", address: "House 12, Road 5, Dhanmondi, Dhaka" },
      { name: "Tanvir Hasan", phone: "+880 1811-222222", email: "tanvir.h@example.com", address: "Flat 7B, Tower 2, Gulshan 2, Dhaka" },
      { name: "Priya Chowdhury", phone: "+880 1911-333333", email: "priya.c@example.com", address: "House 90, Road 15, Banani, Dhaka" },
      { name: "David Kim", phone: "+880 1611-444444", address: "Apt 3C, Lakeview, Baridhara, Dhaka" },
    ];

    const customerIds: Record<string, string> = {};
    for (const c of customersSeed) {
      const cust = await db.customer.upsert({
        where: { phone: c.phone },
        update: {},
        create: c,
      });
      customerIds[c.phone] = cust.id;
    }

    const orderSeed = [
      {
        orderNumber: "NOIR-O-DEMO01", customer: customersSeed[0], status: "DELIVERED", paymentMethod: "COD" as const,
        paymentStatus: "PAID", createdAt: daysAgo(5, 13),
        items: [{ name: "Char-Grilled Ribeye", qty: 2 }, { name: "Classic Crème Brûlée", qty: 2 }],
      },
      {
        orderNumber: "NOIR-O-DEMO02", customer: customersSeed[1], status: "DELIVERED", paymentMethod: "COD" as const,
        paymentStatus: "PAID", createdAt: daysAgo(3, 19),
        items: [{ name: "Royal Kacchi Biryani", qty: 3 }, { name: "Tandoori Skewers", qty: 1 }],
      },
      {
        orderNumber: "NOIR-O-DEMO03", customer: customersSeed[2], status: "DELIVERED", paymentMethod: "COD" as const,
        paymentStatus: "PAID", createdAt: daysAgo(1, 20),
        items: [{ name: "Sashimi Prestige Platter", qty: 1 }, { name: "Dragon Maki Roll", qty: 1 }, { name: "Golden Sunset Mocktail", qty: 2 }],
      },
      {
        orderNumber: "NOIR-O-DEMO04", customer: customersSeed[3], status: "CONFIRMED", paymentMethod: "COD" as const,
        paymentStatus: "PENDING", createdAt: daysAgo(0, 11),
        items: [{ name: "Noiré Signature Burger", qty: 2 }, { name: "Truffle Tagliatelle", qty: 1 }],
      },
      {
        orderNumber: "NOIR-O-DEMO05", customer: customersSeed[0], status: "PENDING", paymentMethod: "COD" as const,
        paymentStatus: "PENDING", createdAt: daysAgo(0, 13),
        items: [{ name: "Wagyu Rossini", qty: 1 }, { name: "Smoked Noiré Old Fashioned", qty: 2 }],
      },
    ];

    for (const o of orderSeed) {
      const lines = o.items.map((li) => {
        const item = itemByName(li.name);
        const unit = item.discountedPrice ?? item.price;
        return {
          menuItemId: item.id,
          nameEn: item.nameEn,
          nameBn: item.nameBn,
          image: item.image,
          price: unit,
          quantity: li.qty,
        };
      });
      const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
      const deliveryFee = 80;
      const total = subtotal + deliveryFee;
      await db.order.create({
        data: {
          orderNumber: o.orderNumber,
          customerId: customerIds[o.customer.phone],
          customerName: o.customer.name,
          customerPhone: o.customer.phone,
          customerEmail: o.customer.email ?? null,
          deliveryAddress: o.customer.address,
          subtotal,
          deliveryFee,
          discount: 0,
          total,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          status: o.status,
          createdAt: o.createdAt,
          items: { create: lines },
        },
      });
    }
    console.log(`✓ demo orders (${orderSeed.length})`);

    // Reservations for today
    const today = dateStr(now);
    const tomorrow = dateStr(new Date(now.getTime() + 86400000));
    const tables = await db.table.findMany({ orderBy: { capacity: "asc" } });
    const tableFor = (minCap: number, usedIds: string[]) =>
      tables.find((t) => t.capacity >= minCap && !usedIds.includes(t.id))?.id ?? null;

    const used: string[] = [];
    const reservationSeed = [
      { name: "Ayesha Rahman", phone: customersSeed[0].phone, email: customersSeed[0].email, date: today, time: "19:00", guests: 2, status: "CONFIRMED", requests: "Window seat if possible", cap: 2 },
      { name: "Imran Kabir", phone: "+880 1511-555555", email: "imran.k@example.com", date: today, time: "20:00", guests: 4, status: "PENDING", requests: "It's our anniversary — something special?", cap: 4 },
      { name: "Farhana Ahmed", phone: "+880 1611-666666", date: tomorrow, time: "19:00", guests: 6, status: "PENDING", requests: "One high chair needed", cap: 6 },
      { name: "David Kim", phone: customersSeed[3].phone, date: today, time: "21:00", guests: 2, status: "COMPLETED", requests: null, cap: 2 },
    ];
    for (const r of reservationSeed) {
      const tId = tableFor(r.cap, used);
      if (tId) used.push(tId);
      await db.customer.upsert({
        where: { phone: r.phone },
        update: {},
        create: { name: r.name, phone: r.phone, email: r.email ?? null },
      });
      const cust = await db.customer.findUnique({ where: { phone: r.phone } });
      await db.reservation.create({
        data: {
          reservationNumber: `NOIR-R-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          customerId: cust?.id ?? null,
          name: r.name,
          phone: r.phone,
          email: r.email ?? null,
          date: r.date,
          time: r.time,
          guests: r.guests,
          tableId: tId,
          specialRequests: r.requests,
          status: r.status,
        },
      });
    }
    console.log(`✓ demo reservations (${reservationSeed.length})`);

    await db.activityLog.createMany({
      data: [
        { adminEmail: "admin@noire.com", action: "SEED", details: "Demo data seeded into database" },
        { adminEmail: "admin@noire.com", action: "CREATE_MENU_ITEM", details: "Seeded 22 signature dishes" },
        { adminEmail: "admin@noire.com", action: "UPDATE_SETTINGS", details: "Configured hero, hours and contact" },
      ],
    });
  }

  console.log("★ NOIRÉ seed complete — sign in at #/admin with admin@noire.com");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
