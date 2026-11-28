"use client";

import { useQuery } from "@tanstack/react-query";
import { publicApi } from "@/lib/api-client";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
import type { Settings } from "@/lib/types";

export function useSettings() {
  const query = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      try {
        return await publicApi.getSettings();
      } catch (err) {
        // Last-resort fallback so the site always renders (bundled imagery,
        // contact info) even if the database API is unreachable.
        console.warn("settings API unavailable — using bundled defaults", err);
        return { settings: DEFAULT_SETTINGS };
      }
    },
    staleTime: 5 * 60_000,
    retry: 1,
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
