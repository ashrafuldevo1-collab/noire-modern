"use client";

// NOIRÉ — Gallery view: filter tabs, masonry grid, cinematic lightbox.

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { publicApi } from "@/lib/api-client";
import { localizeNumber } from "@/lib/i18n";
import { InnerPageHero, LoadingGrid, ErrorState, EmptyState } from "@/components/shared/ui-bits";

const CONTAINER = "container mx-auto px-4 lg:px-6";
const EASE = [0.22, 1, 0.36, 1] as const;

const FILTERS = [
  { key: "all", labelKey: "gallery.filter.all" },
  { key: "interior", labelKey: "gallery.filter.interior" },
  { key: "food", labelKey: "gallery.filter.food" },
  { key: "events", labelKey: "gallery.filter.events" },
  { key: "team", labelKey: "gallery.filter.team" },
] as const;

export function GalleryView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const [active, setActive] = useState<string>("all");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const q = useQuery({ queryKey: ["gallery-page"], queryFn: () => publicApi.getGallery() });
  const images = q.data?.images ?? [];
  const filtered = active === "all" ? images : images.filter((i) => (i.category || "").toLowerCase() === active);
  const isOpen = lightbox !== null && !!filtered[lightbox];
  const current = isOpen ? filtered[lightbox as number] : null;

  const catLabel = (cat: string) => {
    const f = FILTERS.find((x) => x.key === cat.toLowerCase());
    return f ? t(f.labelKey) : cat;
  };

  const step = (dir: number) =>
    setLightbox((v) => (v === null ? v : (v + dir + filtered.length) % filtered.length));

  // Escape / arrow keys + body scroll lock while the lightbox is open
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, filtered.length]);

  const selectFilter = (key: string) => {
    setActive(key);
    setLightbox(null);
  };

  return (
    <>
      <InnerPageHero
        title={t("nav.gallery")}
        subtitle={t("gallery.hero.subtitle")}
        image={settings?.heroImage || ""}
      />

      <section className="py-14 lg:py-20">
        <div className={CONTAINER}>
          {/* Filter tabs */}
          <div className="flex flex-wrap justify-center gap-2.5 mb-10 lg:mb-12">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => selectFilter(f.key)}
                aria-pressed={active === f.key}
                className={`min-h-11 px-5 rounded-full text-[11px] uppercase tracking-[0.18em] font-medium border transition-colors ${
                  active === f.key
                    ? "bg-[var(--gold)] text-white border-[var(--gold)]"
                    : "border-border text-muted-foreground hover:border-[var(--gold)]/60 hover:text-[var(--gold)]"
                }`}
              >
                {t(f.labelKey)}
              </button>
            ))}
          </div>

          {q.isLoading && <LoadingGrid count={9} />}
          {q.isError && <ErrorState onRetry={() => q.refetch()} />}
          {!q.isLoading && !q.isError && filtered.length === 0 && (
            <EmptyState title={t("gallery.empty.title")} description={t("gallery.empty.desc")} />
          )}

          {!q.isLoading && !q.isError && filtered.length > 0 && (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
              {filtered.map((img, i) => (
                <motion.button
                  key={img.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.06, ease: EASE }}
                  onClick={() => setLightbox(i)}
                  aria-label={lang === "bn" ? img.titleBn : img.titleEn}
                  className="group relative mb-4 break-inside-avoid w-full rounded-lg overflow-hidden border border-border hover:border-[var(--gold)]/60 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
                >
                  <div className="img-zoom">
                    <img
                      src={img.image}
                      alt={lang === "bn" ? img.titleBn : img.titleEn}
                      loading="lazy"
                      className="w-full h-auto"
                    />
                  </div>
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 pt-12 text-left"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                    <p className="font-display text-white text-base leading-snug">
                      {lang === "bn" ? img.titleBn : img.titleEn}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] mt-1">
                      {catLabel(img.category)}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {current && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={lang === "bn" ? current.titleBn : current.titleEn}
          >
            <div className="absolute inset-0 bg-black/90" onClick={() => setLightbox(null)} aria-hidden />

            <motion.figure
              key={current.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="relative z-10 max-w-5xl w-full flex flex-col items-center"
            >
              <img
                src={current.image}
                alt={lang === "bn" ? current.titleBn : current.titleEn}
                className="max-h-[85vh] w-auto max-w-full rounded-lg object-contain"
              />
              <figcaption className="mt-4 flex items-center justify-between gap-4 w-full text-left">
                <div>
                  <p className="font-display text-white text-lg leading-snug">
                    {lang === "bn" ? current.titleBn : current.titleEn}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] mt-1">
                    {catLabel(current.category)}
                  </p>
                </div>
                <p className="text-xs text-white/60 shrink-0" dir="ltr">
                  {localizeNumber((lightbox as number) + 1, lang)} / {localizeNumber(filtered.length, lang)}
                </p>
              </figcaption>
            </motion.figure>

            {/* Close */}
            <button
              onClick={() => setLightbox(null)}
              aria-label={t("common.close")}
              className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full border border-white/30 bg-black/60 text-white flex items-center justify-center hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
            >
              <X className="w-5 h-5" aria-hidden />
            </button>

            {/* Prev / Next */}
            {filtered.length > 1 && (
              <>
                <button
                  onClick={() => step(-1)}
                  aria-label={t("gallery.prev")}
                  className="absolute left-2 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-white/30 bg-black/60 text-white flex items-center justify-center hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden />
                </button>
                <button
                  onClick={() => step(1)}
                  aria-label={t("gallery.next")}
                  className="absolute right-2 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full border border-white/30 bg-black/60 text-white flex items-center justify-center hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
