"use client";

// NOIRÉ — Admin reservations: status pipeline (accept / reject / complete /
// cancel), table assignment and internal admin notes.

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  CheckCheck,
  Search,
  StickyNote,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader, AdminPagination, StatusBadge } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { adminApi } from "@/lib/api-client";
import type { Reservation, ReservationStatus } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { formatDate, formatDateTime, localizeNumber } from "@/lib/i18n";

const STATUSES: (ReservationStatus | "ALL")[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
];

interface UpdateVars {
  id: string;
  data: { status?: ReservationStatus; tableId?: string | null; adminNote?: string };
}

export function AdminReservations() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<ReservationStatus | "ALL">("ALL");
  const [date, setDate] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [noteFor, setNoteFor] = useState<Reservation | null>(null);
  const [noteText, setNoteText] = useState("");

  // Debounced search (350ms)
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reservations", status, date, search, page],
    queryFn: () =>
      adminApi.listReservations({
        status: status === "ALL" ? undefined : status,
        date: date || undefined,
        search: search || undefined,
        page,
        limit: 10,
      }),
  });

  const tablesQuery = useQuery({
    queryKey: ["admin-tables"],
    queryFn: adminApi.listTables,
    staleTime: 60_000,
  });
  const activeTables = (tablesQuery.data?.tables ?? []).filter((tb) => tb.isActive);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const statusMutation = useMutation({
    mutationFn: (v: UpdateVars) => adminApi.updateReservation(v.id, v.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("admin.reservations.toastUpdated"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("admin.reservations.toastFailed")),
  });

  const tableMutation = useMutation({
    mutationFn: (v: UpdateVars) => adminApi.updateReservation(v.id, v.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("admin.reservations.toastUpdated"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("admin.reservations.toastFailed")),
  });

  const noteMutation = useMutation({
    mutationFn: (v: UpdateVars) => adminApi.updateReservation(v.id, v.data),
    onSuccess: () => {
      invalidate();
      toast.success(t("admin.reservations.noteSaved"));
      setNoteFor(null);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("admin.reservations.toastFailed")),
  });

  const isRowBusy = (id: string) =>
    (statusMutation.isPending && statusMutation.variables?.id === id) ||
    (tableMutation.isPending && tableMutation.variables?.id === id) ||
    (noteMutation.isPending && noteMutation.variables?.id === id);

  const reservations = data?.items ?? [];

  const resetFilters = () => {
    setStatus("ALL");
    setDate("");
    setSearchInput("");
    setPage(1);
  };

  return (
    <div>
      <AdminPageHeader title={t("admin.reservations.title")} subtitle={t("admin.reservations.subtitle")} />

      {/* ---------- Filters ---------- */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1" role="group" aria-label={t("common.status")}>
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
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 lg:ml-auto">
          <div className="flex items-center gap-1.5">
            <Input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
              className="h-10 w-40"
              dir="ltr"
              aria-label={t("common.date")}
            />
            {date && (
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0"
                aria-label={t("admin.reservations.clearDate")}
                title={t("admin.reservations.clearDate")}
                onClick={() => {
                  setDate("");
                  setPage(1);
                }}
              >
                <X className="w-4 h-4" aria-hidden />
              </Button>
            )}
          </div>
          <div className="relative sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("admin.reservations.searchPlaceholder")}
              className="h-10 pl-9"
              aria-label={t("common.search")}
            />
          </div>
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
      ) : reservations.length === 0 ? (
        <EmptyState
          title={t("admin.reservations.emptyTitle")}
          description={t("admin.reservations.emptyDesc")}
          action={
            <Button variant="outline" className="h-10" onClick={resetFilters}>
              {t("admin.actions.clearFilters")}
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table className="min-w-[980px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>{t("admin.reservations.resNumber")}</TableHead>
                  <TableHead>{t("admin.reservations.guest")}</TableHead>
                  <TableHead>{t("admin.reservations.dateTime")}</TableHead>
                  <TableHead className="w-16">{t("admin.reservations.guests")}</TableHead>
                  <TableHead className="w-44">{t("admin.reservations.table")}</TableHead>
                  <TableHead>{t("common.status")}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t("admin.reservations.created")}</TableHead>
                  <TableHead className="text-right">{t("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservations.map((r) => (
                  <TableRow
                    key={r.id}
                    className={`hover:bg-muted/40 transition-colors ${
                      r.status === "PENDING" ? "border-l-2 border-l-amber-400/70" : ""
                    }`}
                  >
                    <TableCell className="font-mono text-xs" dir="ltr">{r.reservationNumber}</TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{r.name}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">{r.phone}</p>
                    </TableCell>
                    <TableCell className="text-sm whitespace-nowrap">
                      {formatDate(r.date, lang)}
                      <span className="text-muted-foreground"> · </span>
                      {localizeNumber(r.time, lang)}
                    </TableCell>
                    <TableCell className="text-sm">{localizeNumber(r.guests, lang)}</TableCell>
                    <TableCell>
                      <Select
                        value={r.tableId ?? "__none__"}
                        onValueChange={(v) =>
                          tableMutation.mutate({
                            id: r.id,
                            data: { tableId: v === "__none__" ? null : v },
                          })
                        }
                        disabled={isRowBusy(r.id)}
                      >
                        <SelectTrigger className="h-9 w-[128px] text-xs" aria-label={t("admin.actions.assignTable")}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">{t("admin.reservations.noTable")}</SelectItem>
                          {activeTables.map((tb) => (
                            <SelectItem key={tb.id} value={tb.id}>
                              {tb.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} label={t(`status.${r.status}`)} />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-muted-foreground whitespace-nowrap">
                      {formatDateTime(r.createdAt, lang)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1.5">
                        {r.status === "PENDING" && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600"
                              aria-label={t("admin.actions.accept")}
                              title={t("admin.actions.accept")}
                              disabled={isRowBusy(r.id)}
                              onClick={() => statusMutation.mutate({ id: r.id, data: { status: "CONFIRMED" } })}
                            >
                              <Check className="w-4 h-4" aria-hidden />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-[var(--wine)]/40 text-[var(--wine)] hover:bg-[var(--wine)]/10 hover:text-[var(--wine)]"
                              aria-label={t("admin.actions.reject")}
                              title={t("admin.actions.reject")}
                              disabled={isRowBusy(r.id)}
                              onClick={() => statusMutation.mutate({ id: r.id, data: { status: "REJECTED" } })}
                            >
                              <X className="w-4 h-4" aria-hidden />
                            </Button>
                          </>
                        )}
                        {r.status === "CONFIRMED" && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600"
                              aria-label={t("admin.actions.complete")}
                              title={t("admin.actions.complete")}
                              disabled={isRowBusy(r.id)}
                              onClick={() => statusMutation.mutate({ id: r.id, data: { status: "COMPLETED" } })}
                            >
                              <CheckCheck className="w-4 h-4" aria-hidden />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-[var(--wine)]/40 text-[var(--wine)] hover:bg-[var(--wine)]/10 hover:text-[var(--wine)]"
                              aria-label={t("admin.actions.cancel")}
                              title={t("admin.actions.cancel")}
                              disabled={isRowBusy(r.id)}
                              onClick={() => statusMutation.mutate({ id: r.id, data: { status: "CANCELLED" } })}
                            >
                              <X className="w-4 h-4" aria-hidden />
                            </Button>
                          </>
                        )}
                        <Button
                          variant="outline"
                          size="icon"
                          className="relative h-9 w-9"
                          aria-label={t("admin.reservations.editNote")}
                          title={t("admin.reservations.editNote")}
                          onClick={() => {
                            setNoteText(r.adminNote ?? "");
                            setNoteFor(r);
                          }}
                        >
                          <StickyNote className="w-4 h-4" aria-hidden />
                          {r.adminNote && (
                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--gold)]" aria-hidden />
                          )}
                        </Button>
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

      {/* ---------- Admin note dialog ---------- */}
      <Dialog open={!!noteFor} onOpenChange={(open) => !open && setNoteFor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {t("admin.reservations.noteTitle")}
              {noteFor && (
                <span className="ml-2 font-mono text-sm font-normal text-muted-foreground" dir="ltr">
                  {noteFor.reservationNumber}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {noteFor?.specialRequests && (
              <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
                <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-1">
                  {t("admin.reservations.specialRequests")}
                </p>
                <p className="leading-relaxed">{noteFor.specialRequests}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="admin-note">{t("admin.reservations.noteTitle")}</Label>
              <Textarea
                id="admin-note"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={t("admin.reservations.notePlaceholder")}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="h-10" onClick={() => setNoteFor(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              className="h-10 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
              disabled={noteMutation.isPending}
              onClick={() => noteFor && noteMutation.mutate({ id: noteFor.id, data: { adminNote: noteText } })}
            >
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
