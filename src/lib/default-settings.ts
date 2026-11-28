// NOIRÉ — Client-safe default settings.
//
// Used as a last-resort fallback by the frontend when the settings API is
// unreachable, so the site always renders its hero imagery and contact info
// instead of an empty screen. Values mirror the seeded demo settings.

import type { Settings } from "./types";

export const DEFAULT_SETTINGS: Settings = {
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
  openingHours: JSON.stringify({
    monday: { open: "12:00", close: "23:00" },
    tuesday: { open: "12:00", close: "23:00" },
    wednesday: { open: "12:00", close: "23:00" },
    thursday: { open: "12:00", close: "23:30" },
    friday: { open: "12:00", close: "23:30" },
    saturday: { open: "12:00", close: "23:30" },
    sunday: { open: "12:00", close: "23:00" },
  }),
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
