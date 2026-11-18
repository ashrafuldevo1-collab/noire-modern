"use client";

// NOIRÉ — Admin activity log: chronological record of every
// administrative action, 20 entries per page.

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminPageHeader, AdminPagination } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { adminApi } from "@/lib/api-client";
import { useI18n } from "@/components/providers/app-providers";
import { formatDateTime } from "@/lib/i18n";
import { activityIcon } from "./dashboard";

export function AdminActivity() {
  const { t, lang } = useI18n();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-activity", page],
    queryFn: () => adminApi.activity(page, 20),
  });

  const logs = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader title={t("admin.activity.title")} subtitle={t("admin.activity.subtitle")} />

      {isLoading ? (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="p-4 space-y-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full rounded-md" />
            ))}
          </div>
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          title={t("admin.activity.emptyTitle")}
          description={t("admin.activity.emptyDesc")}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-14">
                    <span className="sr-only">{t("common.actions")}</span>
                  </TableHead>
                  <TableHead>{t("admin.activity.action")}</TableHead>
                  <TableHead className="hidden md:table-cell">{t("admin.activity.details")}</TableHead>
                  <TableHead>{t("admin.activity.admin")}</TableHead>
                  <TableHead className="hidden sm:table-cell">{t("admin.activity.time")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => {
                  const Icon = activityIcon(log.action);
                  return (
                    <TableRow key={log.id} className="hover:bg-muted/40 transition-colors">
                      <TableCell>
                        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                          <Icon className="w-3.5 h-3.5" aria-hidden />
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs font-medium" dir="ltr">{log.action}</span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span
                          className="text-sm text-muted-foreground max-w-[280px] truncate block"
                          title={log.details ?? undefined}
                        >
                          {log.details || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate" dir="ltr">
                        {log.adminEmail || "—"}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(log.createdAt, lang)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <AdminPagination page={data?.page ?? page} pages={data?.pages ?? 1} onPage={setPage} />
        </>
      )}
    </div>
  );
}
