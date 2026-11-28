# NOIRÉ — Modern Dining 🖤✨

A complete, production-ready **luxury restaurant website + full management dashboard**, built as a portfolio project by **7one Studio**.

> **বাংলা বর্ণনা নিচে** (Bengali version below)

---

## ✨ What is NOIRÉ?

NOIRÉ is a fictional international fine-dining brand ("Modern Dining") presented with a cinematic black-and-white identity, elegant gold accents and subtle wine-red highlights. The whole product is **fully functional** — every button, form, CRUD action, authentication flow and dashboard feature really works against a real database.

**Highlights**

- 🎬 Cinematic, premium UI — Playfair Display serif, gold hairlines, smooth Framer-Motion reveals, real food/interior photography
- 🌐 **Complete bilingual system** — English + বাংলা, switchable instantly from the navbar, persisted per visitor, localized numbers (১২৩) and dates
- 🌗 **Dark & Light mode** — both hand-tuned, preference saved
- 🍽️ Public site: Home, About, Menu, Food Details, Special Offers, Gallery (lightbox), Table Reservation, Online Ordering (cart + COD checkout + order tracking), Contact, Reviews (submit + moderation), Privacy Policy, Terms & Conditions
- 🛡️ Secure admin dashboard at `#/admin` with audit logging
- 🧱 13 database models, indexed, paginated, zod-validated APIs

---

## 🚀 Quick Start (local development)

```bash
# 1. Install dependencies
bun install

# 2. Configure environment
cp .env.example .env        # then edit AUTH_SECRET etc.

# 3. Create the database schema
bun run db:push

# 4. Seed demo data (admin, 22 dishes, tables, offers, gallery, reviews, demo orders)
bun run scripts/seed.ts

# 5. Start the dev server
bun run dev                 # → http://localhost:3000
```

**Demo admin login** → open `http://localhost:3000/#/admin`

| Email             | Password         | Role        |
| ----------------- | ---------------- | ----------- |
| `admin@noire.com` | `Noire@Admin2024`| SUPER_ADMIN |
| `manager@noire.com` | `Staff@Noire2024` | ADMIN      |

> Change `SEED_ADMIN_PASSWORD` in `.env` **before** seeding to use your own password.

---

## 🗂️ Project Architecture

```
prisma/schema.prisma        # 13 models — see below
db/custom.db                # SQLite database (dev)
src/app/page.tsx            # Single-route SPA shell (hash router: #/menu, #/admin, …)
src/app/api/**              # REST API — public + /api/admin/** (guarded)
src/components/views/**     # Public pages (Home, Menu, Reservation, Ordering, …)
src/components/admin/**     # Admin app (login, dashboard, 12 management modules)
src/components/shared/**    # Navbar, Footer, DishCard, SectionHeading, admin building blocks
src/lib/
  ├── auth.ts               # bcrypt(12) + JWT sessions (jose, HS256, httpOnly cookie)
  ├── admin-crud.ts         # Generic guarded CRUD factory for admin resources
  ├── api-utils.ts          # zod parsing, admin guard, CSRF origin check, rate limits
  ├── rate-limit.ts         # In-memory sliding-window limiter per IP
  ├── schemas.ts            # All zod validation schemas (server)
  ├── i18n/                 # base + per-area dictionaries (EN/BN)
  ├── router.tsx            # Hash router (Link, useRouter, useMounted)
  ├── store.ts              # Cart (zustand + localStorage)
  └── api-client.ts         # Typed API client for the whole app
scripts/seed.ts             # Idempotent demo seeder (use --force to reseed content)
scripts/prepare-build.ts    # Build-time DB creation + seed for serverless deploys
```

### Database models

`AdminUser`, `Customer`, `Category`, `MenuItem`, `Order`, `OrderItem`, `Reservation`, `Table`, `Review`, `Offer`, `Gallery`, `WebsiteSettings`, `ActivityLog` — with relations, indexes and cascade rules defined in `prisma/schema.prisma`.

---

## 🔐 Security

| Control | Implementation |
| --- | --- |
| Password storage | **bcrypt, 12 rounds** |
| Sessions | JWT (HS256 via `jose`) in **httpOnly, SameSite=Lax, Secure-in-prod cookie**, 8 h TTL; every request re-validates the admin against the DB |
| CSRF | Same-origin check on every mutating request + SameSite cookies |
| Authorization | `requireAdmin()` guard on **every** `/api/admin/**` endpoint |
| Input validation | **zod schemas** on every endpoint (server-side), strict length/type/range limits |
| Injection | Prisma parameterized queries only — no raw SQL |
| XSS | React auto-escaping; no `dangerouslySetInnerHTML` on user data |
| Rate limiting | Sliding window per IP: login 5/5 min, orders 8/10 min, reservations 6/10 min, reviews 5/10 min |
| Uploads | Admin-only, MIME whitelist, magic-byte sniffing, 5 MB cap, randomized filenames |
| Audit trail | `ActivityLog` records every admin mutation + failed logins |

### Payment honesty policy
NOIRÉ ships with **Cash on Delivery**. The Online Payment option is **disabled by default** and the UI clearly says it is not configured. An order is only ever marked `PAID` by an admin action or a verified gateway webhook — the app never fakes a successful payment. To integrate a real gateway (bKash/Stripe/SSLCOMMERZ): add server-side keys to `.env`, implement `/api/payments/*`, and flip **Settings → Hours & Commerce → Online Payment Enabled**.

---

## 🧪 Useful commands

```bash
bun run dev          # start dev server (port 3000)
bun run lint         # eslint (clean: 0 problems)
bun run db:push      # sync prisma schema to the database
bun run db:generate  # regenerate prisma client
bun run prepare-db   # create + seed the SQLite demo DB (same as build step)
bun run scripts/seed.ts        # seed demo data (idempotent)
bun run scripts/seed.ts --force # reseed menu/gallery/offers/reviews content
```

### Database backup & recovery (SQLite dev)
```bash
cp db/custom.db backups/$(date +%F)-noire.db          # backup
# recovery: stop the server, copy the file back, start again
```
For production PostgreSQL use managed snapshots/PITR (e.g. Neon, Supabase, RDS).

---

## ☁️ Deploying to Vercel

1. Push the repo to GitHub.
2. On Vercel: **New Project → import repo** (framework auto-detected: Next.js).
3. Provision a Postgres DB (Vercel Postgres / Neon / Supabase) and set env vars:

   ```
   DATABASE_URL=postgresql://…        (see note below)
   AUTH_SECRET=<openssl rand -base64 48>
   SEED_ADMIN_PASSWORD=<strong password>
   ```

4. Because SQLite is dev-only, switch `prisma/schema.prisma` datasource to `provider = "postgresql"` before deploying, then run `bun run db:push` against the production URL.
5. Seed once locally against the prod DB: `DATABASE_URL=<prod-url> bun run scripts/seed.ts`
6. Deploy. After the first deploy, sign in at `#/admin` **and change the admin password** (or re-seed with a new `SEED_ADMIN_PASSWORD`).
7. Image uploads write to the local filesystem — on serverless, connect Cloudinary/S3 (see `.env.example`) and swap the upload handler.

### 🧪 Demo mode (no database configured)

The default Vercel deploy (before a Postgres is attached) is **self-contained and fully browsable** — it does not break:

- **Bundled demo database** — the `vercel-build` script creates + seeds `db/custom.db` at build time; `outputFileTracingIncludes` packs it into every API function, and `src/lib/db-url.ts` copies it to `/tmp` (writable) at runtime. All reads work with real data and real photography.
- **API fallback** — even if the database still fails, every public read endpoint serves bundled demo content (`src/lib/demo-data.ts`), and the frontend settings hook falls back to bundled defaults (`src/lib/default-settings.ts`) so the hero imagery always renders.
- **Honest limits** — serverless `/tmp` copies are per-instance: admin writes work but are ephemeral (reset on cold start), and image uploads return a clear 503 (read-only filesystem). Nothing pretends to persist.
- **Go fully live** — attach a hosted PostgreSQL database (`DATABASE_URL`), switch the Prisma provider, run `db:push` + seed, and redeploy. All data then persists and the admin panel is production-grade.

---

## 📄 Pages & routes (SPA hash routes on `/`)

| Route | Page |
| --- | --- |
| `#/` | Home — hero, intro, featured dishes, categories, chef's specials, offers, gallery preview, testimonials, reservation CTA, location & hours |
| `#/about` | About Us |
| `#/menu` | Our Menu (search + category filters, shareable URLs) |
| `#/food/:id` | Food Details (gallery, ingredients, related dishes, reviews) |
| `#/offers` | Special Offers |
| `#/gallery` | Gallery (filters + lightbox) |
| `#/reservation` | Table Reservation (live slot availability) |
| `#/order` | Online Ordering (cart, COD checkout, order tracking) |
| `#/contact` | Contact Us |
| `#/reviews` | Customer Reviews (submit + moderation note) |
| `#/privacy` `#/terms` | Privacy Policy / Terms & Conditions |
| `#/admin` | Admin Panel (login gate) |

### Admin modules
Dashboard (stats + 7-day revenue chart + popular dishes + activity feed) · Orders (status pipeline, payment toggle, details dialog) · Reservations (accept/reject, table assignment, notes) · Menu Items (full CRUD, bilingual, discounts, flags, image upload) · Categories · Tables · Reviews moderation · Offers · Gallery · Customers · Site Settings (general/hero/about/contact/hours/SEO) · Activity Log.

---

# NOIRÉ — মডার্ন ডাইনিং (বাংলা)

**৭one স্টুডিও** দ্বারা নির্মিত একটি সম্পূর্ণ, প্রোডাকশন-রেডি **বিলাসবহুল রেস্তোরাঁর ওয়েবসাইট এবং ম্যানেজমেন্ট ড্যাশবোর্ড**।

## ✨ বৈশিষ্ট্যসমূহ

- 🎬 সিনেম্যাটিক প্রিমিয়াম ডিজাইন — কালো-সাদা থিম, সোনালি অ্যাকসেন্ট, স্মুথ অ্যানিমেশন, বাস্তব খাবারের ছবি
- 🌐 **সম্পূর্ণ দ্বিভাষিক** — ইংরেজি + বাংলা; নেভবার থেকে তাৎক্ষণিক ভাষা পরিবর্তন, বাংলা সংখ্যা (১২৩) ও তারিখ সহ
- 🌗 ডার্ক ও লাইট মোড — দুটোই নিখুঁতভাবে ডিজাইন করা, পছন্দ সংরক্ষিত
- 🍽️ সব পেজ কার্যকর: হোম, আমাদের সম্পর্কে, মেনু, খাবারের বিস্তারিত, বিশেষ অফার, গ্যালারি (লাইটবক্স), টেবিল রিজার্ভেশন, অনলাইন অর্ডার (কার্ট + ক্যাশ অন ডেলিভারি + অর্ডার ট্র্যাকিং), যোগাযোগ, রিভিউ (জমা + মডারেশন), গোপনীয়তা নীতি, শর্তাবলী
- 🛡️ `#/admin`-এ সুরক্ষিত অ্যাডমিন ড্যাশবোর্ড — অডিট লগ সহ
- 🧱 ১৩টি ডেটাবেস মডেল, ইনডেক্স, পেজিনেশন এবং zod-ভ্যালিডেটেড API

## 🚀 দ্রুত শুরু

```bash
bun install
cp .env.example .env      # AUTH_SECRET ইত্যাদি ঠিক করুন
bun run db:push           # ডেটাবেস স্কিমা তৈরি
bun run scripts/seed.ts   # ডেমো ডেটা (অ্যাডমিন, ২২ পদ, টেবিল, অফার, রিভিউ...)
bun run dev               # http://localhost:3000
```

**ডেমো অ্যাডমিন লগইন** → `http://localhost:3000/#/admin`

| ইমেইল | পাসওয়ার্ড |
| --- | --- |
| `admin@noire.com` | `Noire@Admin2024` |
| `manager@noire.com` | `Staff@Noire2024` |

## 🔐 নিরাপত্তা (সংক্ষেপে)

- পাসওয়ার্ড **bcrypt (১২ রাউন্ড)** দিয়ে হ্যাশ
- httpOnly + SameSite কুকিতে **JWT সেশন**, প্রতি রিকোয়েস্টে ডেটাবেস যাচাই
- প্রতিটি অ্যাডমিন API-তে অথরাইজেশন গার্ড + CSRF অরিজিন চেক
- সব ইনপুট **zod** দিয়ে সার্ভার-সাইড ভ্যালিডেশন; Prisma প্যারামিটারাইজড কোয়েরি (SQL ইনজেকশন-নিরাপদ)
- প্রতি IP-তে রেট লিমিট (লগইন/অর্ডার/রিজার্ভেশন/রিভিউ)
- ইমেজ আপলোড: শুধু অ্যাডমিন, MIME + ম্যাজিক-বাইট যাচাই, ৫MB সীমা
- প্রতিটি অ্যাডমিন কাজের **অডিট লগ**

## 💳 পেমেন্ট নীতি

ওয়েবসাইটে বর্তমানে **ক্যাশ অন ডেলিভারি** সক্রিয়। "অনলাইন পেমেন্ট" অপশন ডিফল্টভাবে বন্ধ থাকে এবং ইন্টারফেস স্পষ্টভাবে জানায় যে এটি এখনো কনফিগার হয়নি। কোনো অর্ডার শুধুমাত্র প্রকৃত গেটওয়ে ভেরিফিকেশনের পরেই "PAID" হয় — কখনো ভুয়া সফল পেমেন্ট দেখানো হয় না। bKash/Stripe/SSLCOMMERZ ইন্টিগ্রেট করতে: `.env`-এ সার্ভার-সাইড কী যোগ করুন, `/api/payments/*` তৈরি করুন, তারপর **Admin → Settings → Hours & Commerce → Online Payment Enabled** চালু করুন।

## ☁️ Vercel-এ ডিপ্লয়

প্রোডাকশনে SQLite-এর বদলে PostgreSQL ব্যবহার করুন: `prisma/schema.prisma`-তে `provider = "postgresql"` করুন → Vercel Postgres/Neon/Supabase URL দিয়ে `db:push` → একবার সিড করুন → ডিপ্লয়। বিস্তারিত ধাপ উপরের ইংরেজি অংশে।

### 🧪 ডেমো মোড (ডাটাবেজ কনফিগার করা না থাকলে)

ডিফল্ট Vercel ডিপ্লয় (Postgres যুক্ত করার আগে) **সম্পূর্ণ স্বয়ংসম্পূর্ণ এবং ব্রাউজযোগ্য** — ভেঙে পড়ে না:

- **বান্ডেল করা ডেমো ডাটাবেজ** — `vercel-build` স্ক্রিপ্ট বিল্ডের সময় `db/custom.db` তৈরি + সিড করে; প্রতিটি API ফাংশনে প্যাক হয়ে রানটাইমে `/tmp`-তে কপি হয়। সব রিড রিয়েল ডেটা ও ছবি দেখায়।
- **API ফলব্যাক** — ডাটাবেজ এমনকি ফেল করলেও সব পাবলিক রিড এন্ডপয়েন্ট বান্ডেল করা ডেমো কন্টেন্ট দেখায় (`src/lib/demo-data.ts`), ফ্রন্টএন্ড সেটিংস হুক বান্ডেল ডিফল্টে ফিরে যায় — হিরো ইমেজ সবসময় রেন্ডার হয়।
- **সৎ সীমাবদ্ধতা** — সার্ভারলেস `/tmp` কপি প্রতি-ইনস্ট্যান্স: অ্যাডমিন রাইট কাজ করে কিন্তু ক্ষণস্থায়ী, এবং ইমেজ আপলোড স্পষ্ট 503 দেয় (রিড-অনলি ফাইলসিস্টেম)। কিছুই মিথ্যা করে না।
- **সম্পূর্ণ লাইভ করতে** — হোস্টেড PostgreSQL (`DATABASE_URL`) যুক্ত করুন, Prisma প্রোভাইডার বদলান, `db:push` + সিড করুন, রিডিপ্লয় করুন।

---

© 2025 NOIRÉ — crafted with passion by **7one Studio**. All food photography is sourced and re-hosted via the ZAI image CDN for demo purposes.
