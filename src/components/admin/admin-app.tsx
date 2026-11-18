"use client";

// NOIRÉ — Admin application shell: auth gate, cinematic login, sidebar
// navigation with live pending-count badges, and the section switch.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Armchair,
  CalendarCheck,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Images,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu as MenuIcon,
  Percent,
  Settings as SettingsIcon,
  ShoppingBag,
  Star,
  Tags,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { adminApi, type LoginResponse } from "@/lib/api-client";
import { useRouter } from "@/lib/router";
import { localizeNumber } from "@/lib/i18n";
import { useI18n } from "@/components/providers/app-providers";
import { AdminDashboard } from "./sections/dashboard";
import { AdminOrders } from "./sections/orders";
import { AdminReservations } from "./sections/reservations";
import { AdminCustomers } from "./sections/customers";
import { AdminActivity } from "./sections/activity";
import { AdminMenuItems } from "./sections/menu-items";
import { AdminCategories } from "./sections/categories";
import { AdminTables } from "./sections/tables";
import { AdminReviews } from "./sections/reviews";
import { AdminOffers } from "./sections/offers";
import { AdminGallery } from "./sections/gallery";
import { AdminSettings } from "./sections/settings";

// ---------------------------------------------------------------- root

export function AdminApp() {
  const meQuery = useQuery({
    queryKey: ["admin-me"],
    queryFn: adminApi.me,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* brand-consistent gold hairline, like the site footer */}
      <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" aria-hidden />
      {meQuery.isLoading ? (
        <AdminSplash />
      ) : meQuery.isError || !meQuery.data ? (
        <AdminLogin />
      ) : (
        <AdminShell name={meQuery.data.admin.name} email={meQuery.data.admin.email} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- splash

function AdminSplash() {
  const { t } = useI18n();
  return (
    <div className="min-h-[calc(100vh-3px)] flex flex-col items-center justify-center gap-5" role="status">
      <div className="w-20 h-20 rounded-full border border-[var(--gold)]/60 flex items-center justify-center">
        <span className="font-display text-3xl font-semibold text-[var(--gold)]">N</span>
      </div>
      <p className="font-display text-xl tracking-[0.35em]">NOIRÉ</p>
      <div className="w-9 h-9 rounded-full border-2 border-[var(--gold)]/30 border-t-[var(--gold)] animate-spin" aria-hidden />
      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{t("admin.login.splash")}</p>
    </div>
  );
}

// ---------------------------------------------------------------- login

function AdminLogin() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      adminApi.login(email, password),
    onSuccess: (res: LoginResponse) => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["admin-me"] });
      toast.success(t("admin.login.welcome"), { description: res.admin.name });
    },
    onError: (e) => setError(e instanceof Error ? e.message : t("common.error")),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(t("form.requiredField"));
      return;
    }
    login.mutate({ email: email.trim(), password });
  };

  return (
    <div className="min-h-[calc(100vh-3px)] flex items-center justify-center p-4">
      <div className="w-full max-w-md relative overflow-hidden rounded-xl border border-[var(--gold)]/25 bg-card shadow-2xl shadow-black/40 p-6 lg:p-8">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--gold)]/70 to-transparent" aria-hidden />

        {/* Monogram */}
        <div className="flex flex-col items-center gap-3 mb-8 text-center">
          <div className="w-16 h-16 rounded-full border border-[var(--gold)]/70 bg-[var(--gold)]/10 flex items-center justify-center">
            <span className="font-display text-2xl font-semibold text-[var(--gold)]">N</span>
          </div>
          <div>
            <p className="font-display text-2xl tracking-[0.3em]">NOIRÉ</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.35em] text-[var(--gold)]">
              {t("admin.login.title")}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">{t("admin.login.subtitle")}</p>
        </div>

        <form onSubmit={submit} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="admin-email">{t("admin.login.email")}</Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@noire.com"
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">{t("admin.login.password")}</Label>
            <div className="relative">
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t("admin.login.hidePassword") : t("admin.login.showPassword")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden /> : <Eye className="w-4 h-4" aria-hidden />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={login.isPending}
            className="w-full h-11 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-medium"
          >
            {login.isPending && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
            {login.isPending ? t("admin.login.signingIn") : t("admin.login.signIn")}
          </Button>
        </form>

        {/* Demo hint (portfolio preview) */}
        <div className="mt-6 rounded-md border border-dashed border-[var(--gold)]/40 bg-[var(--gold)]/5 px-3.5 py-3 text-xs text-muted-foreground">
          <p>{t("admin.login.demoHint")}</p>
          <p className="mt-1.5 font-mono text-[var(--gold)]" dir="ltr">
            admin@noire.com · Noire@Admin2024
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- shell

const GOLD_BTN = "w-full justify-start gap-3 rounded-md px-3 py-2.5 text-sm transition-colors";

function AdminShell({ name, email }: { name: string; email: string }) {
  const { t, lang } = useI18n();
  const { route, navigate } = useRouter();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: adminApi.stats,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const logout = useMutation({
    mutationFn: adminApi.logout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-me"] });
      toast.success(t("admin.login.signedOut"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const section = route.segments[1] ?? "dashboard";

  const NAV: { id: string; label: string; icon: LucideIcon; badge?: number }[] = [
    { id: "dashboard", label: t("admin.nav.dashboard"), icon: LayoutDashboard },
    { id: "orders", label: t("admin.nav.orders"), icon: ShoppingBag, badge: stats.data?.pendingOrders },
    { id: "reservations", label: t("admin.nav.reservations"), icon: CalendarCheck, badge: stats.data?.pendingReservations },
    { id: "menu-items", label: t("admin.nav.menuItems"), icon: UtensilsCrossed },
    { id: "categories", label: t("admin.nav.categories"), icon: Tags },
    { id: "tables", label: t("admin.nav.tables"), icon: Armchair },
    { id: "reviews", label: t("admin.nav.reviews"), icon: Star },
    { id: "offers", label: t("admin.nav.offers"), icon: Percent },
    { id: "gallery", label: t("admin.nav.gallery"), icon: Images },
    { id: "customers", label: t("admin.nav.customers"), icon: Users },
    { id: "settings", label: t("admin.nav.settings"), icon: SettingsIcon },
    { id: "activity", label: t("admin.nav.activity"), icon: History },
  ];

  const sectionTitle = NAV.find((n) => n.id === section)?.label ?? t("admin.nav.dashboard");

  const navList = (onNavigate?: () => void) => (
    <nav aria-label={t("admin.nav.menu")} className="flex flex-col gap-1 px-3">
      {NAV.map((item) => {
        const active = section === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              navigate(`/admin/${item.id}`);
              onNavigate?.();
            }}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-left transition-colors border-l-2 ${
              active
                ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)] font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/60"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden />
            <span className="flex-1 truncate">{item.label}</span>
            {item.badge ? (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-[var(--wine)] text-white text-[10px] font-semibold flex items-center justify-center">
                {localizeNumber(item.badge, lang)}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="px-5 pt-6 pb-5 border-b border-border/60">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full border border-[var(--gold)]/70 flex items-center justify-center font-display text-lg font-semibold text-[var(--gold)] shrink-0">
          N
        </span>
        <div className="min-w-0">
          <p className="font-display text-lg tracking-[0.22em] leading-none">NOIRÉ</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-[var(--gold)]">
            {t("admin.nav.adminBadge")}
          </p>
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="px-3 py-4 border-t border-border/60">
      <p className="px-3 pb-2 text-xs text-muted-foreground truncate" dir="ltr" title={email}>
        {email}
      </p>
      <button
        type="button"
        onClick={() => navigate("/")}
        className={`flex items-center text-muted-foreground hover:text-foreground hover:bg-muted/60 ${GOLD_BTN} border-l-2 border-transparent`}
      >
        <ExternalLink className="w-4 h-4 shrink-0" aria-hidden />
        {t("admin.actions.viewSite")}
      </button>
      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className={`flex items-center text-[var(--wine)] hover:bg-[var(--wine)]/10 ${GOLD_BTN} border-l-2 border-transparent`}
      >
        {logout.isPending ? (
          <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden />
        ) : (
          <LogOut className="w-4 h-4 shrink-0" aria-hidden />
        )}
        {t("admin.actions.logout")}
      </button>
    </div>
  );

  const content = (() => {
    switch (section) {
      case "orders":
        return <AdminOrders />;
      case "reservations":
        return <AdminReservations />;
      case "menu-items":
        return <AdminMenuItems />;
      case "categories":
        return <AdminCategories />;
      case "tables":
        return <AdminTables />;
      case "reviews":
        return <AdminReviews />;
      case "offers":
        return <AdminOffers />;
      case "gallery":
        return <AdminGallery />;
      case "customers":
        return <AdminCustomers />;
      case "settings":
        return <AdminSettings />;
      case "activity":
        return <AdminActivity />;
      default:
        return <AdminDashboard />;
    }
  })();

  return (
    <div className="flex min-h-[calc(100vh-3px)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col bg-card border-r border-border">
        {brand}
        <div className="flex-1 overflow-y-auto py-4">{navList()}</div>
        {footer}
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 lg:pl-60">
        {/* Mobile topbar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 h-14 px-4 bg-background/95 backdrop-blur border-b border-border">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-10 w-10" aria-label={t("admin.nav.openMenu")}>
                <MenuIcon className="w-5 h-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 flex flex-col bg-card">
              <SheetHeader className="sr-only">
                <SheetTitle>{t("admin.nav.menu")}</SheetTitle>
              </SheetHeader>
              {brand}
              <div className="flex-1 overflow-y-auto py-4">{navList(() => setMobileOpen(false))}</div>
              {footer}
            </SheetContent>
          </Sheet>
          <div className="flex-1 min-w-0">
            <p className="font-display text-base font-semibold truncate">{sectionTitle}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[var(--gold)]/15 text-[var(--gold)] text-xs font-semibold flex items-center justify-center shrink-0" title={name}>
            {name.charAt(0).toUpperCase()}
          </span>
        </header>

        <main className="p-4 lg:p-6">{content}</main>
      </div>
    </div>
  );
}
