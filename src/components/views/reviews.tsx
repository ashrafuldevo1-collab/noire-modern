"use client";

// NOIRÉ — Reviews view: summary panel, paginated list, and a moderated write-a-review form.

import { useState } from "react";
import { motion as m } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, PenLine, Star } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { ApiError, publicApi } from "@/lib/api-client";
import { formatDate, localizeNumber } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InnerPageHero, ErrorState, EmptyState } from "@/components/shared/ui-bits";
import type { Review } from "@/lib/types";

const PAGE_SIZE = 9;

function Stars({ rating, className = "w-4 h-4" }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${i < Math.round(rating) ? "fill-[var(--gold)] text-[var(--gold)]" : "text-muted-foreground/40"}`}
        />
      ))}
    </span>
  );
}

// ---------------- Summary panel ----------------
function SummaryPanel({
  avg,
  count,
  distribution,
}: {
  avg: number;
  count: number;
  distribution: Record<number, number>;
}) {
  const { t, lang } = useI18n();
  const levels = [5, 4, 3, 2, 1];

  return (
    <m.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-lg border border-border bg-card p-6 lg:p-8 mb-12 flex flex-col md:flex-row items-center gap-8"
    >
      {/* Big average */}
      <div className="flex flex-col items-center text-center shrink-0 md:w-56">
        <span className="text-[11px] uppercase tracking-[0.3em] text-[var(--gold)] font-semibold mb-2">
          {t("reviews.summaryTitle")}
        </span>
        <span className="font-display text-6xl lg:text-7xl font-bold text-[var(--gold)] leading-none tabular-nums">
          {localizeNumber(Math.round(avg * 10) / 10, lang)}
        </span>
        <div className="mt-3">
          <Stars rating={avg} className="w-5 h-5" />
        </div>
        <span className="mt-2 text-xs text-muted-foreground">
          {localizeNumber(count, lang)} {t("reviews.basedOnCount")}
        </span>
      </div>

      {/* Distribution bars */}
      <div className="flex-1 w-full">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground font-semibold mb-3">
          {t("reviews.distribution")}
        </p>
        <div className="space-y-2.5">
          {levels.map((n) => {
            const value = distribution?.[n] || 0;
            const pct = count > 0 ? (value / count) * 100 : 0;
            return (
              <div key={n} className="flex items-center gap-3">
                <span className="w-8 text-xs text-muted-foreground tabular-nums text-right">
                  {localizeNumber(n, lang)}★
                </span>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--gold)] transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-xs text-muted-foreground tabular-nums">
                  {localizeNumber(value, lang)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </m.div>
  );
}

// ---------------- Review card ----------------
function ReviewCard({ review, index }: { review: Review; index: number }) {
  const { t, lang } = useI18n();
  return (
    <m.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-lg border border-border bg-card p-4 lg:p-5 flex flex-col"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <Stars rating={review.rating} />
        <span className="text-[11px] text-muted-foreground shrink-0">{formatDate(review.createdAt, lang)}</span>
      </div>
      {review.title && <p className="font-display text-base font-semibold mb-1.5">{review.title}</p>}
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{review.comment}</p>
      <div className="mt-4 pt-3.5 border-t border-border/60 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-wide">{review.customerName}</span>
        {review.menuItem && (
          <Link
            to={`/food/${review.menuItem.id}`}
            className="text-[11px] uppercase tracking-[0.14em] text-[var(--gold)] hover:underline underline-offset-4 truncate"
          >
            {t("reviews.viewDish")} · {lang === "bn" ? review.menuItem.nameBn : review.menuItem.nameEn}
          </Link>
        )}
      </div>
    </m.article>
  );
}

// ---------------- Write review dialog ----------------
interface FormErrors {
  name?: boolean;
  comment?: boolean;
  rating?: boolean;
}

function WriteReviewDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const resetForm = () => {
    setName("");
    setEmail("");
    setRating(5);
    setTitle("");
    setComment("");
    setErrors({});
  };

  const mutation = useMutation({
    mutationFn: () =>
      publicApi.submitReview({
        customerName: name.trim(),
        email: email.trim() || undefined,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      toast.success(t("reviews.submit.success"));
      resetForm();
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["public-reviews"] });
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error(t("reviews.submit.failed"));
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FormErrors = {
      name: name.trim().length === 0,
      comment: comment.trim().length < 5,
      rating: rating < 1,
    };
    setErrors(next);
    if (next.name || next.comment || next.rating) return;
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{t("reviews.write")}</DialogTitle>
          <DialogDescription>{t("reviews.moderationNote")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Name + email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="review-name">{t("reviews.form.name")}</Label>
              <Input
                id="review-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("reviews.form.namePlaceholder")}
                aria-invalid={errors.name}
                className="min-h-[44px]"
              />
              {errors.name && <p className="text-xs text-[var(--wine)]">{t("form.requiredField")}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="review-email">
                {t("reviews.form.email")} <span className="text-muted-foreground">({t("common.optional")})</span>
              </Label>
              <Input
                id="review-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("form.emailPlaceholder")}
                className="min-h-[44px]"
              />
            </div>
          </div>

          {/* Interactive star rating */}
          <div className="space-y-1.5">
            <Label>{t("reviews.form.rating")}</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${localizeNumber(n, lang)} ${t("reviews.starsAria")}`}
                  aria-pressed={rating === n}
                  className="p-1.5 rounded-md hover:scale-110 transition-transform focus-visible:outline focus-visible:outline-[var(--gold)]"
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      n <= rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-muted-foreground/40"
                    }`}
                  />
                </button>
              ))}
            </div>
            {errors.rating && <p className="text-xs text-[var(--wine)]">{t("reviews.form.selectRating")}</p>}
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="review-title">
              {t("reviews.form.title")} <span className="text-muted-foreground">({t("common.optional")})</span>
            </Label>
            <Input
              id="review-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("reviews.form.titlePlaceholder")}
              className="min-h-[44px]"
            />
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label htmlFor="review-comment">{t("reviews.form.comment")}</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("reviews.form.commentPlaceholder")}
              rows={4}
              aria-invalid={errors.comment}
            />
            {errors.comment && <p className="text-xs text-[var(--wine)]">{t("form.requiredField")}</p>}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-muted-foreground italic max-w-[55%]">{t("reviews.moderationNote")}</p>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="min-h-[44px] px-6 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] rounded-md font-semibold"
            >
              {mutation.isPending ? (
                <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              ) : (
                t("reviews.form.submit")
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------- View ----------------
export function ReviewsView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  const q = useQuery({
    queryKey: ["public-reviews", page],
    queryFn: () => publicApi.getReviews(page, PAGE_SIZE),
  });

  const stats = q.data?.stats;
  const reviews: Review[] = q.data?.reviews || [];
  const pages = q.data?.pages ?? 1;
  const heroImage = settings?.heroImage || "";

  const hero = heroImage ? (
    <InnerPageHero title={t("reviews.hero.title")} subtitle={t("reviews.hero.subtitle")} image={heroImage} />
  ) : (
    <section className="relative h-[46vh] min-h-[320px] max-h-[540px] bg-black flex flex-col items-center justify-end pb-14 lg:pb-20 text-center px-4">
      <h1 className="font-display text-4xl lg:text-6xl font-bold text-white tracking-wide">
        {t("reviews.hero.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-white/75 text-sm lg:text-base">{t("reviews.hero.subtitle")}</p>
    </section>
  );

  return (
    <div>
      {hero}

      <section className="py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-6">
          {/* Write button */}
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center -mt-2 mb-10"
          >
            <Button
              onClick={() => setDialogOpen(true)}
              className="min-h-[44px] px-6 rounded-full bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-semibold gap-2"
            >
              <PenLine className="w-4 h-4" />
              {t("reviews.write")}
            </Button>
          </m.div>

          {q.isLoading ? (
            <div className="space-y-10">
              <div className="rounded-lg border border-border bg-card p-6 lg:p-8 flex flex-col md:flex-row gap-8 items-center">
                <Skeleton className="h-24 w-24 rounded-full" />
                <div className="flex-1 w-full space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-2.5 w-full" />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-44 rounded-lg" />
                ))}
              </div>
            </div>
          ) : q.isError ? (
            <ErrorState onRetry={() => q.refetch()} />
          ) : (
            <>
              {stats && stats.count > 0 && (
                <SummaryPanel avg={stats.avg} count={stats.count} distribution={stats.distribution} />
              )}

              {reviews.length === 0 ? (
                <EmptyState
                  title={t("reviews.empty.title")}
                  description={t("reviews.empty.desc")}
                  action={
                    <Button
                      onClick={() => setDialogOpen(true)}
                      className="mt-3 min-h-[44px] px-6 rounded-full bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-semibold gap-2"
                    >
                      <PenLine className="w-4 h-4" />
                      {t("reviews.write")}
                    </Button>
                  }
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
                    {reviews.map((r, i) => (
                      <ReviewCard key={r.id} review={r} index={i} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pages > 1 && (
                    <nav className="flex items-center justify-center gap-3 pt-10" aria-label={t("common.reviews")}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-11 w-11 p-0"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        aria-label={t("common.back")}
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                      <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground tabular-nums">
                        {localizeNumber(q.data?.page ?? page, lang)} / {localizeNumber(pages, lang)}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-11 w-11 p-0"
                        disabled={page >= pages}
                        onClick={() => setPage((p) => Math.min(pages, p + 1))}
                        aria-label={t("common.viewDetails")}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </nav>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </section>

      <WriteReviewDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
