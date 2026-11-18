# NOIRÉ — Development Conventions (READ FIRST)

You are contributing to a luxury restaurant website "NOIRÉ — Modern Dining".
Stack: Next.js 16 App Router, TypeScript, Tailwind CSS 4, shadcn/ui (New York),
framer-motion, @tanstack/react-query v5, zustand, sonner (toasts), next-themes, Prisma + SQLite.

## Non-negotiable rules
- The site is a SINGLE-route SPA at `/`. Navigation is hash-based: `#/menu`, `#/food/<id>`, `#/admin`.
  NEVER create files under `src/app/` other than what exists. Use `useRouter()` / `Link` from `@/lib/router`.
- All i18n text MUST go through the `t()` function. NO hardcoded user-facing English/Bangla strings
  (except brand name "NOIRÉ"). Every key must have BOTH `en` and `bn`.
- Use ONLY Tailwind + existing shadcn/ui components in `src/components/ui/`. Check what exists before
  writing custom UI: button, card, input, label, textarea, select, dialog, sheet, tabs, badge,
  table, skeleton, switch, checkbox, separator, alert-dialog, dropdown-menu, popover, calendar,
  pagination, scroll-area, sonner toaster (import { toast } from "sonner").
- Colors: use tokens `bg-background`, `text-foreground`, `bg-card`, `border-border`, `text-muted-foreground`,
  gold accent `text-[var(--gold)]` / `bg-[var(--gold)]`, wine red `text-[var(--wine)]` / `bg-[var(--wine)]`,
  `bg-[var(--gold-muted)]`. NEVER use indigo/blue. Black & white + gold + subtle red.
- Headings use `font-display` class (Playfair). Keep spacing rhythm: sections `py-14 lg:py-20`,
  container `container mx-auto px-4 lg:px-6`, card padding `p-4 lg:p-5`, grid gaps `gap-5 lg:gap-6`.
- Animations: framer-motion `initial/whileInView` for scroll reveals, subtle durations 0.5-0.7s.
  Never overdo it.
- Every interactive element: 44px min touch target, aria-label where icon-only, loading states for
  async actions, toast feedback via `toast.success`/`toast.error`.
- Images: use plain `<img>` tags (NOT next/image) with `loading="lazy"` and descriptive alt.
- Client components: add `"use client"` at top. Server data via `@tanstack/react-query` +
  `@/lib/api-client` ONLY. Never use fetch directly with hand-built URLs.

## i18n system
```tsx
import { useI18n } from "@/components/providers/app-providers";
const { t, lang } = useI18n();
t("nav.menu") // returns localized string
```
- Your dict file: `src/lib/i18n/dicts/<yours>.ts` — export shape:
```ts
export const homeDict: Record<string, { en: string; bn: string }> = {
  "home.hero.cta1": { en: "Reserve a Table", bn: "টেবিল বুক করুন" },
};
```
- Key naming: `page.section.key` — e.g. `home.hero.title`, `menu.filters.all`, `admin.dashboard.title`.
- Helpers in `@/lib/i18n`: `formatPrice(amount, symbol, lang)`, `formatDate`, `formatDateTime`,
  `localizeNumber(n, lang)` (converts digits to Bengali numerals).

## Data hooks
```tsx
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { publicApi } from "@/lib/api-client";
const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["menu-items", filters], queryFn: () => publicApi.getMenuItems(filters) });
```
- `useSettings()` hook (`@/hooks/use-settings`) returns `{ settings, isLoading }` — use for
  `currencySymbol`, site name, hero image, address, hours, socials. `pickLang(settings, lang, "heroTitle")`
  helper picks `heroTitleEn`/`heroTitleBn`.
- Cart: `useCartStore` (`@/lib/store`): `items`, `addItem({id,nameEn,nameBn,image,price}, qty?)`,
  `setQuantity(id, qty)`, `removeItem(id)`, `clear()`, helpers `cartCount(items)`, `cartSubtotal(items)`.

## Types
`@/lib/types` — MenuItem, Category, Order, Reservation, Review, Offer, GalleryImage, Settings,
OpeningHours, AdminStats, Paginated<T>, etc. Import and use them.

## Router
```tsx
import { Link, useRouter } from "@/lib/router";
const { navigate, route } = useRouter(); // route.path, route.segments, route.query
<Link to="/menu" className="...">…</Link>
```

## Shared components available
- `@/components/shared/section-heading` → `<SectionHeading eyebrow title subtitle align="center|left" />`
- `@/components/shared/dish-card` → `<DishCard item={MenuItem} index={n} />` (full card: image, badges,
  price, add-to-cart, links to #/food/<id>)
- `@/components/shared/ui-bits` → `<InnerPageHero title subtitle image />` (dark cinematic page header),
  `<LoadingGrid count={8} />`, `<ErrorState onRetry={fn} />`, `<EmptyState title description action />`

## API surface (src/lib/api-client.ts)
publicApi.getSettings / getCategories / getMenuItems({category,search,featured,popular,special,page,limit}) /
getMenuItem(id) → {item, related, reviews} / getOffers / getGallery / getReviews(page, limit) →
{reviews,total,page,pages,stats:{avg,count,distribution}} / submitReview(data) / getAvailability(date) →
{slots:[{time,remaining,total}], closed} / createReservation(data) / createOrder(data) / trackOrder(orderNumber, phone)

Menu item fields: nameEn,nameBn,descriptionEn,descriptionBn,price,discountedPrice?,image,categoryId,
category{nameEn,nameBn,slug},isAvailable,isFeatured,isPopular,isChefsSpecial,prepTime,calories?,tags?(JSON string).

## Design language (memorize)
- Cinematic black/ivory surfaces, generous whitespace, thin gold hairlines, uppercase letterspaced
  eyebrows (tracking-[0.3em]), Playfair serif headings, small elegant body text.
- Light mode: warm ivory bg; Dark mode: obsidian. Both must look luxurious — test contrast mentally.
- Price display: gold, semibold. Discount: wine-red badge "−25% OFF" + strikethrough old price.
- Buttons: primary = `bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]`, rounded-md or rounded-full.

## Deliverables checklist
1. Every listed view file exported component implemented fully (no TODOs, no stub content).
2. Dict file filled with ALL keys used (both languages, natural Bangla).
3. `bun run lint` passes for your files (fix warnings/errors you introduced).
4. Responsive: mobile-first (grid-cols-1 → sm:2 → lg:3/4), no horizontal overflow.
5. Do NOT modify shared files (navbar, footer, api-client, router, store, types, page.tsx) — if you
   believe something is missing, work around it gracefully.
