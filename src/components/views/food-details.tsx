"use client";

// NOIRÉ — Food details view: cinematic dish page with add-to-cart, reviews, related dishes.

import { useMemo, useState } from "react";
import { motion as m } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Flame,
  ChefHat,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { publicApi } from "@/lib/api-client";
import { formatPrice, formatDate, localizeNumber } from "@/lib/i18n";
import { useCartStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DishCard } from "@/components/shared/dish-card";
import { ErrorState, EmptyState } from "@/components/shared/ui-bits";
import type { MenuItem, Review } from "@/lib/types";

const MAX_QTY = 50;

/** Small gold star row (read-only). */
function Stars({ rating, size = 4 }: { rating: number; size?: number }) {
  const { lang, t } = useI18n();
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${localizeNumber(rating, lang)} ${t("reviews.starsAria")}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          style={{ width: `${size * 4}px`, height: `${size * 4}px` }}
          className={i < Math.round(rating) ? "fill-[var(--gold)] text-[var(--gold)]" : "text-muted-foreground/40"}
        />
      ))}
    </span>
  );
}

/** Review card used in the dish page. */
function DishReview({ review, index }: { review: Review; index: number }) {
  const { t, lang } = useI18n();
  return (
    <m.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
      className="rounded-lg border border-border bg-card p-4 lg:p-5"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <Stars rating={review.rating} size={3.5} />
        <span className="text-[11px] text-muted-foreground">{formatDate(review.createdAt, lang)}</span>
      </div>
      {review.title && <p className="font-display text-base font-semibold mb-1.5">{review.title}</p>}
      <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
      <p className="mt-3 text-xs font-semibold tracking-wide">{review.customerName}</p>
      <span className="sr-only">{t("common.reviews")}</span>
    </m.article>
  );
}

export function FoodDetailsView({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [qty, setQty] = useState(1);

  const q = useQuery({
    queryKey: ["menu-item", id],
    queryFn: () => publicApi.getMenuItem(id),
    enabled: Boolean(id),
  });

  const symbol = settings?.currencySymbol || "৳";
  const item: MenuItem | undefined = q.data?.item;
  const related = q.data?.related || [];
  const reviews: Review[] = q.data?.reviews || [];

  const name = item ? (lang === "bn" ? item.nameBn : item.nameEn) : "";
  const description = item ? (lang === "bn" ? item.descriptionBn : item.descriptionEn) : "";
  const hasDiscount = item ? item.discountedPrice != null && item.discountedPrice < item.price : false;
  const effectivePrice = hasDiscount ? (item!.discountedPrice as number) : (item?.price ?? 0);
  const discountPct =
    hasDiscount && item ? Math.round(((item.price - (item.discountedPrice as number)) / item.price) * 100) : 0;

  const ingredients = useMemo(() => {
    if (!item) return [];
    const raw = lang === "bn" ? item.ingredientsBn || item.ingredientsEn : item.ingredientsEn || item.ingredientsBn;
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [item, lang]);

  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const addToCart = (quantity: number) => {
    if (!item || !item.isAvailable) return;
    addItem(
      { id: item.id, nameEn: item.nameEn, nameBn: item.nameBn, image: item.image, price: effectivePrice },
      quantity
    );
    toast.success(t("common.addedToCart"), { description: name });
  };

  // ---------- Loading skeleton ----------
  if (q.isLoading) {
    return (
      <div className="py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-6">
          <Skeleton className="h-9 w-36 mb-8 rounded-md" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-14 w-full" />
              <div className="flex gap-3 pt-2">
                <Skeleton className="h-12 flex-1" />
                <Skeleton className="h-12 flex-1" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Error / not found ----------
  if (q.isError) {
    return (
      <div className="py-20">
        <ErrorState onRetry={() => q.refetch()} />
        <div className="flex justify-center mt-4">
          <Button variant="outline" onClick={() => navigate("/menu")} className="gap-2 min-h-[44px]">
            <ArrowLeft className="w-4 h-4" /> {t("food.backToMenu")}
          </Button>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="py-20">
        <EmptyState
          title={t("food.notFound.title")}
          description={t("food.notFound.desc")}
          action={
            <Button
              onClick={() => navigate("/")}
              className="mt-3 min-h-[44px] bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] rounded-full px-6"
            >
              {t("common.backHome")}
            </Button>
          }
        />
      </div>
    );
  }

  const categorySlug = item.category?.slug || "";
  const categoryName = item.category ? (lang === "bn" ? item.category.nameBn : item.category.nameEn) : "";

  return (
    <div className="py-10 lg:py-16">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Back */}
        <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <Button
            variant="ghost"
            onClick={() => navigate("/menu")}
            className="gap-2 min-h-[44px] text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> {t("common.back")}
          </Button>
        </m.div>

        {/* Main two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Image */}
          <m.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-lg overflow-hidden border border-border img-zoom aspect-[4/3]"
          >
            <img src={item.image} alt={name} className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {hasDiscount && (
                <span className="px-3 py-1.5 rounded-full bg-[var(--wine)] text-white text-xs font-bold tracking-wide">
                  −{discountPct}% {t("common.off")}
                </span>
              )}
              {item.isChefsSpecial && (
                <span className="px-3 py-1.5 rounded-full bg-[var(--gold)] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
                  {t("common.chefSpecial")}
                </span>
              )}
              {item.isPopular && !item.isChefsSpecial && (
                <span className="px-3 py-1.5 rounded-full bg-black/70 backdrop-blur text-[var(--gold)] border border-[var(--gold)]/50 text-[10px] font-bold uppercase tracking-[0.16em]">
                  {t("common.popular")}
                </span>
              )}
            </div>
            {!item.isAvailable && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="px-5 py-2.5 rounded-full bg-black/80 border border-white/20 text-white text-xs font-bold uppercase tracking-[0.25em]">
                  {t("common.soldOut")}
                </span>
              </div>
            )}
          </m.div>

          {/* Info */}
          <m.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center flex-wrap gap-1 text-xs text-muted-foreground mb-4" aria-label="breadcrumb">
              <Link to="/menu" className="hover:text-[var(--gold)] transition-colors uppercase tracking-[0.15em]">
                {t("nav.menu")}
              </Link>
              {categoryName && (
                <>
                  <ChevronRight className="w-3.5 h-3.5" />
                  <Link
                    to={categorySlug ? `/menu?category=${categorySlug}` : "/menu"}
                    className="hover:text-[var(--gold)] transition-colors uppercase tracking-[0.15em]"
                  >
                    {categoryName}
                  </Link>
                </>
              )}
            </nav>

            <h1 className="font-display text-3xl lg:text-5xl font-bold leading-tight">{name}</h1>

            {avgRating > 0 && (
              <div className="flex items-center gap-2.5 mt-3">
                <Stars rating={avgRating} />
                <span className="text-sm text-muted-foreground">
                  {localizeNumber(Math.round(avgRating * 10) / 10, lang)} · {localizeNumber(reviews.length, lang)}{" "}
                  {t("food.ratingsCount")}
                </span>
              </div>
            )}

            <p className="mt-5 text-sm lg:text-[15px] text-muted-foreground leading-relaxed">{description}</p>

            {/* Ingredients */}
            {ingredients.length > 0 && (
              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-2.5">
                  {t("food.ingredients")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1.5 rounded-full border border-border bg-card text-xs text-muted-foreground"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Meta chips */}
            <div className="flex flex-wrap items-center gap-2.5 mt-6">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5 text-[var(--gold)]" />
                {localizeNumber(item.prepTime, lang)} {t("common.minutes")}
              </span>
              {item.calories ? (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card text-xs text-muted-foreground">
                  <Flame className="w-3.5 h-3.5 text-[var(--gold)]" />
                  {localizeNumber(item.calories, lang)} {t("common.calories")}
                </span>
              ) : null}
              {item.isChefsSpecial && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--gold)]/50 bg-[var(--gold-muted)] text-xs text-[var(--gold)]">
                  <ChefHat className="w-3.5 h-3.5" />
                  {t("food.meta.chefSpecial")}
                </span>
              )}
            </div>

            {/* Price block */}
            <div className="flex items-end gap-3 mt-7">
              <span className="font-display text-3xl lg:text-4xl font-bold text-[var(--gold)]">
                {formatPrice(effectivePrice, symbol, lang)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-muted-foreground line-through mb-1">
                    {formatPrice(item.price, symbol, lang)}
                  </span>
                  <span className="mb-1.5 px-2 py-0.5 rounded bg-[var(--wine)] text-white text-[11px] font-bold">
                    −{discountPct}% {t("common.off")}
                  </span>
                </>
              )}
            </div>

            {/* Quantity + actions */}
            <div className="mt-7 flex flex-col sm:flex-row gap-3.5">
              <div className="flex items-center border border-border rounded-md overflow-hidden bg-card">
                <button
                  type="button"
                  onClick={() => setQty((v) => Math.max(1, v - 1))}
                  disabled={qty <= 1}
                  aria-label={t("food.qtyDecrease")}
                  className="w-11 h-11 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-semibold tabular-nums" aria-live="polite">
                  {localizeNumber(qty, lang)}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((v) => Math.min(MAX_QTY, v + 1))}
                  disabled={qty >= MAX_QTY}
                  aria-label={t("food.qtyIncrease")}
                  className="w-11 h-11 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <Button
                onClick={() => addToCart(qty)}
                disabled={!item.isAvailable}
                className="flex-1 min-h-[44px] bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] rounded-md font-semibold"
              >
                <ShoppingBag className="w-4 h-4" />
                {item.isAvailable ? t("common.addToCart") : t("common.soldOut")}
              </Button>

              <Button
                onClick={() => {
                  addToCart(1);
                  navigate("/order");
                }}
                disabled={!item.isAvailable}
                variant="outline"
                className="flex-1 min-h-[44px] rounded-md font-semibold border-[var(--gold)]/60 hover:border-[var(--gold)] hover:text-[var(--gold)]"
              >
                {t("common.orderNow")}
              </Button>
            </div>
          </m.div>
        </div>

        {/* Reviews */}
        <section className="mt-16 lg:mt-24">
          <m.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between gap-4 mb-8"
          >
            <h2 className="font-display text-2xl lg:text-3xl font-bold">{t("food.reviewsTitle")}</h2>
            {reviews.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Stars rating={avgRating} size={3.5} />
                <span>
                  {localizeNumber(Math.round(avgRating * 10) / 10, lang)} {t("food.avgRating").toLowerCase()}
                </span>
              </div>
            )}
          </m.div>

          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">{t("food.noReviews")}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reviews.map((r, i) => (
                <DishReview key={r.id} review={r} index={i} />
              ))}
            </div>
          )}
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <m.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
              className="font-display text-2xl lg:text-3xl font-bold mb-8 text-center"
            >
              {t("food.related")}
            </m.h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
              {related.map((rel, i) => (
                <DishCard key={rel.id} item={rel} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
