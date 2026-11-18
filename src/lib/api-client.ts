"use client";

// NOIRÉ — Typed API client used by all views (public + admin).

import type {
  AdminStats,
  ActivityLog,
  Category,
  Customer,
  GalleryImage,
  MenuItem,
  Offer,
  Order,
  OrderStatus,
  Paginated,
  Reservation,
  ReservationStatus,
  Review,
  RestaurantTable,
  Settings,
  PaymentStatus,
} from "./types";

export class ApiError extends Error {
  status: number;
  issues?: { path: string; message: string }[];
  constructor(message: string, status: number, issues?: { path: string; message: string }[]) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      "x-noire-client": "web",
      ...(options.headers || {}),
    },
    credentials: "same-origin",
    ...options,
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }
  if (!res.ok) {
    const err = data as { error?: string; issues?: { path: string; message: string }[] } | null;
    throw new ApiError(err?.error || `Request failed (${res.status})`, res.status, err?.issues);
  }
  return data as T;
}

function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

// ================= PUBLIC API =================

export const publicApi = {
  getSettings: () => request<{ settings: Settings }>("/api/settings"),

  getCategories: () => request<{ categories: (Category & { itemCount: number })[] }>("/api/categories"),

  getMenuItems: (filters: {
    category?: string;
    search?: string;
    featured?: boolean;
    popular?: boolean;
    special?: boolean;
    page?: number;
    limit?: number;
  }) =>
    request<{ items: MenuItem[]; total: number; page: number; pages: number }>(
      `/api/menu-items${qs(filters)}`
    ),

  getMenuItem: (id: string) =>
    request<{ item: MenuItem; related: MenuItem[]; reviews: Review[] }>(`/api/menu-items/${id}`),

  getOffers: () => request<{ offers: Offer[] }>("/api/offers"),

  getGallery: () => request<{ images: GalleryImage[] }>("/api/gallery"),

  getReviews: (page = 1, limit = 9) =>
    request<{
      reviews: Review[];
      total: number;
      page: number;
      pages: number;
      stats: { avg: number; count: number; distribution: Record<number, number> };
    }>(`/api/reviews${qs({ page, limit })}`),

  submitReview: (data: {
    customerName: string;
    email?: string;
    rating: number;
    title?: string;
    comment: string;
    menuItemId?: string;
  }) => request<{ review: Review }>("/api/reviews", { method: "POST", body: JSON.stringify(data) }),

  getAvailability: (date: string) =>
    request<{ slots: { time: string; remaining: number; total: number }[]; closed: boolean }>(
      `/api/reservations/availability${qs({ date })}`
    ),

  createReservation: (data: {
    name: string;
    phone: string;
    email?: string;
    date: string;
    time: string;
    guests: number;
    specialRequests?: string;
  }) => request<{ reservation: Reservation }>("/api/reservations", { method: "POST", body: JSON.stringify(data) }),

  createOrder: (data: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    deliveryAddress: string;
    notes?: string;
    paymentMethod: "COD" | "ONLINE";
    items: { menuItemId: string; quantity: number }[];
  }) => request<{ order: Order }>("/api/orders", { method: "POST", body: JSON.stringify(data) }),

  trackOrder: (orderNumber: string, phone: string) =>
    request<{ order: Order }>(`/api/orders/track${qs({ orderNumber, phone })}`),
};

// ================= ADMIN API =================

export interface LoginResponse {
  admin: { id: string; email: string; name: string; role: string };
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<LoginResponse>("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () => request<{ ok: boolean }>("/api/admin/auth/logout", { method: "POST" }),

  me: () => request<LoginResponse>("/api/admin/auth/me"),

  stats: () => request<AdminStats>("/api/admin/stats"),

  activity: (page = 1, limit = 20) =>
    request<Paginated<ActivityLog>>(`/api/admin/activity${qs({ page, limit })}`),

  // ---- menu items ----
  listMenuItems: (params: { page?: number; limit?: number; search?: string; category?: string }) =>
    request<Paginated<MenuItem>>(`/api/admin/menu-items${qs(params)}`),
  saveMenuItem: (id: string | null, data: Partial<MenuItem>) =>
    id
      ? request<{ item: MenuItem }>(`/api/admin/menu-items/${id}`, { method: "PUT", body: JSON.stringify(data) })
      : request<{ item: MenuItem }>("/api/admin/menu-items", { method: "POST", body: JSON.stringify(data) }),
  deleteMenuItem: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/menu-items/${id}`, { method: "DELETE" }),

  // ---- categories ----
  listCategories: () => request<{ categories: Category[] }>("/api/admin/categories"),
  saveCategory: (id: string | null, data: Partial<Category>) =>
    id
      ? request<{ category: Category }>(`/api/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(data) })
      : request<{ category: Category }>("/api/admin/categories", { method: "POST", body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/categories/${id}`, { method: "DELETE" }),

  // ---- orders ----
  listOrders: (params: { page?: number; limit?: number; status?: string; search?: string }) =>
    request<Paginated<Order>>(`/api/admin/orders${qs(params)}`),
  getOrder: (id: string) => request<{ order: Order }>(`/api/admin/orders/${id}`),
  updateOrder: (id: string, data: { status?: OrderStatus; paymentStatus?: PaymentStatus }) =>
    request<{ order: Order }>(`/api/admin/orders/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  // ---- reservations ----
  listReservations: (params: { page?: number; limit?: number; status?: string; date?: string; search?: string }) =>
    request<Paginated<Reservation>>(`/api/admin/reservations${qs(params)}`),
  updateReservation: (id: string, data: { status?: ReservationStatus; tableId?: string | null; adminNote?: string }) =>
    request<{ reservation: Reservation }>(`/api/admin/reservations/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteReservation: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/reservations/${id}`, { method: "DELETE" }),

  // ---- tables ----
  listTables: () => request<{ tables: RestaurantTable[] }>("/api/admin/tables"),
  saveTable: (id: string | null, data: Partial<RestaurantTable>) =>
    id
      ? request<{ table: RestaurantTable }>(`/api/admin/tables/${id}`, { method: "PUT", body: JSON.stringify(data) })
      : request<{ table: RestaurantTable }>("/api/admin/tables", { method: "POST", body: JSON.stringify(data) }),
  deleteTable: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/tables/${id}`, { method: "DELETE" }),

  // ---- reviews ----
  listReviews: (params: { page?: number; limit?: number; approved?: string }) =>
    request<Paginated<Review>>(`/api/admin/reviews${qs(params)}`),
  updateReview: (id: string, data: { isApproved?: boolean }) =>
    request<{ review: Review }>(`/api/admin/reviews/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteReview: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/reviews/${id}`, { method: "DELETE" }),

  // ---- offers ----
  listOffers: () => request<{ offers: Offer[] }>("/api/admin/offers"),
  saveOffer: (id: string | null, data: Partial<Offer>) =>
    id
      ? request<{ offer: Offer }>(`/api/admin/offers/${id}`, { method: "PUT", body: JSON.stringify(data) })
      : request<{ offer: Offer }>("/api/admin/offers", { method: "POST", body: JSON.stringify(data) }),
  deleteOffer: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/offers/${id}`, { method: "DELETE" }),

  // ---- gallery ----
  listGallery: () => request<{ images: GalleryImage[] }>("/api/admin/gallery"),
  saveGalleryItem: (id: string | null, data: Partial<GalleryImage>) =>
    id
      ? request<{ image: GalleryImage }>(`/api/admin/gallery/${id}`, { method: "PUT", body: JSON.stringify(data) })
      : request<{ image: GalleryImage }>("/api/admin/gallery", { method: "POST", body: JSON.stringify(data) }),
  deleteGalleryItem: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/gallery/${id}`, { method: "DELETE" }),

  // ---- customers ----
  listCustomers: (params: { page?: number; limit?: number; search?: string }) =>
    request<Paginated<Customer>>(`/api/admin/customers${qs(params)}`),

  // ---- settings ----
  getSettings: () => request<{ settings: Settings }>("/api/admin/settings"),
  saveSettings: (data: Partial<Settings>) =>
    request<{ settings: Settings }>("/api/admin/settings", { method: "PUT", body: JSON.stringify(data) }),

  // ---- upload ----
  upload: async (file: File): Promise<{ url: string }> => {
    const fd = new FormData();
    fd.append("file", file);
    return request<{ url: string }>("/api/upload", { method: "POST", body: fd });
  },
};
