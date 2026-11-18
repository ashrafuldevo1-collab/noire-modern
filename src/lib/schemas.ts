import "server-only";
import { z } from "zod";

// ---------- Menu Item ----------
export const menuItemCreateSchema = z.object({
  nameEn: z.string().trim().min(1).max(120),
  nameBn: z.string().trim().min(1).max(120),
  descriptionEn: z.string().trim().min(1).max(2000),
  descriptionBn: z.string().trim().min(1).max(2000),
  price: z.number().positive().max(1_000_000),
  discountedPrice: z.number().positive().max(1_000_000).nullable().optional(),
  image: z.string().trim().min(1).max(1000),
  categoryId: z.string().min(1),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  isChefsSpecial: z.boolean().optional(),
  prepTime: z.number().int().min(1).max(300).optional(),
  calories: z.number().int().min(0).max(5000).nullable().optional(),
  ingredientsEn: z.string().max(1500).nullable().optional(),
  ingredientsBn: z.string().max(1500).nullable().optional(),
  tags: z.string().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

// ---------- Category ----------
export const categoryCreateSchema = z.object({
  nameEn: z.string().trim().min(1).max(80),
  nameBn: z.string().trim().min(1).max(80),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and dashes"),
  descriptionEn: z.string().max(500).nullable().optional(),
  descriptionBn: z.string().max(500).nullable().optional(),
  image: z.string().max(1000).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

// ---------- Table ----------
export const tableCreateSchema = z.object({
  name: z.string().trim().min(1).max(60),
  capacity: z.number().int().min(1).max(40),
  location: z.string().max(60).nullable().optional(),
  isActive: z.boolean().optional(),
});

// ---------- Offer ----------
export const offerCreateSchema = z.object({
  titleEn: z.string().trim().min(1).max(120),
  titleBn: z.string().trim().min(1).max(120),
  descriptionEn: z.string().trim().min(1).max(1500),
  descriptionBn: z.string().trim().min(1).max(1500),
  discountPercent: z.number().int().min(1).max(100).nullable().optional(),
  promoTextEn: z.string().max(80).nullable().optional(),
  promoTextBn: z.string().max(80).nullable().optional(),
  code: z.string().max(30).nullable().optional(),
  image: z.string().max(1000).nullable().optional(),
  validFrom: z.string().datetime().nullable().optional(),
  validUntil: z.string().datetime().nullable().optional(),
  isActive: z.boolean().optional(),
});

// ---------- Gallery ----------
export const galleryCreateSchema = z.object({
  titleEn: z.string().trim().min(1).max(120),
  titleBn: z.string().trim().min(1).max(120),
  image: z.string().trim().min(1).max(1000),
  category: z.enum(["interior", "food", "events", "team"]).optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

// ---------- Order update (admin) ----------
export const orderUpdateSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "DELIVERED", "CANCELLED"])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED"]).optional(),
});

// ---------- Reservation update (admin) ----------
export const reservationUpdateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"]).optional(),
  tableId: z.string().nullable().optional(),
  adminNote: z.string().max(1000).optional(),
});

// ---------- Review update (admin) ----------
export const reviewUpdateSchema = z.object({
  isApproved: z.boolean().optional(),
});

// ---------- Settings ----------
export const settingsUpdateSchema = z.object({
  siteNameEn: z.string().trim().min(1).max(80).optional(),
  siteNameBn: z.string().trim().min(1).max(80).optional(),
  taglineEn: z.string().max(120).optional(),
  taglineBn: z.string().max(120).optional(),
  logoUrl: z.string().max(1000).nullable().optional(),
  faviconUrl: z.string().max(1000).nullable().optional(),
  phone: z.string().trim().min(1).max(40).optional(),
  email: z.string().trim().email().max(120).optional(),
  addressEn: z.string().max(300).optional(),
  addressBn: z.string().max(300).optional(),
  mapEmbedUrl: z.string().max(1000).nullable().optional(),
  openingHours: z.string().max(2000).optional(), // JSON string
  socialFacebook: z.string().max(300).nullable().optional(),
  socialInstagram: z.string().max(300).nullable().optional(),
  socialTwitter: z.string().max(300).nullable().optional(),
  socialYoutube: z.string().max(300).nullable().optional(),
  heroTitleEn: z.string().max(200).optional(),
  heroTitleBn: z.string().max(200).optional(),
  heroSubtitleEn: z.string().max(300).optional(),
  heroSubtitleBn: z.string().max(300).optional(),
  heroImage: z.string().max(1000).optional(),
  aboutTitleEn: z.string().max(200).optional(),
  aboutTitleBn: z.string().max(200).optional(),
  aboutTextEn: z.string().max(4000).optional(),
  aboutTextBn: z.string().max(4000).optional(),
  aboutImage: z.string().max(1000).nullable().optional(),
  seoTitleEn: z.string().max(200).optional(),
  seoTitleBn: z.string().max(200).optional(),
  seoDescriptionEn: z.string().max(400).optional(),
  seoDescriptionBn: z.string().max(400).optional(),
  currency: z.string().max(10).optional(),
  currencySymbol: z.string().max(8).optional(),
  deliveryFee: z.number().min(0).max(10000).optional(),
  taxPercent: z.number().min(0).max(50).optional(),
  onlinePaymentEnabled: z.boolean().optional(),
  reservationSlotMinutes: z.number().int().min(15).max(180).optional(),
});

// ---------- Public form schemas ----------
export const publicReservationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(20)
    .regex(/^[+\d][\d\s-]{5,19}$/, "Invalid phone number"),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time"),
  guests: z.number().int().min(1).max(30),
  specialRequests: z.string().max(1000).optional().or(z.literal("")),
});

export const publicOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z
    .string()
    .trim()
    .min(6)
    .max(20)
    .regex(/^[+\d][\d\s-]{5,19}$/, "Invalid phone number"),
  customerEmail: z.string().trim().email().max(120).optional().or(z.literal("")),
  deliveryAddress: z.string().trim().min(10).max(300),
  notes: z.string().max(500).optional().or(z.literal("")),
  paymentMethod: z.enum(["COD", "ONLINE"]),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(40),
});

export const publicReviewSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().or(z.literal("")),
  comment: z.string().trim().min(10).max(1500),
  menuItemId: z.string().optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(200),
});
