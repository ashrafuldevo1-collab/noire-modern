"use client";

import { useQuery } from "@tanstack/react-query";
import { publicApi } from "@/lib/api-client";
import type { Settings } from "@/lib/types";

export function useSettings() {
  const query = useQuery({
    queryKey: ["settings"],
    queryFn: () => publicApi.getSettings(),
    staleTime: 5 * 60_000,
  });
  const settings: Settings | undefined = query.data?.settings;
  return { settings, isLoading: query.isLoading, refetch: query.refetch };
}

/** Pick a localized string field from settings based on the active language. */
export function pickLang<T>(obj: T | undefined, lang: "en" | "bn", base: string): string {
  if (!obj) return "";
  const key = `${base}${lang === "bn" ? "Bn" : "En"}` as keyof T;
  return String(obj[key] ?? obj[`${base}En` as keyof T] ?? "");
}
