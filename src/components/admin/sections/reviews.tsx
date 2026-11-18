"use client";

// NOIRÉ — Admin › Reviews moderation.

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Star, Trash2, Undo2 } from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { Review } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { formatDate, localizeNumber } from "@/lib/i18n";
import { AdminPageHeader, AdminPagination, ConfirmDelete } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Filter = "all" | "pending" | "approved";

const FILTERS: { key: Filter; labelKey: string }[] = [
  { key: "all", labelKey: "adminRev.filterAll" },
  { key: "pending", labelKey: "adminRev.filterPending" },
  { key: "approved", labelKey: "adminRev.filterApproved" },
];

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i <= rating
              ? "text-[var(--gold)] fill-[var(--gold)]"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </span>
  );
}

export function AdminReviews() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["admin-reviews", filter, page],
    queryFn: () =>
      adminApi.listReviews({
        approved: filter === "pending" ? "0" : filter === "approved" ? "1" : undefined,
        page,
        limit: 10,
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
  };

  const toggleMut = useMutation({
    mutationFn: (vars: { id: string; isApproved: boolean }) =>
      adminApi.updateReview(vars.id, { isApproved: vars.isApproved }),
    onSuccess: (_data, vars) => {
      invalidate();
      toast.success(t(vars.isApproved ? "adminRev.approvedToast" : "adminRev.unapprovedToast"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteReview(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("adminRev.deleted"));
    },
  });

  const reviews = query.data?.items ?? [];
  const pages = query.data?.pages ?? 1;
  const total = query.data?.total ?? 0;

  return (
    <div>
      <AdminPageHeader title={t("adminRev.title")} subtitle={t("adminRev.subtitle")} />

      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              setFilter(f.key);
              setPage(1);
            }}
            aria-pressed={filter === f.key}
            className={`h-9 px-4 rounded-full text-sm border transition-colors ${
              filter === f.key
                ? "bg-[var(--gold)] text-white border-transparent font-medium"
                : "border-border text-muted-foreground hover:text-foreground hover:border-[var(--gold)]/50"
            }`}
          >
            {t(f.labelKey)}
          </button>
        ))}
        {!query.isLoading && total > 0 && (
          <span className="text-xs text-muted-foreground ml-auto">
            {localizeNumber(total, lang)} {t("adminRev.title").toLowerCase()}
          </span>
        )}
      </div>

      {query.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      ) : query.isError ? (
        <EmptyState
          title={t("common.error")}
          description={t("common.errorDesc")}
          action={
            <Button variant="outline" onClick={() => query.refetch()}>
              {t("common.retry")}
            </Button>
          }
        />
      ) : reviews.length === 0 ? (
        <EmptyState title={t("adminRev.empty")} description={t("adminRev.emptyDesc")} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">{t("common.rating")}</TableHead>
                  <TableHead>{t("common.customer")}</TableHead>
                  <TableHead>{t("adminRev.comment")}</TableHead>
                  <TableHead className="hidden md:table-cell">{t("adminRev.dish")}</TableHead>
                  <TableHead>{t("common.status")}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t("common.date")}</TableHead>
                  <TableHead className="text-right">{t("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell>
                      <Stars
                        rating={review.rating}
                        label={`${t("common.rating")}: ${localizeNumber(review.rating, lang)}/5`}
                      />
                    </TableCell>
                    <TableCell>
                      <p className="font-medium leading-tight">{review.customerName}</p>
                      {review.email && (
                        <p className="text-xs text-muted-foreground" dir="ltr">
                          {review.email}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {review.title && (
                        <p className="text-sm font-medium leading-tight">{review.title}</p>
                      )}
                      <p className="max-w-xs truncate text-sm text-muted-foreground" title={review.comment}>
                        {review.comment}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {review.menuItem ? (
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={review.menuItem.image}
                            alt={lang === "bn" ? review.menuItem.nameBn : review.menuItem.nameEn}
                            loading="lazy"
                            className="w-9 h-9 rounded object-cover shrink-0"
                          />
                          <span className="text-sm truncate max-w-[120px]">
                            {lang === "bn" ? review.menuItem.nameBn : review.menuItem.nameEn}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {review.isApproved ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                        >
                          {t("adminRev.filterApproved")}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                        >
                          {t("adminRev.filterPending")}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {formatDate(review.createdAt, lang)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          aria-label={review.isApproved ? t("adminRev.unapprove") : t("adminRev.approve")}
                          disabled={toggleMut.isPending}
                          onClick={() =>
                            toggleMut.mutate({
                              id: review.id,
                              isApproved: !review.isApproved,
                            })
                          }
                        >
                          {review.isApproved ? (
                            <Undo2 className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </Button>
                        <ConfirmDelete
                          onConfirm={async () => {
                            await deleteMut.mutateAsync(review.id);
                          }}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                            aria-label={t("common.delete")}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </ConfirmDelete>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AdminPagination page={page} pages={pages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
