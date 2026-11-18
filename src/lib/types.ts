// NOIRÉ — Shared TypeScript types (serialized API models)

export interface Category {
  id: string;
  nameEn: string;
  nameBn: string;
  slug: string;
  descriptionEn?: string | null;
  descriptionBn?: string | null;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  itemCount?: number;
  items?: MenuItem[];
}

export interface MenuItem {
  id: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  price: number;
  discountedPrice?: number | null;
  image: string;
  categoryId: string;
  category?: Category;
  isAvailable: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  isChefsSpecial: boolean;
  prepTime: number;
  calories?: number | null;
  ingredientsEn?: string | null;
  ingredientsBn?: string | null;
  tags?: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  nameEn: string;
  nameBn: string;
  image?: string | null;
  price: number;
  quantity: number;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "DELIVERED"
  | "CANCELLED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED";
export type PaymentMethod = "COD" | "ONLINE";

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  deliveryAddress: string;
  notes?: string | null;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export interface RestaurantTable {
  id: string;
  name: string;
  capacity: number;
  location?: string | null;
  isActive: boolean;
}

export interface Reservation {
  id: string;
  reservationNumber: string;
  name: string;
  phone: string;
  email?: string | null;
  date: string;
  time: string;
  guests: number;
  tableId?: string | null;
  table?: RestaurantTable | null;
  specialRequests?: string | null;
  status: ReservationStatus;
  adminNote?: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  customerName: string;
  email?: string | null;
  rating: number;
  title?: string | null;
  comment: string;
  menuItemId?: string | null;
  menuItem?: Pick<MenuItem, "id" | "nameEn" | "nameBn" | "image"> | null;
  isApproved: boolean;
  createdAt: string;
}

export interface Offer {
  id: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  discountPercent?: number | null;
  promoTextEn?: string | null;
  promoTextBn?: string | null;
  code?: string | null;
  image?: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  titleEn: string;
  titleBn: string;
  image: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
}

export interface DayHours {
  open: string;
  close: string;
  closed?: boolean;
}

export interface OpeningHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

export interface Settings {
  id: string;
  siteNameEn: string;
  siteNameBn: string;
  taglineEn: string;
  taglineBn: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  phone: string;
  email: string;
  addressEn: string;
  addressBn: string;
  mapEmbedUrl?: string | null;
  openingHours: OpeningHours | string | null;
  socialFacebook?: string | null;
  socialInstagram?: string | null;
  socialTwitter?: string | null;
  socialYoutube?: string | null;
  heroTitleEn: string;
  heroTitleBn: string;
  heroSubtitleEn: string;
  heroSubtitleBn: string;
  heroImage: string;
  aboutTitleEn: string;
  aboutTitleBn: string;
  aboutTextEn: string;
  aboutTextBn: string;
  aboutImage?: string | null;
  seoTitleEn: string;
  seoTitleBn: string;
  seoDescriptionEn: string;
  seoDescriptionBn: string;
  currency: string;
  currencySymbol: string;
  deliveryFee: number;
  taxPercent: number;
  onlinePaymentEnabled: boolean;
  reservationSlotMinutes: number;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  adminId?: string | null;
  adminEmail?: string | null;
  action: string;
  details?: string | null;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  createdAt: string;
  _count?: { orders: number; reservations: number };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface AdminStats {
  totalOrders: number;
  todayOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  totalReservations: number;
  pendingReservations: number;
  pendingOrders: number;
  totalCustomers: number;
  totalReviews: number;
  pendingReviews: number;
  totalMenuItems: number;
  popularDishes: { nameEn: string; nameBn: string; image: string | null; qty: number; revenue: number }[];
  revenue7d: { date: string; total: number }[];
  recentOrders: Order[];
  recentReservations: Reservation[];
  recentActivities: ActivityLog[];
}
