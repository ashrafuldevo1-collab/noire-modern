"use client";

// NOIRÉ — Admin orders: filterable list, status pipeline management,
// payment toggling and a detailed order dialog.

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Banknote,
  ChevronsUpDown,
  Copy,
  CreditCard,
  Eye,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader, AdminPagination, ConfirmDelete, StatusBadge } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { adminApi } from "@/lib/api-client";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { formatDateTime, formatPrice, localizeNumber } from "@/lib/i18n";

const STATUSES: (OrderStatus | "ALL")[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "DELIVERED",
  "CANCELLED",
];

const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "READY", "DELIVERED"];

const NEXT_STEP: Partial<Record<OrderStatus, { next: OrderStatus; labelKey: string }>> = {
  PENDING: { next: "CONFIRMED", labelKey: "admin.actions.confirm" },
  CONFIRMED: { next: "PREPARING", labelKey: "admin.actions.prepare" },
  PREPARING: { next: "READY", labelKey: "admin.actions.ready" },
  READY: { next: "DELIVERED", labelKey: "admin.actions.deliver" },
};

export function AdminOrders() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const queryClient = useQueryClient();
  const symbol = settings?.currencySymbol ?? "৳";

  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detailsId, setDetailsId] = useState<string | null>(null);

  // Debounced search (350ms)
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", status, search, page],
    queryFn: () =>
      adminApi.listOrders({
        status: status === "ALL" ? undefined : status,
        search: search || undefined,
        page,
        limit: 10,
      }),
  });

  const orders = data?.items ?? [];

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status?: OrderStatus; paymentStatus?: PaymentStatus } }) =>
      adminApi.updateOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin-order"] });
      toast.success(t("admin.orders.toastUpdated"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("admin.orders.toastFailed")),
  });

  const isRowBusy = (id: string) => updateMutation.isPending && updateMutation.variables?.id === id;

  const changeStatus = (id: string, next: OrderStatus) => updateMutation.mutate({ id, data: { status: next } });

  const togglePayment = (o: Order) =>
    updateMutation.mutate({
      id: o.id,
      data: { paymentStatus: o.paymentStatus === "PAID" ? "PENDING" : "PAID" },
    });

  const copyNumber = async (orderNumber: string) => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      toast.success(t("admin.orders.copied"));
    } catch {
      toast.error(t("admin.orders.toastFailed"));
    }
  };

  const resetFilters = () => {
    setStatus("ALL");
    setSearchInput("");
    setPage(1);
  };

  return (
    <div>
      <AdminPageHeader title={t("admin.orders.title")} subtitle={t("admin.orders.subtitle")} />

      {/* ---------- Filters ---------- */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1" role="group" aria-label={t("admin.actions.changeStatus")}>
          {STATUSES.map((s) => {
            const active = status === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatus(s);
                  setPage(1);
                }}
                className={`h-9 px-3.5 rounded-full border text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[var(--gold)] text-white border-transparent font-medium"
                    : "border-border text-muted-foreground hover:border-[var(--gold)]/50 hover:text-foreground"
                }`}
              >
                {s === "ALL" ? t("common.all") : t(`status.${s}`)}
              </button>
            );
          })}
        </div>
        <div className="relative sm:ml-auto sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t("admin.orders.searchPlaceholder")}
            className="h-10 pl-9"
            aria-label={t("common.search")}
          />
        </div>
      </div>

      {/* ---------- Table ---------- */}
      {isLoading ? (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="p-4 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-md" />
            ))}
          </div>
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title={t("admin.orders.emptyTitle")}
          description={t("admin.orders.emptyDesc")}
          action={
            <Button variant="outline" className="h-10" onClick={resetFilters}>
              {t("admin.orders.clearFilters")}
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table className="min-w-[920px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>{t("admin.orders.orderNumber")}</TableHead>
                  <TableHead>{t("common.customer")}</TableHead>
                  <TableHead>{t("admin.orders.itemsHeading")}</TableHead>
                  <TableHead>{t("common.total")}</TableHead>
                  <TableHead>{t("admin.orders.payment")}</TableHead>
                  <TableHead>{t("common.status")}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t("admin.orders.placed")}</TableHead>
                  <TableHead className="text-right">{t("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow
                    key={o.id}
                    className={`hover:bg-muted/40 transition-colors ${o.status === "CANCELLED" ? "bg-red-500/5 hover:bg-red-500/10" : ""}`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-xs" dir="ltr">{o.orderNumber}</span>
                        <button
                          type="button"
                          onClick={() => copyNumber(o.orderNumber)}
                          aria-label={t("admin.orders.copyNumber")}
                          className="w-6 h-6 rounded flex items-center justify-center text-muted-foreground/60 hover:text-[var(--gold)] transition-colors"
                        >
                          <Copy className="w-3 h-3" aria-hidden />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{o.customerName}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">{o.customerPhone}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{localizeNumber(o.items.length, lang)} {t("admin.orders.items")}</p>
                      {o.items[0] && (
                        <p className="text-xs text-muted-foreground max-w-[180px] truncate">
                          {lang === "bn" ? o.items[0].nameBn || o.items[0].nameEn : o.items[0].nameEn}
                          {o.items.length > 1 && (
                            <> +{localizeNumber(o.items.length - 1, lang)} {t("admin.orders.more")}</>
                          )}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-[var(--gold)] whitespace-nowrap">
                      {formatPrice(o.total, symbol, lang)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {o.paymentMethod === "COD" ? (
                          <Banknote className="w-3.5 h-3.5 text-muted-foreground" aria-label={t("payment.COD")} />
                        ) : (
                          <CreditCard className="w-3.5 h-3.5 text-muted-foreground" aria-label={t("payment.ONLINE")} />
                        )}
                        <StatusBadge status={o.paymentStatus} label={t(`payment.${o.paymentStatus}`)} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={o.status} label={t(`status.${o.status}`)} />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-muted-foreground whitespace-nowrap">
                      {formatDateTime(o.createdAt, lang)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={t("admin.actions.viewDetails")}
                          title={t("admin.actions.viewDetails")}
                          onClick={() => setDetailsId(o.id)}
                        >
                          <Eye className="w-4 h-4" aria-hidden />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={o.paymentStatus === "PAID" ? t("admin.actions.markPending") : t("admin.actions.markPaid")}
                          title={o.paymentStatus === "PAID" ? t("admin.actions.markPending") : t("admin.actions.markPaid")}
                          disabled={isRowBusy(o.id) || o.paymentStatus === "FAILED"}
                          onClick={() => togglePayment(o)}
                        >
                          <Banknote className="w-4 h-4" aria-hidden />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9"
                              aria-label={t("admin.actions.changeStatus")}
                              title={t("admin.actions.changeStatus")}
                            >
                              <ChevronsUpDown className="w-4 h-4" aria-hidden />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{t("admin.actions.changeStatus")}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {STATUSES.filter((s) => s !== "ALL").map((s) => (
                              <DropdownMenuItem
                                key={s}
                                disabled={s === o.status || isRowBusy(o.id)}
                                onClick={() => changeStatus(o.id, s)}
                              >
                                {t(`status.${s}`)}
                                {s === o.status && <Badge variant="outline" className="ml-auto text-[10px]">✓</Badge>}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AdminPagination page={data?.page ?? page} pages={data?.pages ?? 1} onPage={setPage} />
        </>
      )}

      {/* ---------- Details dialog ---------- */}
      <OrderDetailsDialog
        orderId={detailsId}
        onClose={() => setDetailsId(null)}
        onChangeStatus={changeStatus}
        onTogglePayment={togglePayment}
        isBusy={(id) => isRowBusy(id)}
      />
    </div>
  );
}

// ---------- Details dialog ----------

function OrderDetailsDialog({
  orderId,
  onClose,
  onChangeStatus,
  onTogglePayment,
  isBusy,
}: {
  orderId: string | null;
  onClose: () => void;
  onChangeStatus: (id: string, next: OrderStatus) => void;
  onTogglePayment: (order: Order) => void;
  isBusy: (id: string) => boolean;
}) {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const symbol = settings?.currencySymbol ?? "৳";

  const { data, isLoading } = useQuery({
    queryKey: ["admin-order", orderId],
    queryFn: () => adminApi.getOrder(orderId!),
    enabled: !!orderId,
  });

  const order: Order | undefined = data?.order;
  const next = order ? NEXT_STEP[order.status] : undefined;
  const currentIdx = order && order.status !== "CANCELLED" ? FLOW.indexOf(order.status) : -1;

  return (
    <Dialog open={!!orderId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 font-display text-xl">
            {t("admin.orders.detailsTitle")}
            {order && (
              <>
                <span className="font-mono text-sm text-muted-foreground" dir="ltr">{order.orderNumber}</span>
                <StatusBadge status={order.status} label={t(`status.${order.status}`)} />
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {isLoading || !order ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
          </div>
        ) : (
          <div className="space-y-5">
            {/* Customer */}
            <div className="rounded-lg border border-border p-4 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <p><span className="text-muted-foreground text-xs uppercase tracking-[0.14em] block">{t("common.customer")}</span>{order.customerName}</p>
              <p dir="ltr" className="sm:text-right"><span className="text-muted-foreground text-xs uppercase tracking-[0.14em] block sm:text-left">{t("admin.customers.phone")}</span>{order.customerPhone}</p>
              {order.customerEmail && (
                <p dir="ltr" className="truncate"><span className="text-muted-foreground text-xs uppercase tracking-[0.14em] block">{t("admin.customers.email")}</span>{order.customerEmail}</p>
              )}
              <p className="sm:col-span-2">
                <span className="text-muted-foreground text-xs uppercase tracking-[0.14em] block">{t("admin.orders.address")}</span>
                <span className="leading-relaxed">{order.deliveryAddress}</span>
              </p>
              {order.notes && (
                <p className="sm:col-span-2">
                  <span className="text-muted-foreground text-xs uppercase tracking-[0.14em] block">{t("admin.orders.notes")}</span>
                  <span className="leading-relaxed">{order.notes}</span>
                </p>
              )}
            </div>

            {/* Items */}
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead>{t("admin.orders.itemsHeading")}</TableHead>
                    <TableHead className="w-16">{t("common.quantity")}</TableHead>
                    <TableHead className="w-28 text-right">{t("common.price")}</TableHead>
                    <TableHead className="w-28 text-right">{t("common.total")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((it) => (
                    <TableRow key={it.id}>
                      <TableCell className="text-sm">{lang === "bn" ? it.nameBn || it.nameEn : it.nameEn}</TableCell>
                      <TableCell className="text-sm">{localizeNumber(it.quantity, lang)}×</TableCell>
                      <TableCell className="text-sm text-right">{formatPrice(it.price, symbol, lang)}</TableCell>
                      <TableCell className="text-sm text-right font-medium">
                        {formatPrice(it.price * it.quantity, symbol, lang)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Totals */}
            <div className="rounded-lg border border-border p-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("admin.orders.subtotal")}</span>
                <span>{formatPrice(order.subtotal, symbol, lang)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("admin.orders.deliveryFee")}</span>
                <span>{formatPrice(order.deliveryFee, symbol, lang)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[var(--wine)]">
                  <span>{t("admin.orders.discount")}</span>
                  <span>−{formatPrice(order.discount, symbol, lang)}</span>
                </div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>{t("common.total")}</span>
                <span className="text-[var(--gold)]">{formatPrice(order.total, symbol, lang)}</span>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-2.5">
                {t("admin.orders.timeline")}
              </p>
              {order.status === "CANCELLED" ? (
                <StatusBadge status="CANCELLED" label={t("status.CANCELLED")} />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {FLOW.map((step, i) => (
                    <span
                      key={step}
                      className={`rounded-full border px-2.5 py-1 text-[11px] ${
                        i <= currentIdx
                          ? "border-[var(--gold)]/60 bg-[var(--gold)]/10 text-[var(--gold)]"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      {t(`status.${step}`)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {order && order.paymentStatus !== "FAILED" && (
            <Button
              variant="outline"
              className="h-10 sm:mr-auto"
              disabled={isBusy(order.id)}
              onClick={() => onTogglePayment(order)}
            >
              <Banknote className="w-4 h-4" aria-hidden />
              {order.paymentStatus === "PAID" ? t("admin.actions.markPending") : t("admin.actions.markPaid")}
            </Button>
          )}
          {order && order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
            <ConfirmDelete
              title={t("admin.actions.cancel")}
              onConfirm={() => onChangeStatus(order.id, "CANCELLED")}
            >
              <Button
                type="button"
                variant="outline"
                className="h-10 border-[var(--wine)]/50 text-[var(--wine)] hover:bg-[var(--wine)]/10 hover:text-[var(--wine)]"
                disabled={isBusy(order.id)}
              >
                {t("admin.actions.cancel")}
              </Button>
            </ConfirmDelete>
          )}
          {order && next && (
            <Button
              className="h-10 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
              disabled={isBusy(order.id)}
              onClick={() => onChangeStatus(order.id, next.next)}
            >
              {t(next.labelKey)}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
