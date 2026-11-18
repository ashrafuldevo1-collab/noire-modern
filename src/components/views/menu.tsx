"use client";

// NOIRÉ — Menu view: searchable, category-filtered dish grid with pagination.

import { useEffect, useState } from "react";
import { motion as m } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { publicApi } from "@/lib/api-client";
import { localizeNumber } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DishCard } from "@/components/shared/dish-card";
import { InnerPageHero, LoadingGrid, ErrorState, EmptyState } from "@/components/shared/ui-bits";
import type { Category } from "@/lib/types";

const PAGE_SIZE = 12;

/** Local elegant pager — ‹ page / pages › using Button variants. */
function MenuPager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  const { t, lang } = useI18n();
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-3 pt-10" aria-label={t("menu.page")}>
      <Button
        variant="outline"
        size="sm"
        className="h-11 w-11 p-0 text-lg"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        aria-label={t("common.back")}
      >
        ‹
      </Button>
      <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground tabular-nums">
        {t("menu.page")} {localizeNumber(page, lang)} / {localizeNumber(pages, lang)}
      </span>
      <Button
        variant="outline"
        size="sm"
        className="h-11 w-11 p-0 text-lg"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        aria-label={t("common.viewDetails")}
      >
        ›
      </Button>
    </nav>
  );
}

export function MenuView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { route, navigate } = useRouter();

  // Category lives in the hash query (#/menu?category=sushi) so links stay shareable.
  const routeCategory = route.query.get("category") || "";

  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);

  // Debounce search input (350ms)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  // Reset to first page whenever filters change (state adjustment during render)
  const filterKey = `${routeCategory}|${debounced}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const categoriesQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => publicApi.getCategories(),
    staleTime: 5 * 60_000,
  });

  const itemsQ = useQuery({
    queryKey: ["menu-items", { category: routeCategory, search: debounced, page }],
    queryFn: () =>
      publicApi.getMenuItems({
        category: routeCategory || undefined,
        search: debounced || undefined,
        page,
        limit: PAGE_SIZE,
      }),
  });

  const categories = (categoriesQ.data?.categories || []).filter((c) => c.isActive !== false);

  const pickCategory = (slug: string) => {
    navigate(slug ? `/menu?category=${slug}` : "/menu", { replace: true });
  };

  const clearFilters = () => {
    setSearch("");
    setDebounced("");
    navigate("/menu", { replace: true });
  };

  const items = itemsQ.data?.items || [];
  const total = itemsQ.data?.total ?? 0;
  const pages = itemsQ.data?.pages ?? 1;
  const activeCategory = categories.find((c) => c.slug === routeCategory);
  const heroImage = settings?.heroImage || "";

  const hero = heroImage ? (
    <InnerPageHero
      title={t("menu.hero.title")}
      subtitle={t("menu.hero.subtitle")}
      image={heroImage}
    />
  ) : (
    <section className="relative h-[46vh] min-h-[320px] max-h-[540px] bg-black flex flex-col items-center justify-end pb-14 lg:pb-20 text-center px-4">
      <h1 className="font-display text-4xl lg:text-6xl font-bold text-white tracking-wide">
        {t("menu.hero.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-white/75 text-sm lg:text-base leading-relaxed">
        {t("menu.hero.subtitle")}
      </p>
    </section>
  );

  return (
    <div>
      {hero}

      {/* Sticky filter bar — search + category pills */}
      <div className="sticky top-16 lg:top-[72px] z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 lg:px-6 py-3.5">
          <div className="flex flex-col gap-3.5" role="region" aria-label={t("menu.filters.label")}>
            {/* Search */}
            <div className="relative max-w-md w-full mx-auto">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("menu.searchPlaceholder")}
                aria-label={t("menu.searchPlaceholder")}
                className="pl-10 pr-10 h-11 rounded-full bg-card border-border focus-visible:ring-[var(--gold)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label={t("menu.clearFilters")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 lg:flex-wrap lg:justify-center lg:overflow-visible">
              <button
                type="button"
                onClick={() => pickCategory("")}
                aria-pressed={!routeCategory}
                className={`shrink-0 min-h-[44px] px-5 rounded-full text-xs font-semibold uppercase tracking-[0.15em] transition-all border ${
                  !routeCategory
                    ? "bg-[var(--gold)] text-white border-transparent shadow-md"
                    : "bg-card border-border text-muted-foreground hover:border-[var(--gold)]/60 hover:text-foreground"
                }`}
              >
                {t("menu.filters.all")}
              </button>
              {categories.map((c: Category & { itemCount?: number }) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pickCategory(c.slug)}
                  aria-pressed={routeCategory === c.slug}
                  className={`shrink-0 min-h-[44px] px-5 rounded-full text-xs font-semibold uppercase tracking-[0.15em] transition-all border flex items-center gap-2 ${
                    routeCategory === c.slug
                      ? "bg-[var(--gold)] text-white border-transparent shadow-md"
                      : "bg-card border-border text-muted-foreground hover:border-[var(--gold)]/60 hover:text-foreground"
                  }`}
                >
                  {lang === "bn" ? c.nameBn : c.nameEn}
                  {typeof c.itemCount === "number" && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                        routeCategory === c.slug ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {localizeNumber(c.itemCount, lang)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <section className="py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-6">
          {/* Context line */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-baseline justify-center gap-3 mb-10"
          >
            <h2 className="font-display text-2xl lg:text-3xl font-semibold">
              {activeCategory
                ? lang === "bn"
                  ? activeCategory.nameBn
                  : activeCategory.nameEn
                : t("menu.filters.all")}
            </h2>
            {!itemsQ.isLoading && (
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {localizeNumber(total, lang)} {t("menu.resultsCount")}
              </span>
            )}
          </m.div>

          {itemsQ.isLoading ? (
            <LoadingGrid count={8} />
          ) : itemsQ.isError ? (
            <ErrorState onRetry={() => itemsQ.refetch()} />
          ) : items.length === 0 ? (
            <EmptyState
              title={t("menu.empty.title")}
              description={t("menu.empty.desc")}
              action={
                <Button
                  onClick={clearFilters}
                  className="mt-3 min-h-[44px] bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] rounded-full px-6"
                >
                  {t("menu.clearFilters")}
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
                {items.map((item, i) => (
                  <DishCard key={item.id} item={item} index={i} />
                ))}
              </div>
              <MenuPager page={itemsQ.data?.page ?? page} pages={pages} onPage={setPage} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
