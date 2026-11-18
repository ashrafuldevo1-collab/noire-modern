// NOIRÉ — i18n core. Dictionaries are flat maps: key -> { en, bn }.
import { baseDict } from "./base";
import { homeDict } from "./dicts/home";
import { commerceDict } from "./dicts/commerce";
import { adminDict } from "./dicts/admin";
import { adminContentDict } from "./dicts/admin-content";

export type Lang = "en" | "bn";

const dictionaries: Record<string, { en: string; bn: string }> = {
  ...baseDict,
  ...homeDict,
  ...commerceDict,
  ...adminDict,
  ...adminContentDict,
};

export function translate(lang: Lang, key: string): string {
  const entry = dictionaries[key];
  if (!entry) return key;
  return entry[lang] || entry.en || key;
}

export function hasKey(key: string): boolean {
  return key in dictionaries;
}

// Localized digits for Bangla display of numbers
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export function localizeNumber(value: number | string, lang: Lang): string {
  const str = String(value);
  if (lang !== "bn") return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatPrice(amount: number, symbol: string, lang: Lang): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasFraction = rounded % 1 !== 0;
  const num = hasFraction
    ? rounded.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : rounded.toLocaleString("en-US");
  return `${symbol}${localizeNumber(num, lang)}`;
}

export function formatDate(dateStr: string | Date, lang: Lang): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string | Date, lang: Lang): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return d.toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
