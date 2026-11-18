"use client";

// NOIRÉ — Admin customers: searchable directory of guests who have
// ordered or booked with the restaurant.

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader, AdminPagination } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { adminApi } from "@/lib/api-client";
import { useI18n } from "@/components/providers/app-providers";
import { formatDate, localizeNumber } from "@/lib/i18n";

export function AdminCustomers() {
  const { t, lang } = useI18n();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Debounced search (350ms)
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-customers", search, page],
    queryFn: () => adminApi.listCustomers({ search: search || undefined, page, limit: 12 }),
  });

  const customers = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader title={t("admin.customers.title")} subtitle={t("admin.customers.subtitle")} />

      {/* ---------- Search ---------- */}
      <div className="relative sm:w-80 mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t("admin.customers.searchPlaceholder")}
          className="h-10 pl-9"
          aria-label={t("common.search")}
        />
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
      ) : customers.length === 0 ? (
        <EmptyState title={t("admin.customers.emptyTitle")} description={t("admin.customers.emptyDesc")} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table className="min-w-[820px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>{t("admin.customers.name")}</TableHead>
                  <TableHead>{t("admin.customers.phone")}</TableHead>
                  <TableHead>{t("admin.customers.email")}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t("admin.customers.address")}</TableHead>
                  <TableHead className="text-center">{t("admin.customers.orders")}</TableHead>
                  <TableHead className="text-center">{t("admin.customers.reservations")}</TableHead>
                  <TableHead className="hidden md:table-cell">{t("admin.customers.joined")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id} className="hover:bg-muted/40 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-[var(--gold)]/15 text-[var(--gold)] font-display font-semibold flex items-center justify-center shrink-0">
                          {c.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="text-sm font-medium">{c.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm" dir="ltr">{c.phone}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate" dir="ltr">
                      {c.email || "—"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground max-w-[220px] truncate">
                      <span title={c.address ?? undefined}>{c.address || "—"}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline">{localizeNumber(c._count?.orders ?? 0, lang)}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline">{localizeNumber(c._count?.reservations ?? 0, lang)}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(c.createdAt, lang)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AdminPagination page={data?.page ?? page} pages={data?.pages ?? 1} onPage={setPage} />
        </>
      )}
    </div>
  );
}
