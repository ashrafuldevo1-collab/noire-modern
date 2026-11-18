"use client";

// NOIRÉ — Application shell.
// The whole experience is served from the single "/" route; "pages" are views
// switched via the hash router (e.g. #/menu, #/food/<id>, #/admin).

import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useI18n } from "@/components/providers/app-providers";
import { AppProviders } from "@/components/providers/app-providers";
import { RouterProvider, useRouter, useScrollTopOnNavigate, useMounted } from "@/lib/router";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Home as HomeIcon } from "lucide-react";

const loadingFallback = () => <BootSplash />;

function BootSplash() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4" aria-hidden="true">
        <span className="font-display text-2xl font-bold tracking-[0.25em] text-[var(--gold)]">
          NOIRÉ
        </span>
        <span className="w-9 h-9 rounded-full border-2 border-[var(--gold)] border-t-transparent animate-spin" />
        <span className="text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
          Modern Dining
        </span>
      </div>
    </div>
  );
}

const HomeView = dynamic(() => import("@/components/views/home").then((m) => m.HomeView), { loading: loadingFallback });
const AboutView = dynamic(() => import("@/components/views/about").then((m) => m.AboutView), { loading: loadingFallback });
const MenuView = dynamic(() => import("@/components/views/menu").then((m) => m.MenuView), { loading: loadingFallback });
const FoodDetailsView = dynamic(() => import("@/components/views/food-details").then((m) => m.FoodDetailsView), { loading: loadingFallback });
const OffersView = dynamic(() => import("@/components/views/offers").then((m) => m.OffersView), { loading: loadingFallback });
const GalleryView = dynamic(() => import("@/components/views/gallery").then((m) => m.GalleryView), { loading: loadingFallback });
const ReservationView = dynamic(() => import("@/components/views/reservation").then((m) => m.ReservationView), { loading: loadingFallback });
const OrderingView = dynamic(() => import("@/components/views/ordering").then((m) => m.OrderingView), { loading: loadingFallback });
const ContactView = dynamic(() => import("@/components/views/contact").then((m) => m.ContactView), { loading: loadingFallback });
const ReviewsView = dynamic(() => import("@/components/views/reviews").then((m) => m.ReviewsView), { loading: loadingFallback });
const PrivacyView = dynamic(() => import("@/components/views/legal").then((m) => m.PrivacyView), { loading: loadingFallback });
const TermsView = dynamic(() => import("@/components/views/legal").then((m) => m.TermsView), { loading: loadingFallback });
const AdminApp = dynamic(() => import("@/components/admin/admin-app").then((m) => m.AdminApp), { ssr: false, loading: loadingFallback });

function NotFoundView() {
  const { t } = useI18n();
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-5 px-4 text-center">
      <p className="font-display text-7xl lg:text-8xl font-bold text-[var(--gold)]">404</p>
      <h1 className="font-display text-2xl lg:text-3xl font-semibold">{t("notFound.title")}</h1>
      <p className="text-muted-foreground max-w-md text-sm">{t("notFound.desc")}</p>
      <Button onClick={() => (window.location.hash = "#/")} className="mt-2 gap-2">
        <HomeIcon className="w-4 h-4" /> {t("common.backHome")}
      </Button>
    </div>
  );
}

/** Keep browser tab title + favicon in sync with admin-managed settings (SEO). */
function useSeoSync() {
  const { settings } = useSettings();
  const { lang } = useI18n();
  useEffect(() => {
    if (!settings) return;
    document.title = lang === "bn" ? settings.seoTitleBn : settings.seoTitleEn;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", lang === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn);
    }
    if (settings.faviconUrl) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings, lang]);
}

function ViewRouter() {
  // The hash route is invisible to the server, so SSR always renders "/".
  // To guarantee identical server/client markup we show a boot splash during
  // hydration, then swap in the real view — no mismatch possible.
  const mounted = useMounted();
  const { route } = useRouter();
  useScrollTopOnNavigate();
  useSeoSync();

  const [head, second] = route.segments;

  // Admin has its own full-screen layout (no site navbar/footer)
  if (head === "admin") {
    return mounted ? <AdminApp /> : <BootSplash />;
  }

  if (!mounted) {
    return <BootSplash />;
  }

  let view: React.ReactNode;
  switch (head ?? "") {
    case undefined:
    case "":
    case "/":
      view = <HomeView />;
      break;
    case "about":
      view = <AboutView />;
      break;
    case "menu":
      view = <MenuView />;
      break;
    case "food":
      view = second ? <FoodDetailsView id={second} /> : <NotFoundView />;
      break;
    case "offers":
      view = <OffersView />;
      break;
    case "gallery":
      view = <GalleryView />;
      break;
    case "reservation":
      view = <ReservationView />;
      break;
    case "order":
      view = <OrderingView />;
      break;
    case "contact":
      view = <ContactView />;
      break;
    case "reviews":
      view = <ReviewsView />;
      break;
    case "privacy":
      view = <PrivacyView />;
      break;
    case "terms":
      view = <TermsView />;
      break;
    default:
      view = <NotFoundView />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{view}</main>
      <Footer />
    </div>
  );
}

export default function Page() {
  return (
    <AppProviders>
      <RouterProvider>
        <Suspense fallback={null}>
          <ViewRouter />
        </Suspense>
      </RouterProvider>
    </AppProviders>
  );
}
