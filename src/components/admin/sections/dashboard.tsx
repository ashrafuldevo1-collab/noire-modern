"use client";

// NOIRÉ — Admin dashboard: stats overview, revenue chart, popular dishes,
// recent orders / reservations and the admin activity feed.

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  CalendarCheck,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader, StatCard, StatusBadge } from "@/components/admin/shared";
import { ErrorState } from "@/components/shared/ui-bits";
import { adminApi } from "@/lib/api-client";
import type { AdminStats } from "@/lib/types";
import { useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { formatDate, formatDateTime, formatPrice, localizeNumber } from "@/lib/i18n";

/** Map an activity action string to its glyph. */
export function activityIcon(action: string): LucideIcon {
  if (action.startsWith("LOGIN")) return LogIn;
  if (action.startsWith("CREATE_")) return Plus;
  if (action.startsWith("UPDATE_")) return Pencil;
  if (action.startsWith("DELETE_")) return Trash2;
  return Activity;
}

export function AdminDashboard() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();
  const symbol = settings?.currencySymbol ?? "৳";

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: adminApi.stats,
    refetchInterval: 60_000,
  });

  const stats = data as AdminStats | undefined;

  const chartData = (stats?.revenue7d ?? []).map((d) => ({
    label: new Date(`${d.date}T00:00:00`).toLocaleDateString(
      lang === "bn" ? "bn-BD" : "en-GB",
      { weekday: "short" }
    ),
    total: d.total,
  }));

  const recentOrders = stats?.recentOrders ?? [];
  const recentReservations = stats?.recentReservations ?? [];
  const activities = stats?.recentActivities ?? [];
  const popular = stats?.popularDishes ?? [];

  if (isError) {
    return (
      <div>
        <AdminPageHeader
          title={t("admin.dashboard.title")}
          subtitle={t("admin.dashboard.subtitle")}
        />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title={t("admin.dashboard.title")}
        subtitle={t("admin.dashboard.subtitle")}
        actions={
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label={t("admin.dashboard.refresh")}
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            {t("admin.dashboard.refresh")}
          </Button>
        }
      />

      {/* ---------- Stat cards ---------- */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 lg:gap-5 mb-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 lg:gap-5 mb-6">
          <StatCard
            label={t("admin.dashboard.totalOrders")}
            value={localizeNumber(stats?.totalOrders ?? 0, lang)}
            hint={`+${localizeNumber(stats?.todayOrders ?? 0, lang)} ${t("admin.dashboard.today")}`}
            icon={<ShoppingBag className="w-4 h-4" />}
          />
          <StatCard
            label={t("admin.dashboard.revenue")}
            value={formatPrice(stats?.todayRevenue ?? 0, symbol, lang)}
            hint={`${t("admin.dashboard.overall")}: ${formatPrice(stats?.totalRevenue ?? 0, symbol, lang)}`}
            icon={<ShoppingBag className="w-4 h-4" />}
            tone="gold"
          />
          <StatCard
            label={t("admin.dashboard.pendingOrders")}
            value={localizeNumber(stats?.pendingOrders ?? 0, lang)}
            hint={`${t("admin.dashboard.today")}: +${localizeNumber(stats?.todayOrders ?? 0, lang)}`}
            icon={<ShoppingBag className="w-4 h-4" />}
            tone="wine"
          />
          <StatCard
            label={t("admin.dashboard.totalReservations")}
            value={localizeNumber(stats?.totalReservations ?? 0, lang)}
            hint={`${t("admin.dashboard.pending")}: ${localizeNumber(stats?.pendingReservations ?? 0, lang)}`}
            icon={<CalendarCheck className="w-4 h-4" />}
          />
          <StatCard
            label={t("admin.dashboard.pendingReservations")}
            value={localizeNumber(stats?.pendingReservations ?? 0, lang)}
            icon={<CalendarCheck className="w-4 h-4" />}
            tone="wine"
          />
          <StatCard
            label={t("admin.dashboard.totalCustomers")}
            value={localizeNumber(stats?.totalCustomers ?? 0, lang)}
            icon={<Users className="w-4 h-4" />}
          />
        </div>
      )}

      {/* ---------- Revenue chart + popular dishes ---------- */}
      <div className="grid lg:grid-cols-2 gap-5 lg:gap-6 mb-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-lg">{t("admin.dashboard.revenue7d")}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[220px] w-full rounded-md" />
            ) : chartData.length === 0 ? (
              <p className="text-sm text-muted-foreground py-16 text-center">
                {t("admin.dashboard.noPopular")}
              </p>
            ) : (
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--gold)", opacity: 0.08 }}
                      content={<RevenueTooltip symbol={symbol} />}
                    />
                    <Bar dataKey="total" fill="var(--gold)" radius={[4, 4, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-lg">{t("admin.dashboard.popularDishes")}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-11 rounded-md" />
                ))}
              </div>
            ) : popular.length === 0 ? (
              <p className="text-sm text-muted-foreground py-16 text-center">
                {t("admin.dashboard.noPopular")}
              </p>
            ) : (
              <div className="space-y-3">
                {popular.map((d, i) => {
                  const name = lang === "bn" ? d.nameBn || d.nameEn : d.nameEn;
                  return (
                    <div key={`${d.nameEn}-${i}`} className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold text-[var(--gold)] w-6 text-right shrink-0">
                        {localizeNumber(i + 1, lang)}
                      </span>
                      {d.image ? (
                        <img
                          src={d.image}
                          alt={name}
                          loading="lazy"
                          className="w-11 h-11 rounded-md object-cover border border-border shrink-0"
                        />
                      ) : (
                        <span className="w-11 h-11 rounded-md bg-muted border border-border flex items-center justify-center text-muted-foreground shrink-0">
                          <UtensilsCrossed className="w-4 h-4" />
                        </span>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{name}</p>
                        <p className="text-xs text-muted-foreground">
                          {localizeNumber(d.qty, lang)} {t("admin.dashboard.sold")}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[var(--gold)] shrink-0">
                        {formatPrice(d.revenue, symbol, lang)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ---------- Recent orders + reservations ---------- */}
      <div className="grid lg:grid-cols-2 gap-5 lg:gap-6 mb-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-lg">{t("admin.dashboard.recentOrders")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 rounded-md" />
                ))}
              </div>
            ) : recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground py-10 text-center">
                {t("common.noResults")}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("admin.orders.orderNumber")}</TableHead>
                    <TableHead>{t("common.customer")}</TableHead>
                    <TableHead>{t("common.total")}</TableHead>
                    <TableHead>{t("common.status")}</TableHead>
                    <TableHead className="hidden md:table-cell">{t("admin.orders.placed")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((o) => (
                    <TableRow
                      key={o.id}
                      onClick={() => navigate("/admin/orders")}
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                    >
                      <TableCell className="font-mono text-xs" dir="ltr">{o.orderNumber}</TableCell>
                      <TableCell className="text-sm">{o.customerName}</TableCell>
                      <TableCell className="text-sm font-semibold text-[var(--gold)]">
                        {formatPrice(o.total, symbol, lang)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={o.status} label={t(`status.${o.status}`)} />
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-xs text-muted-foreground">
                        {formatDateTime(o.createdAt, lang)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-lg">
              {t("admin.dashboard.recentReservations")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 rounded-md" />
                ))}
              </div>
            ) : recentReservations.length === 0 ? (
              <p className="text-sm text-muted-foreground py-10 text-center">
                {t("common.noResults")}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("admin.reservations.resNumber")}</TableHead>
                    <TableHead>{t("admin.reservations.guest")}</TableHead>
                    <TableHead>{t("admin.reservations.dateTime")}</TableHead>
                    <TableHead>{t("admin.reservations.guests")}</TableHead>
                    <TableHead>{t("common.status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentReservations.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs" dir="ltr">{r.reservationNumber}</TableCell>
                      <TableCell className="text-sm">{r.name}</TableCell>
                      <TableCell className="text-xs">
                        {formatDate(r.date, lang)} · {localizeNumber(r.time, lang)}
                      </TableCell>
                      <TableCell className="text-sm">{localizeNumber(r.guests, lang)}</TableCell>
                      <TableCell>
                        <StatusBadge status={r.status} label={t(`status.${r.status}`)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ---------- Activity feed ---------- */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-display text-lg">{t("admin.dashboard.activity")}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-md" />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              {t("admin.dashboard.noActivity")}
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
              {activities.map((a) => {
                const Icon = activityIcon(a.action);
                return (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 py-2.5 border-b border-border/50 last:border-0"
                  >
                    <span className="mt-0.5 w-7 h-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                      <Icon className="w-3.5 h-3.5" aria-hidden />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" dir="ltr">
                        {a.adminEmail} — {a.action}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatDateTime(a.createdAt, lang)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RevenueTooltip({
  active,
  payload,
  symbol,
}: {
  active?: boolean;
  payload?: { value?: number | string }[];
  symbol: string;
}) {
  const { lang } = useI18n();
  if (!active || !payload?.length) return null;
  const value = Number(payload[0]?.value ?? 0);
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-lg">
      <span className="font-semibold text-[var(--gold)]">{formatPrice(value, symbol, lang)}</span>
    </div>
  );
}
