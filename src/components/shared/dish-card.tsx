"use client";

import { motion } from "framer-motion";
import { Plus, Flame, Clock } from "lucide-react";
import { Link, useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { formatPrice } from "@/lib/i18n";
import { useCartStore } from "@/lib/store";
import { toast } from "sonner";
import type { MenuItem } from "@/lib/types";

function localizedName(item: MenuItem, lang: string) {
  return lang === "bn" ? item.nameBn : item.nameEn;
}

export function DishCard({ item, index = 0 }: { item: MenuItem; index?: number }) {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  const symbol = settings?.currencySymbol || "৳";
  const name = localizedName(item, lang);
  const hasDiscount = item.discountedPrice != null && item.discountedPrice < item.price;
  const discountPct = hasDiscount
    ? Math.round(((item.price - (item.discountedPrice as number)) / item.price) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!item.isAvailable) return;
    addItem({
      id: item.id,
      nameEn: item.nameEn,
      nameBn: item.nameBn,
      image: item.image,
      price: hasDiscount ? (item.discountedPrice as number) : item.price,
    });
    toast.success(t("common.addedToCart"), {
      description: name,
    });
  };

  const goToOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.navigate("/order");
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Link
        to={`/food/${item.id}`}
        className="block rounded-lg overflow-hidden bg-card border border-border hover:border-[var(--gold)]/45 hover-lift focus-visible:ring-2 focus-visible:ring-[var(--gold)] outline-none"
      >
        {/* Image */}
        <div className="relative img-zoom aspect-[4/3]">
          { }
          <img
            src={item.image}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70" />
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="px-2.5 py-1 rounded-full bg-[var(--wine)] text-white text-[11px] font-bold tracking-wide">
                −{discountPct}% {t("common.off")}
              </span>
            )}
            {item.isChefsSpecial && (
              <span className="px-2.5 py-1 rounded-full bg-[var(--gold)] text-white text-[10px] font-bold uppercase tracking-[0.14em]">
                {t("common.chefSpecial")}
              </span>
            )}
            {item.isPopular && !item.isChefsSpecial && (
              <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur text-[var(--gold)] border border-[var(--gold)]/50 text-[10px] font-bold uppercase tracking-[0.14em]">
                {t("common.popular")}
              </span>
            )}
          </div>
          {!item.isAvailable && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="px-4 py-2 rounded-full bg-black/80 border border-white/20 text-white text-xs font-bold uppercase tracking-[0.2em]">
                {t("common.soldOut")}
              </span>
            </div>
          )}
          {/* Quick actions on hover */}
          {item.isAvailable && (
            <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              <button
                onClick={handleAdd}
                aria-label={`${t("common.addToCart")} — ${name}`}
                className="w-10 h-10 rounded-full bg-[var(--gold)] text-white flex items-center justify-center shadow-lg hover:bg-[var(--gold-soft)] transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
              <button
                onClick={goToOrder}
                aria-label={`${t("common.orderNow")} — ${name}`}
                className="h-10 px-4 rounded-full bg-black/75 backdrop-blur border border-white/25 text-white text-[11px] font-semibold uppercase tracking-wider hover:border-[var(--gold)] transition-colors"
              >
                {t("common.orderNow")}
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 lg:p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="font-display text-lg lg:text-xl font-semibold leading-snug group-hover:text-[var(--gold)] transition-colors line-clamp-1">
              {name}
            </h3>
            <div className="text-right shrink-0">
              {hasDiscount ? (
                <div className="flex flex-col items-end leading-tight">
                  <span className="text-[var(--gold)] font-bold text-base lg:text-lg">
                    {formatPrice(item.discountedPrice as number, symbol, lang)}
                  </span>
                  <span className="text-xs text-muted-foreground line-through">
                    {formatPrice(item.price, symbol, lang)}
                  </span>
                </div>
              ) : (
                <span className="text-[var(--gold)] font-bold text-base lg:text-lg">
                  {formatPrice(item.price, symbol, lang)}
                </span>
              )}
            </div>
          </div>
          <p className="text-[13px] text-muted-foreground leading-relaxed line-clamp-2 mb-3">
            {lang === "bn" ? item.descriptionBn : item.descriptionEn}
          </p>
          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.12em] text-muted-foreground/80">
            {item.category && <span>{lang === "bn" ? item.category.nameBn : item.category.nameEn}</span>}
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {item.prepTime} {t("common.minutes")}
            </span>
            {item.calories ? (
              <span className="flex items-center gap-1">
                <Flame className="w-3 h-3" /> {item.calories}
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
