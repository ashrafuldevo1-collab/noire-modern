"use client";

// NOIRÉ — Offers view: elegant promo cards with copyable codes and validity windows.

import { motion as m } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Copy, Info, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { publicApi } from "@/lib/api-client";
import { formatDate, localizeNumber } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { InnerPageHero, LoadingGrid, ErrorState, EmptyState } from "@/components/shared/ui-bits";
import type { Offer } from "@/lib/types";

function OfferCard({ offer, index }: { offer: Offer; index: number }) {
  const { t, lang } = useI18n();

  const title = lang === "bn" ? offer.titleBn : offer.titleEn;
  const desc = lang === "bn" ? offer.descriptionBn : offer.descriptionEn;

  const copyCode = async () => {
    if (!offer.code) return;
    try {
      await navigator.clipboard.writeText(offer.code);
      toast.success(t("offers.copied"));
    } catch {
      toast.error(t("offers.copyFailed"));
    }
  };

  return (
    <m.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="group relative rounded-lg overflow-hidden bg-card border border-border hover:border-[var(--gold)]/45 hover-lift"
    >
      {/* Corner ribbon */}
      {offer.discountPercent != null && offer.discountPercent > 0 && (
        <span className="absolute top-0 right-0 z-10 -translate-y-0 rotate-90 translate-x-0 origin-top-right bg-[var(--wine)] text-white text-[11px] font-bold uppercase tracking-wider px-5 py-1.5 rounded-bl-lg">
          −{localizeNumber(offer.discountPercent, lang)}% {t("common.off")}
        </span>
      )}

      {/* Image */}
      <div className="relative h-52 img-zoom bg-muted">
        {offer.image ? (
          <img src={offer.image} alt={title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--gold-muted)] via-black/10 to-black/30 flex items-center justify-center">
            <TicketPercent className="w-10 h-10 text-[var(--gold)]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
      </div>

      {/* Body */}
      <div className="p-4 lg:p-5 flex flex-col gap-3.5">
        <div>
          <h3 className="font-display text-xl lg:text-2xl font-semibold leading-snug group-hover:text-[var(--gold)] transition-colors">
            {title}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-3">{desc}</p>
        </div>

        {/* Promo code */}
        {offer.code && (
          <div className="flex items-center gap-2.5">
            <span
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-md border border-dashed border-[var(--gold)]/70 bg-[var(--gold-muted)]/40 text-center font-mono text-sm font-bold tracking-[0.2em] text-[var(--gold)] truncate"
              title={t("offers.promoCode")}
            >
              {offer.code}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyCode}
              aria-label={t("offers.copy")}
              className="h-11 w-11 p-0 shrink-0 hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Validity */}
        {(offer.validFrom || offer.validUntil) && (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="w-3.5 h-3.5 text-[var(--gold)]" />
            {offer.validFrom && offer.validUntil
              ? `${t("offers.validFrom")} ${formatDate(offer.validFrom, lang)} · ${t("offers.validUntil")} ${formatDate(offer.validUntil, lang)}`
              : offer.validUntil
                ? `${t("offers.validUntil")} ${formatDate(offer.validUntil, lang)}`
                : `${t("offers.validFrom")} ${formatDate(offer.validFrom as string, lang)}`}
          </p>
        )}

        <div className="pt-1">
          <Link
            to="/menu"
            className="inline-flex items-center justify-center w-full min-h-[44px] px-6 rounded-md bg-[var(--gold)] text-white text-sm font-semibold hover:bg-[var(--gold-soft)] transition-colors"
          >
            {t("offers.browseMenu")}
          </Link>
        </div>
      </div>
    </m.article>
  );
}

export function OffersView() {
  const { t } = useI18n();
  const { settings } = useSettings();

  const q = useQuery({
    queryKey: ["offers"],
    queryFn: () => publicApi.getOffers(),
  });

  const offers = (q.data?.offers || []).filter((o) => o.isActive !== false);
  const heroImage = settings?.heroImage || "";

  const hero = heroImage ? (
    <InnerPageHero title={t("offers.hero.title")} subtitle={t("offers.hero.subtitle")} image={heroImage} />
  ) : (
    <section className="relative h-[46vh] min-h-[320px] max-h-[540px] bg-black flex flex-col items-center justify-end pb-14 lg:pb-20 text-center px-4">
      <h1 className="font-display text-4xl lg:text-6xl font-bold text-white tracking-wide">
        {t("offers.hero.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-white/75 text-sm lg:text-base">{t("offers.hero.subtitle")}</p>
    </section>
  );

  return (
    <div>
      {hero}

      <section className="py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-6">
          {q.isLoading ? (
            <LoadingGrid count={4} />
          ) : q.isError ? (
            <ErrorState onRetry={() => q.refetch()} />
          ) : offers.length === 0 ? (
            <EmptyState
              title={t("offers.empty.title")}
              description={t("offers.empty.desc")}
              action={
                <Link
                  to="/menu"
                  className="mt-3 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--gold)] text-white text-sm font-semibold hover:bg-[var(--gold-soft)] transition-colors"
                >
                  {t("offers.browseMenu")}
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                {offers.map((offer, i) => (
                  <OfferCard key={offer.id} offer={offer} index={i} />
                ))}
              </div>

              {/* Terms note */}
              <m.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="mt-12 flex items-start justify-center gap-2 text-xs text-muted-foreground italic max-w-3xl mx-auto text-center leading-relaxed"
              >
                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--gold)]" />
                {t("offers.note")}
              </m.p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
