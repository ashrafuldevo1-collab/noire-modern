"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, ShoppingBag, Sun, Languages, Menu as MenuIcon, X } from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter, useMounted } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useCartStore, cartCount } from "@/lib/store";

const NAV_LINKS = [
  { to: "/", key: "nav.home" },
  { to: "/about", key: "nav.about" },
  { to: "/menu", key: "nav.menu" },
  { to: "/offers", key: "nav.offers" },
  { to: "/gallery", key: "nav.gallery" },
  { to: "/reviews", key: "nav.reviews" },
  { to: "/contact", key: "nav.contact" },
];

export function Navbar() {
  const { t, lang, setLang } = useI18n();
  const { route, navigate } = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCartStore((s) => s.items);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile drawer when the route changes (adjust-during-render pattern)
  const [lastPath, setLastPath] = useState(route.path);
  if (route.path !== lastPath) {
    setLastPath(route.path);
    if (mobileOpen) setMobileOpen(false);
  }

  // The hash route is unknown during SSR — render no active state until mounted
  // to avoid a hydration mismatch (server always sees "/" as the URL).
  const isActive = (to: string) => {
    if (!mounted) return false;
    return to === "/" ? route.path === "/" : route.path.startsWith(to);
  };

  const itemCount = cartCount(items);
  // When the transparent navbar floats over the dark cinematic hero (unscrolled),
  // force light text so it stays readable in BOTH themes.
  const onHero = !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || mobileOpen
          ? "bg-background/85 backdrop-blur-xl border-b border-border shadow-[0_8px_30px_-12px_rgba(0,0,0,0.35)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      {/* announcement strip */}
      <div className="hidden md:block bg-[var(--gold-muted)] border-b border-[var(--gold)]/20 overflow-hidden">
        <div className="container mx-auto px-4 flex items-center justify-center gap-3 py-1.5 text-[11px] tracking-[0.25em] uppercase text-[var(--gold)] font-medium">
          <span className="hidden sm:inline">✦</span>
          <span suppressHydrationWarning>
            {lang === "en"
              ? "Reserve your evening — candlelit tables fill quickly"
              : "আপনার সন্ধ্যা রিজার্ভ করুন — মোমবাতিজ্বালা টেবিল দ্রুত ভরে যায়"}
          </span>
          <span className="hidden sm:inline">✦</span>
        </div>
      </div>

      <nav className="container mx-auto px-4 lg:px-6" aria-label={t("nav.menuLabel")}>
        <div className="flex items-center justify-between h-16 lg:h-[72px]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group" aria-label="NOIRÉ home">
            <span className="relative flex items-center justify-center w-9 h-9 rounded-full border border-[var(--gold)]/60 text-[var(--gold)] font-display font-bold text-lg group-hover:bg-[var(--gold)]/10 transition-colors">
              N
            </span>
            <span className="flex flex-col leading-none">
              <span className={`font-display text-xl lg:text-2xl font-bold tracking-[0.18em] transition-colors ${onHero ? "text-white" : "text-foreground"}`}>
                NOIR<span className="text-[var(--gold)]">É</span>
              </span>
              <span className={`text-[10px] tracking-[0.3em] uppercase mt-1 transition-colors ${onHero ? "text-white/60" : "text-muted-foreground"}`}>
                {t("brand.tagline")}
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden lg:flex items-center gap-6 xl:gap-7">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`relative text-[13px] uppercase tracking-[0.14em] transition-colors hover:text-[var(--gold)] ${
                    isActive(link.to)
                      ? "text-[var(--gold)]"
                      : onHero
                        ? "text-white/85 hover:text-white"
                        : "text-foreground/80"
                  }`}
                >
                  {t(link.key)}
                  {isActive(link.to) && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-2 left-0 right-0 h-px bg-[var(--gold)]"
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-1.5 lg:gap-2.5">
            {/* Language switcher */}
            <div
              className={`hidden sm:flex items-center rounded-full border p-0.5 transition-colors ${
                onHero ? "border-white/30 bg-white/10 backdrop-blur" : "border-border bg-card/60"
              }`}
              role="group"
              aria-label={t("nav.language")}
            >
              <Languages className={`w-3.5 h-3.5 mx-1.5 ${onHero ? "text-white/70" : "text-muted-foreground"}`} aria-hidden />
              {(["en", "bn"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                    lang === l
                      ? "bg-[var(--gold)] text-white"
                      : onHero
                        ? "text-white/80 hover:text-white"
                        : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l === "en" ? "EN" : "বাংলা"}
                </button>
              ))}
            </div>

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label={t("nav.themeToggle")}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                onHero
                  ? "border-white/30 bg-white/10 backdrop-blur text-white/85 hover:text-[var(--gold)] hover:border-[var(--gold)]/60"
                  : "border-border bg-card/60 text-foreground/80 hover:text-[var(--gold)] hover:border-[var(--gold)]/50"
              }`}
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => navigate("/order")}
              aria-label={t("nav.cart")}
              className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                onHero
                  ? "border-white/30 bg-white/10 backdrop-blur text-white/85 hover:text-[var(--gold)] hover:border-[var(--gold)]/60"
                  : "border-border bg-card/60 text-foreground/80 hover:text-[var(--gold)] hover:border-[var(--gold)]/50"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {mounted && itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--wine)] text-white text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Reserve CTA */}
            <button
              onClick={() => navigate("/reservation")}
              className="hidden md:inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[var(--gold)] text-white text-[12px] font-semibold uppercase tracking-[0.12em] hover:bg-[var(--gold-soft)] transition-colors"
            >
              {t("nav.reserveTable")}
            </button>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t("nav.menuLabel")}
              aria-expanded={mobileOpen}
              className={`lg:hidden w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                onHero
                  ? "border-white/30 bg-white/10 backdrop-blur text-white/85"
                  : "border-border bg-card/60 text-foreground/80"
              }`}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden overflow-hidden"
            >
              <ul className="flex flex-col py-3 gap-0.5">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-3 py-2.5 rounded-md text-sm uppercase tracking-[0.12em] transition-colors ${
                        isActive(link.to)
                          ? "text-[var(--gold)] bg-[var(--gold)]/10"
                          : "text-foreground/85 hover:bg-muted"
                      }`}
                    >
                      {t(link.key)}
                    </Link>
                  </li>
                ))}
                <li className="pt-2 px-3 flex items-center gap-2">
                  <button
                    onClick={() => navigate("/reservation")}
                    className="flex-1 h-10 rounded-md bg-[var(--gold)] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                  >
                    {t("nav.reserveTable")}
                  </button>
                  <div className="flex items-center rounded-md border border-border p-0.5">
                    {(["en", "bn"] as const).map((l) => (
                      <button
                        key={l}
                        onClick={() => setLang(l)}
                        aria-pressed={lang === l}
                        className={`px-2.5 py-1.5 rounded text-xs font-semibold ${
                          lang === l ? "bg-[var(--gold)] text-white" : "text-muted-foreground"
                        }`}
                      >
                        {l === "en" ? "EN" : "বাংলা"}
                      </button>
                    ))}
                  </div>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
