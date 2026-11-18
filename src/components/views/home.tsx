"use client";

// NOIRÉ — Home view (marketing showpiece).
// Cinematic hero, story, featured dishes, categories, chef specials, offers,
// gallery preview, testimonials, reservation band, location & hours.

import { useQuery } from "@tanstack/react-query";
import { motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Quote,
  Star,
  Twitter,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings, pickLang } from "@/hooks/use-settings";
import { publicApi } from "@/lib/api-client";
import { formatDate, formatPrice, localizeNumber } from "@/lib/i18n";
import { SectionHeading } from "@/components/shared/section-heading";
import { DishCard } from "@/components/shared/dish-card";
import { LoadingGrid, ErrorState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { MenuItem, OpeningHours } from "@/lib/types";

const SECTION = "py-14 lg:py-20";
const CONTAINER = "container mx-auto px-4 lg:px-6";
const EASE = [0.22, 1, 0.36, 1] as const;

const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

function parseHours(raw: OpeningHours | string | null | undefined): OpeningHours | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as OpeningHours;
    } catch {
      return null;
    }
  }
  return raw;
}

const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.15 } },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

// ---------------- 1. Cinematic hero ----------------

function Hero() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();
  const image = settings?.heroImage || "";

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-black">
      {image && (
        <>
          <img
            src={image}
            alt={pickLang(settings, lang, "heroTitle")}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 cinematic-overlay" aria-hidden />
        </>
      )}

      <motion.div
        variants={heroContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 text-center pt-32 pb-28 px-4 lg:px-6 max-w-4xl mx-auto"
      >
        <motion.span
          variants={heroItem}
          className="block text-[11px] lg:text-xs uppercase tracking-[0.4em] font-semibold text-[var(--gold)] mb-5"
        >
          {t("home.hero.eyebrow")}
        </motion.span>
        <motion.h1
          variants={heroItem}
          className="font-display text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-[1.08] tracking-wide"
        >
          {pickLang(settings, lang, "heroTitle")}
        </motion.h1>
        <motion.p
          variants={heroItem}
          className="mt-6 max-w-2xl mx-auto text-white/70 text-sm lg:text-base leading-relaxed"
        >
          {pickLang(settings, lang, "heroSubtitle")}
        </motion.p>
        <motion.div
          variants={heroItem}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            onClick={() => navigate("/reservation")}
            className="min-h-11 px-8 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] text-sm tracking-wide"
          >
            {t("nav.reserveTable")}
          </Button>
          <Button
            onClick={() => navigate("/menu")}
            variant="outline"
            className="min-h-11 px-8 border-white/70 bg-transparent text-white hover:bg-white hover:text-black hover:border-white text-sm tracking-wide"
          >
            {t("common.viewMenu")}
          </Button>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-6 inset-x-0 z-10 flex justify-center"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <button
          onClick={() => document.getElementById("home-intro")?.scrollIntoView({ behavior: "smooth" })}
          aria-label={t("common.scroll")}
          className="flex flex-col items-center gap-1.5 text-white/70 hover:text-[var(--gold)] transition-colors p-2"
        >
          <span className="text-[10px] uppercase tracking-[0.3em]">{t("common.scroll")}</span>
          <ChevronDown className="w-5 h-5" aria-hidden />
        </button>
      </motion.div>
    </section>
  );
}

// ---------------- 2. Restaurant introduction ----------------

function Intro() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();

  const stats = [
    { value: "10", suffix: "+", labelKey: "home.intro.stats.years" },
    { value: "50", suffix: "+", labelKey: "home.intro.stats.dishes" },
    { value: "4.9", suffix: "★", labelKey: "home.intro.stats.rating" },
  ];

  return (
    <section id="home-intro" className={SECTION}>
      <div className={CONTAINER}>
        {!settings ? (
          <Skeleton className="w-full aspect-[16/8] rounded-lg" />
        ) : (
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Image collage with gold offset frame */}
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: EASE }}
              className="relative"
            >
              <div
                aria-hidden
                className="absolute -top-4 -left-4 lg:-top-6 lg:-left-6 w-full h-full border border-[var(--gold)]/50 rounded-lg"
              />
              <div className="img-zoom rounded-lg overflow-hidden border border-border aspect-[4/5]">
                <img
                  src={settings.aboutImage || settings.heroImage}
                  alt={pickLang(settings, lang, "aboutTitle")}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -right-3 lg:-right-6 w-36 lg:w-44 aspect-square rounded-lg overflow-hidden border-2 border-[var(--gold)] shadow-2xl">
                <img
                  src={settings.heroImage}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>

            {/* Copy + stats */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            >
              <span className="text-[11px] uppercase tracking-[0.35em] font-semibold text-[var(--gold)]">
                {t("home.intro.eyebrow")}
              </span>
              <h2 className="font-display text-3xl lg:text-[2.75rem] font-bold leading-tight mt-3">
                {pickLang(settings, lang, "aboutTitle")}
              </h2>
              <span aria-hidden className="block h-px w-20 bg-[var(--gold)]/70 my-6" />
              <p className="text-sm lg:text-base text-muted-foreground leading-relaxed">
                {pickLang(settings, lang, "aboutText")}
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4 border-y border-border py-6">
                {stats.map((s) => (
                  <div key={s.labelKey} className="text-center">
                    <p className="font-display text-2xl lg:text-3xl font-bold text-[var(--gold)]" dir="ltr">
                      {localizeNumber(s.value, lang)}
                      {s.suffix}
                    </p>
                    <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      {t(s.labelKey)}
                    </p>
                  </div>
                ))}
              </div>
              <Button
                onClick={() => navigate("/about")}
                variant="outline"
                className="mt-8 min-h-11 px-7 border-[var(--gold)]/60 text-[var(--gold)] hover:bg-[var(--gold)] hover:text-white hover:border-[var(--gold)]"
              >
                {t("common.learnMore")}
              </Button>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------- 3. Featured dishes ----------------

function Featured() {
  const { t } = useI18n();
  const q = useQuery({
    queryKey: ["home-featured"],
    queryFn: () => publicApi.getMenuItems({ featured: true, limit: 8 }),
  });
  const items = q.data?.items ?? [];

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.featured.eyebrow")}
          title={t("home.featured.title")}
          subtitle={t("home.featured.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={8} />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && items.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
              {items.map((item, i) => (
                <DishCard key={item.id} item={item} index={i} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 py-3 text-xs uppercase tracking-[0.3em] text-[var(--gold)] hover:gap-3.5 transition-all"
              >
                {t("common.viewAll")} <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ---------------- 4. Menu categories ----------------

function Categories() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();
  const q = useQuery({ queryKey: ["home-categories"], queryFn: () => publicApi.getCategories() });
  const cats = q.data?.categories ?? [];
  const n = cats.length;
  const lgCols =
    n >= 6
      ? "lg:grid-cols-6"
      : n >= 4
        ? "lg:grid-cols-4"
        : n === 3
          ? "lg:grid-cols-3"
          : "lg:grid-cols-2";

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.categories.eyebrow")}
          title={t("home.categories.title")}
          subtitle={t("home.categories.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={6} aspect="aspect-[4/5]" />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && n > 0 && (
          <div className={`grid grid-cols-2 sm:grid-cols-3 ${lgCols} gap-4 lg:gap-5`}>
            {cats.map((c, i) => (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: (i % 6) * 0.06, ease: EASE }}
                onClick={() => navigate(`/menu?category=${c.slug}`)}
                aria-label={lang === "bn" ? c.nameBn : c.nameEn}
                className="group text-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
              >
                <div className="relative img-zoom rounded-lg overflow-hidden aspect-[4/5] border border-border group-hover:border-[var(--gold)]/60 transition-colors">
                  <img
                    src={c.image || settings?.heroImage || ""}
                    alt={lang === "bn" ? c.nameBn : c.nameEn}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 lg:p-4">
                    <p className="font-display text-white text-sm lg:text-base font-semibold leading-tight">
                      {lang === "bn" ? c.nameBn : c.nameEn}
                    </p>
                    <p className="text-[10px] lg:text-[11px] uppercase tracking-[0.2em] text-[var(--gold)] mt-1" dir="ltr">
                      {localizeNumber(c.itemCount ?? 0, lang)} {t("home.categories.dishes")}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------- 5. Chef's special (dark band) ----------------

function SpecialCard({ item, index }: { item: MenuItem; index: number }) {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const symbol = settings?.currencySymbol || "৳";
  const name = lang === "bn" ? item.nameBn : item.nameEn;
  const hasDiscount = item.discountedPrice != null && item.discountedPrice < item.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: EASE }}
      className="w-[280px] sm:w-[320px] shrink-0 snap-start lg:w-auto"
    >
      <Link
        to={`/food/${item.id}`}
        className="group block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
      >
        <div className="relative img-zoom rounded-lg overflow-hidden aspect-[16/10] border border-border group-hover:border-[var(--gold)]/60 transition-colors">
          <img src={item.image} alt={name} loading="lazy" className="w-full h-full object-cover" />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--gold)] text-white text-[10px] font-bold uppercase tracking-[0.14em]">
            {t("common.chefSpecial")}
          </span>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70" />
        </div>
        <div className="pt-4">
          <h3 className="font-display text-lg lg:text-xl font-semibold group-hover:text-[var(--gold)] transition-colors">
            {name}
          </h3>
          <p className="mt-1.5 text-[13px] text-muted-foreground leading-relaxed line-clamp-2">
            {lang === "bn" ? item.descriptionBn : item.descriptionEn}
          </p>
          <p className="mt-2 text-[var(--gold)] font-bold" dir="ltr">
            {formatPrice(hasDiscount ? (item.discountedPrice as number) : item.price, symbol, lang)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

function ChefSpecials() {
  const { t } = useI18n();
  const q = useQuery({
    queryKey: ["home-specials"],
    queryFn: () => publicApi.getMenuItems({ special: true, limit: 4 }),
  });
  const items = q.data?.items ?? [];

  return (
    <section className="py-14 lg:py-20 bg-[var(--card)] border-y border-[var(--gold)]/30">
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.chef.eyebrow")}
          title={t("home.chef.title")}
          subtitle={t("home.chef.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={4} aspect="aspect-[16/10]" />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && items.length > 0 && (
          <>
            <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory lg:grid lg:grid-cols-2 xl:grid-cols-4 lg:overflow-visible lg:pb-0">
              {items.map((item, i) => (
                <SpecialCard key={item.id} item={item} index={i} />
              ))}
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: EASE }}
              className="max-w-3xl mx-auto text-center mt-12 lg:mt-16"
            >
              <Quote className="w-7 h-7 text-[var(--gold)] mx-auto mb-5" aria-hidden />
              <blockquote className="font-display italic text-xl lg:text-2xl leading-relaxed text-foreground/85">
                “{t("home.chef.quote")}”
              </blockquote>
              <p className="mt-5 text-[11px] uppercase tracking-[0.3em] text-[var(--gold)]">
                {t("home.chef.quoteAuthor")}
              </p>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}

// ---------------- 6. Today's special offers ----------------

function Offers() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const q = useQuery({ queryKey: ["home-offers"], queryFn: () => publicApi.getOffers() });
  const offers = (q.data?.offers ?? []).slice(0, 3);

  const copyCode = (code: string) => {
    const done = () => toast.success(t("home.offers.copied"));
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(done);
    } else {
      done();
    }
  };

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.offers.eyebrow")}
          title={t("home.offers.title")}
          subtitle={t("home.offers.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={3} />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && offers.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
              {offers.map((o, i) => (
                <motion.article
                  key={o.id}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: (i % 3) * 0.08, ease: EASE }}
                  className="bg-card border border-border rounded-lg overflow-hidden hover:border-[var(--gold)]/50 hover-lift"
                >
                  <div className="relative img-zoom aspect-[16/9]">
                    <img
                      src={o.image || settings?.heroImage || ""}
                      alt={lang === "bn" ? o.titleBn : o.titleEn}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    {o.discountPercent ? (
                      <span
                        className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--wine)] text-white text-[11px] font-bold tracking-wide"
                        dir="ltr"
                      >
                        −{localizeNumber(o.discountPercent, lang)}% {t("common.off")}
                      </span>
                    ) : null}
                  </div>
                  <div className="p-4 lg:p-5">
                    <h3 className="font-display text-lg font-semibold leading-snug">
                      {lang === "bn" ? o.titleBn : o.titleEn}
                    </h3>
                    <p className="mt-1.5 text-[13px] text-muted-foreground leading-relaxed line-clamp-2">
                      {lang === "bn" ? o.descriptionBn : o.descriptionEn}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                      {o.code ? (
                        <button
                          onClick={() => copyCode(o.code as string)}
                          aria-label={`${t("home.offers.codeLabel")}: ${o.code}`}
                          className="inline-flex items-center gap-2 min-h-11 px-3 rounded-md border border-dashed border-[var(--gold)] font-mono text-xs text-[var(--gold)] hover:bg-[var(--gold)]/10 transition-colors"
                        >
                          <span className="font-sans">{t("home.offers.codeLabel")}</span>
                          <span dir="ltr">{o.code}</span>
                        </button>
                      ) : (
                        <span />
                      )}
                      {o.validUntil ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <CalendarDays className="w-3.5 h-3.5 text-[var(--gold)]" aria-hidden />
                          {t("home.offers.validUntil")} {formatDate(o.validUntil, lang)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 py-3 text-xs uppercase tracking-[0.3em] text-[var(--gold)] hover:gap-3.5 transition-all"
              >
                {t("common.viewAll")} <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ---------------- 7. Gallery preview ----------------

const SPANS = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
];

function GalleryPreview() {
  const { t, lang } = useI18n();
  const q = useQuery({ queryKey: ["home-gallery"], queryFn: () => publicApi.getGallery() });
  const images = (q.data?.images ?? []).slice(0, 6);

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.gallery.eyebrow")}
          title={t("home.gallery.title")}
          subtitle={t("home.gallery.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={6} />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && images.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] md:auto-rows-[170px] gap-3 lg:gap-4">
              {images.map((img, i) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: (i % 4) * 0.07, ease: EASE }}
                  className={`group relative img-zoom rounded-lg overflow-hidden border border-border ${
                    SPANS[i] ?? "col-span-1 row-span-1"
                  }`}
                >
                  <img
                    src={img.image}
                    alt={lang === "bn" ? img.titleBn : img.titleEn}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="font-display text-white text-sm leading-tight">
                      {lang === "bn" ? img.titleBn : img.titleEn}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 py-3 text-xs uppercase tracking-[0.3em] text-[var(--gold)] hover:gap-3.5 transition-all"
              >
                {t("common.viewAll")} <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ---------------- 8. Testimonials ----------------

function Testimonials() {
  const { t, lang } = useI18n();
  const q = useQuery({ queryKey: ["home-reviews"], queryFn: () => publicApi.getReviews(1, 6) });
  const reviews = (q.data?.reviews ?? []).slice(0, 3);
  const stats = q.data?.stats;

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.testimonials.eyebrow")}
          title={t("home.testimonials.title")}
          subtitle={t("home.testimonials.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={3} />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && reviews.length > 0 && (
          <>
            {stats && (
              <div className="flex items-center justify-center gap-2.5 -mt-4 mb-10 text-sm text-muted-foreground">
                <span className="font-semibold text-[var(--gold)]" dir="ltr">
                  {localizeNumber(stats.avg.toFixed(1), lang)} ★
                </span>
                <span aria-hidden>·</span>
                <span dir="ltr">
                  {localizeNumber(stats.count, lang)}+ {t("home.testimonials.reviewsWord")}
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
              {reviews.map((r, i) => (
                <motion.figure
                  key={r.id}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: (i % 3) * 0.08, ease: EASE }}
                  className="flex flex-col h-full bg-card border border-border rounded-lg p-5 lg:p-6 hover:border-[var(--gold)]/50 transition-colors"
                >
                  <div className="flex gap-1" role="img" aria-label={`${r.rating}/5`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        aria-hidden
                        className={`w-4 h-4 ${
                          s <= r.rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-border"
                        }`}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 font-display italic text-[15px] lg:text-base leading-relaxed text-foreground/85">
                    “{r.comment}”
                  </blockquote>
                  <figcaption className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold">{r.customerName}</span>
                    <span className="text-muted-foreground">{formatDate(r.createdAt, lang)}</span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ---------------- 9. Reservation CTA band ----------------

function ReservationBand() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();

  return (
    <section className="relative py-16 lg:py-24 overflow-hidden">
      {settings?.heroImage && (
        <>
          <img
            src={settings.heroImage}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-50"
          />
          <div className="absolute inset-0 bg-black/75" aria-hidden />
        </>
      )}
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative z-10 container mx-auto px-4 lg:px-6 text-center"
      >
        <span className="text-[11px] uppercase tracking-[0.35em] font-semibold text-[var(--gold)]">
          {t("home.cta.eyebrow")}
        </span>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-3">
          {t("home.cta.title")}
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-white/70 text-sm lg:text-base">{t("home.cta.subtitle")}</p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={() => navigate("/reservation")}
            className="min-h-11 px-8 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
          >
            {t("nav.reserveTable")}
          </Button>
          {settings?.phone && (
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-2 min-h-11 px-2 text-white/80 hover:text-[var(--gold)] transition-colors text-sm"
            >
              <Phone className="w-4 h-4 text-[var(--gold)]" aria-hidden />
              <span className="text-[11px] uppercase tracking-[0.2em]">{t("home.cta.callUs")}</span>
              <span className="font-semibold" dir="ltr">
                {localizeNumber(settings.phone, lang)}
              </span>
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
}

// ---------------- 10. Location & hours ----------------

function LocationHours() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const hours = parseHours(settings?.openingHours);

  const socials = [
    { url: settings?.socialFacebook, icon: Facebook, label: "Facebook" },
    { url: settings?.socialInstagram, icon: Instagram, label: "Instagram" },
    { url: settings?.socialTwitter, icon: Twitter, label: "Twitter" },
    { url: settings?.socialYoutube, icon: Youtube, label: "YouTube" },
  ].filter((s) => s.url);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings?.addressEn || "")}`;

  interface Detail {
    icon: typeof MapPin;
    labelKey: string;
    value: string;
    href?: string;
    ltr?: boolean;
  }
  const details: Detail[] = [
    {
      icon: MapPin,
      labelKey: "home.location.address",
      value: lang === "bn" ? settings?.addressBn || "" : settings?.addressEn || "",
    },
    {
      icon: Phone,
      labelKey: "home.location.phone",
      value: settings?.phone ? localizeNumber(settings.phone, lang) : "",
      href: settings?.phone ? `tel:${settings.phone}` : undefined,
      ltr: true,
    },
    {
      icon: Mail,
      labelKey: "home.location.email",
      value: settings?.email || "",
      href: settings?.email ? `mailto:${settings.email}` : undefined,
    },
  ];

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("home.location.eyebrow")}
          title={t("home.location.title")}
          subtitle={t("home.location.subtitle")}
        />
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Contact details */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="space-y-4"
          >
            {details.map(({ icon: Icon, labelKey, value, href, ltr }) => (
              <div key={labelKey} className="flex gap-4 bg-card border border-border rounded-lg p-4 lg:p-5">
                <span className="w-11 h-11 rounded-full border border-[var(--gold)]/50 text-[var(--gold)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
                    {t(labelKey)}
                  </p>
                  {href ? (
                    <a
                      href={href}
                      className="block mt-1 text-sm text-foreground/85 leading-relaxed hover:text-[var(--gold)] transition-colors break-words"
                      dir={ltr ? "ltr" : undefined}
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-foreground/85 leading-relaxed">{value}</p>
                  )}
                </div>
              </div>
            ))}
            {socials.length > 0 && (
              <div className="flex items-center gap-4 pt-2">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
                  {t("footer.followUs")}
                </p>
                <div className="flex items-center gap-2.5">
                  {socials.map(({ url, icon: Icon, label }) => (
                    <a
                      key={label}
                      href={url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-11 h-11 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-[var(--gold)] hover:border-[var(--gold)]/60 transition-colors"
                    >
                      <Icon className="w-4 h-4" aria-hidden />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Opening hours */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="bg-card border border-border rounded-lg p-5 lg:p-6"
          >
            <h3 className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-5">
              {t("footer.hoursTitle")}
            </h3>
            <ul>
              {DAY_KEYS.map((day) => {
                const h = hours?.[day];
                return (
                  <li
                    key={day}
                    className="flex items-center justify-between gap-4 py-2.5 border-b border-border/60 last:border-0"
                  >
                    <span className="text-sm text-muted-foreground">{t(`footer.days.${day}`)}</span>
                    {h?.closed ? (
                      <span className="text-sm font-medium text-[var(--wine)]">{t("footer.closed")}</span>
                    ) : h ? (
                      <span className="text-sm text-foreground/90" dir="ltr">
                        {localizeNumber(h.open, lang)} – {localizeNumber(h.close, lang)}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </div>

        <div className="mt-10 text-center lg:text-left">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 min-h-11 px-7 rounded-md bg-[var(--gold)] text-white text-sm font-medium hover:bg-[var(--gold-soft)] transition-colors"
          >
            <Navigation className="w-4 h-4" aria-hidden />
            {t("contact.directions")}
          </a>
        </div>
      </div>
    </section>
  );
}

// ---------------- View ----------------

export function HomeView() {
  return (
    <>
      <Hero />
      <Intro />
      <Featured />
      <Categories />
      <ChefSpecials />
      <Offers />
      <GalleryPreview />
      <Testimonials />
      <ReservationBand />
      <LocationHours />
    </>
  );
}
