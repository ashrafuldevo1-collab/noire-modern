"use client";

// NOIRÉ — Admin › Site settings (general, hero/about, contact, hours & commerce, SEO).

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import {
  AlertTriangle,
  Clock,
  Globe,
  Images,
  Loader2,
  Phone,
  Store,
} from "lucide-react";
import { adminApi } from "@/lib/api-client";
import type { DayHours, OpeningHours, Settings } from "@/lib/types";
import { useI18n } from "@/components/providers/app-providers";
import { localizeNumber } from "@/lib/i18n";
import { AdminPageHeader, ImageField } from "@/components/admin/shared";
import { EmptyState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ---------- hours helpers ----------
type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

const DAYS: DayKey[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const DAY_KEYS: Record<DayKey, string> = {
  monday: "footer.days.monday",
  tuesday: "footer.days.tuesday",
  wednesday: "footer.days.wednesday",
  thursday: "footer.days.thursday",
  friday: "footer.days.friday",
  saturday: "footer.days.saturday",
  sunday: "footer.days.sunday",
};

interface DayRow {
  open: string;
  close: string;
  closed: boolean;
}
type HoursState = Record<DayKey, DayRow>;

const SLOTS = [15, 30, 60, 90, 120];

function hoursFromSettings(raw: OpeningHours | string | null | undefined): HoursState {
  let obj: Partial<Record<DayKey, Partial<DayHours>>> = {};
  if (typeof raw === "string") {
    try {
      const parsed: unknown = JSON.parse(raw || "{}");
      if (parsed && typeof parsed === "object") obj = parsed as Partial<Record<DayKey, Partial<DayHours>>>;
    } catch {
      obj = {};
    }
  } else if (raw && typeof raw === "object") {
    obj = raw as Partial<Record<DayKey, Partial<DayHours>>>;
  }
  const out = {} as HoursState;
  for (const d of DAYS) {
    const row = obj[d];
    out[d] = {
      open: typeof row?.open === "string" && row.open ? row.open : "12:00",
      close: typeof row?.close === "string" && row.close ? row.close : "23:00",
      closed: Boolean(row?.closed),
    };
  }
  return out;
}

// ---------- form model ----------
interface SettingsFormValues {
  siteNameEn: string;
  siteNameBn: string;
  taglineEn: string;
  taglineBn: string;
  currency: string;
  currencySymbol: string;
  logoUrl: string;
  faviconUrl: string;
  phone: string;
  email: string;
  addressEn: string;
  addressBn: string;
  mapEmbedUrl: string;
  socialFacebook: string;
  socialInstagram: string;
  socialTwitter: string;
  socialYoutube: string;
  heroTitleEn: string;
  heroTitleBn: string;
  heroSubtitleEn: string;
  heroSubtitleBn: string;
  heroImage: string;
  aboutTitleEn: string;
  aboutTitleBn: string;
  aboutTextEn: string;
  aboutTextBn: string;
  aboutImage: string;
  seoTitleEn: string;
  seoTitleBn: string;
  seoDescriptionEn: string;
  seoDescriptionBn: string;
  deliveryFee: string;
  taxPercent: string;
  onlinePaymentEnabled: boolean;
  reservationSlotMinutes: string;
}

function formFromSettings(s: Settings): SettingsFormValues {
  return {
    siteNameEn: s.siteNameEn ?? "",
    siteNameBn: s.siteNameBn ?? "",
    taglineEn: s.taglineEn ?? "",
    taglineBn: s.taglineBn ?? "",
    currency: s.currency ?? "BDT",
    currencySymbol: s.currencySymbol ?? "৳",
    logoUrl: s.logoUrl ?? "",
    faviconUrl: s.faviconUrl ?? "",
    phone: s.phone ?? "",
    email: s.email ?? "",
    addressEn: s.addressEn ?? "",
    addressBn: s.addressBn ?? "",
    mapEmbedUrl: s.mapEmbedUrl ?? "",
    socialFacebook: s.socialFacebook ?? "",
    socialInstagram: s.socialInstagram ?? "",
    socialTwitter: s.socialTwitter ?? "",
    socialYoutube: s.socialYoutube ?? "",
    heroTitleEn: s.heroTitleEn ?? "",
    heroTitleBn: s.heroTitleBn ?? "",
    heroSubtitleEn: s.heroSubtitleEn ?? "",
    heroSubtitleBn: s.heroSubtitleBn ?? "",
    heroImage: s.heroImage ?? "",
    aboutTitleEn: s.aboutTitleEn ?? "",
    aboutTitleBn: s.aboutTitleBn ?? "",
    aboutTextEn: s.aboutTextEn ?? "",
    aboutTextBn: s.aboutTextBn ?? "",
    aboutImage: s.aboutImage ?? "",
    seoTitleEn: s.seoTitleEn ?? "",
    seoTitleBn: s.seoTitleBn ?? "",
    seoDescriptionEn: s.seoDescriptionEn ?? "",
    seoDescriptionBn: s.seoDescriptionBn ?? "",
    deliveryFee: String(s.deliveryFee ?? 0),
    taxPercent: String(s.taxPercent ?? 0),
    onlinePaymentEnabled: Boolean(s.onlinePaymentEnabled),
    reservationSlotMinutes: String(s.reservationSlotMinutes ?? 30),
  };
}

// Mirrors the always-required fields of src/lib/schemas.ts settingsUpdateSchema.
const settingsSchema = z.object({
  siteNameEn: z
    .string()
    .trim()
    .min(1, "adminSettings.err.siteNameEn")
    .max(80, "adminSettings.err.siteNameEn"),
  siteNameBn: z
    .string()
    .trim()
    .min(1, "adminSettings.err.siteNameBn")
    .max(80, "adminSettings.err.siteNameBn"),
  phone: z.string().trim().min(1, "adminSettings.err.phone").max(40, "adminSettings.err.phone"),
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TAB_FOR_FIELD: Record<string, string> = {
  siteNameEn: "general",
  siteNameBn: "general",
  phone: "contact",
  email: "contact",
};

export function AdminSettings() {
  const { t } = useI18n();

  const query = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => adminApi.getSettings(),
  });
  const settings = query.data?.settings;

  const header = (
    <AdminPageHeader title={t("adminSettings.title")} subtitle={t("adminSettings.subtitle")} />
  );

  if (query.isLoading || !settings) {
    return (
      <div>
        {header}
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div>
        {header}
        <EmptyState
          title={t("common.error")}
          description={t("common.errorDesc")}
          action={
            <Button variant="outline" onClick={() => query.refetch()}>
              {t("common.retry")}
            </Button>
          }
        />
      </div>
    );
  }

  // The form remounts whenever settings change (e.g. right after a save), so
  // state initialization from props never needs setState-in-effect.
  return (
    <div>
      {header}
      <SettingsForm key={`${settings.id}:${settings.updatedAt}`} settings={settings} />
    </div>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("general");
  const [form, setForm] = useState<SettingsFormValues>(() => formFromSettings(settings));
  const [hours, setHours] = useState<HoursState>(() => hoursFromSettings(settings.openingHours));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const saveMut = useMutation({
    mutationFn: (data: Partial<Settings>) => adminApi.saveSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      toast.success(t("adminSettings.saved"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("common.error")),
  });

  const setField = <K extends keyof SettingsFormValues>(key: K, value: SettingsFormValues[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setDay = (d: DayKey, row: DayRow) =>
    setHours((h) => ({ ...h, [d]: row }));

  const submit = () => {
    const parsed = settingsSchema.safeParse({
      siteNameEn: form.siteNameEn,
      siteNameBn: form.siteNameBn,
      phone: form.phone,
    });
    const next: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    const email = form.email.trim();
    if (email && !EMAIL_RE.test(email)) next.email = "adminSettings.err.email";

    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      const target = TAB_FOR_FIELD[firstKey];
      if (target) setActiveTab(target);
      return;
    }

    const openingHours = JSON.stringify(
      Object.fromEntries(
        DAYS.map((d) => [
          d,
          { open: hours[d].open, close: hours[d].close, closed: hours[d].closed },
        ])
      )
    );

    const data: Partial<Settings> = {
      siteNameEn: form.siteNameEn.trim(),
      siteNameBn: form.siteNameBn.trim(),
      taglineEn: form.taglineEn.trim(),
      taglineBn: form.taglineBn.trim(),
      currency: form.currency.trim(),
      currencySymbol: form.currencySymbol.trim(),
      logoUrl: form.logoUrl.trim() || null,
      faviconUrl: form.faviconUrl.trim() || null,
      phone: form.phone.trim(),
      email: form.email.trim(),
      addressEn: form.addressEn.trim(),
      addressBn: form.addressBn.trim(),
      mapEmbedUrl: form.mapEmbedUrl.trim() || null,
      openingHours,
      socialFacebook: form.socialFacebook.trim() || null,
      socialInstagram: form.socialInstagram.trim() || null,
      socialTwitter: form.socialTwitter.trim() || null,
      socialYoutube: form.socialYoutube.trim() || null,
      heroTitleEn: form.heroTitleEn.trim(),
      heroTitleBn: form.heroTitleBn.trim(),
      heroSubtitleEn: form.heroSubtitleEn.trim(),
      heroSubtitleBn: form.heroSubtitleBn.trim(),
      heroImage: form.heroImage.trim(),
      aboutTitleEn: form.aboutTitleEn.trim(),
      aboutTitleBn: form.aboutTitleBn.trim(),
      aboutTextEn: form.aboutTextEn.trim(),
      aboutTextBn: form.aboutTextBn.trim(),
      aboutImage: form.aboutImage.trim() || null,
      seoTitleEn: form.seoTitleEn.trim(),
      seoTitleBn: form.seoTitleBn.trim(),
      seoDescriptionEn: form.seoDescriptionEn.trim(),
      seoDescriptionBn: form.seoDescriptionBn.trim(),
      deliveryFee: parseFloat(form.deliveryFee) || 0,
      taxPercent: parseFloat(form.taxPercent) || 0,
      onlinePaymentEnabled: form.onlinePaymentEnabled,
      reservationSlotMinutes: parseInt(form.reservationSlotMinutes, 10) || 30,
    };
    saveMut.mutate(data);
  };

  const err = (k?: string) =>
    k ? <p className="text-xs text-red-500">{t(k)}</p> : null;

  const TABS: { key: string; labelKey: string; icon: React.ReactNode }[] = [
    { key: "general", labelKey: "adminSettings.tab.general", icon: <Store className="w-4 h-4" /> },
    { key: "hero", labelKey: "adminSettings.tab.hero", icon: <Images className="w-4 h-4" /> },
    { key: "contact", labelKey: "adminSettings.tab.contact", icon: <Phone className="w-4 h-4" /> },
    { key: "hours", labelKey: "adminSettings.tab.hours", icon: <Clock className="w-4 h-4" /> },
    { key: "seo", labelKey: "adminSettings.tab.seo", icon: <Globe className="w-4 h-4" /> },
  ];

  return (
    <div>
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        orientation="vertical"
        className="flex flex-col gap-4 lg:flex-row lg:gap-6"
      >
        <TabsList className="flex flex-row flex-wrap w-full gap-1 h-auto rounded-lg bg-muted p-1 lg:w-52 lg:flex-col lg:h-fit lg:sticky lg:top-4">
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              className="w-full lg:justify-start lg:px-3 lg:py-2"
            >
              {tab.icon}
              {t(tab.labelKey)}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ---------------- General ---------------- */}
        <TabsContent value="general" className="flex-1 min-w-0 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-name-en">{t("adminSettings.siteNameEn")}</Label>
              <Input
                id="set-name-en"
                value={form.siteNameEn}
                onChange={(e) => setField("siteNameEn", e.target.value)}
                dir="ltr"
              />
              {err(errors.siteNameEn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-name-bn">{t("adminSettings.siteNameBn")}</Label>
              <Input
                id="set-name-bn"
                value={form.siteNameBn}
                onChange={(e) => setField("siteNameBn", e.target.value)}
                lang="bn"
              />
              {err(errors.siteNameBn)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-tag-en">{t("adminSettings.taglineEn")}</Label>
              <Input
                id="set-tag-en"
                value={form.taglineEn}
                onChange={(e) => setField("taglineEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-tag-bn">{t("adminSettings.taglineBn")}</Label>
              <Input
                id="set-tag-bn"
                value={form.taglineBn}
                onChange={(e) => setField("taglineBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-currency">{t("adminSettings.currency")}</Label>
              <Input
                id="set-currency"
                value={form.currency}
                onChange={(e) => setField("currency", e.target.value.toUpperCase())}
                dir="ltr"
                className="font-mono"
                placeholder="BDT"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-symbol">{t("adminSettings.currencySymbol")}</Label>
              <Input
                id="set-symbol"
                value={form.currencySymbol}
                onChange={(e) => setField("currencySymbol", e.target.value)}
                dir="ltr"
                className="font-mono"
                placeholder="৳"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <ImageField
                label={t("adminSettings.logo")}
                value={form.logoUrl}
                onChange={(url) => setField("logoUrl", url)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <ImageField
                label={t("adminSettings.favicon")}
                value={form.faviconUrl}
                onChange={(url) => setField("faviconUrl", url)}
              />
            </div>
          </div>
        </TabsContent>

        {/* ---------------- Hero & About ---------------- */}
        <TabsContent value="hero" className="flex-1 min-w-0 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-hero-t-en">{t("adminSettings.heroTitleEn")}</Label>
              <Input
                id="set-hero-t-en"
                value={form.heroTitleEn}
                onChange={(e) => setField("heroTitleEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-hero-t-bn">{t("adminSettings.heroTitleBn")}</Label>
              <Input
                id="set-hero-t-bn"
                value={form.heroTitleBn}
                onChange={(e) => setField("heroTitleBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-hero-s-en">{t("adminSettings.heroSubtitleEn")}</Label>
              <Textarea
                id="set-hero-s-en"
                rows={2}
                value={form.heroSubtitleEn}
                onChange={(e) => setField("heroSubtitleEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-hero-s-bn">{t("adminSettings.heroSubtitleBn")}</Label>
              <Textarea
                id="set-hero-s-bn"
                rows={2}
                value={form.heroSubtitleBn}
                onChange={(e) => setField("heroSubtitleBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <ImageField
                label={t("adminSettings.heroImage")}
                value={form.heroImage}
                onChange={(url) => setField("heroImage", url)}
              />
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-about-t-en">{t("adminSettings.aboutTitleEn")}</Label>
              <Input
                id="set-about-t-en"
                value={form.aboutTitleEn}
                onChange={(e) => setField("aboutTitleEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-about-t-bn">{t("adminSettings.aboutTitleBn")}</Label>
              <Input
                id="set-about-t-bn"
                value={form.aboutTitleBn}
                onChange={(e) => setField("aboutTitleBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-about-x-en">{t("adminSettings.aboutTextEn")}</Label>
              <Textarea
                id="set-about-x-en"
                rows={5}
                value={form.aboutTextEn}
                onChange={(e) => setField("aboutTextEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-about-x-bn">{t("adminSettings.aboutTextBn")}</Label>
              <Textarea
                id="set-about-x-bn"
                rows={5}
                value={form.aboutTextBn}
                onChange={(e) => setField("aboutTextBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <ImageField
                label={t("adminSettings.aboutImage")}
                value={form.aboutImage}
                onChange={(url) => setField("aboutImage", url)}
              />
            </div>
          </div>
        </TabsContent>

        {/* ---------------- Contact ---------------- */}
        <TabsContent value="contact" className="flex-1 min-w-0 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-phone">{t("adminSettings.phone")}</Label>
              <Input
                id="set-phone"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                dir="ltr"
              />
              {err(errors.phone)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-email">{t("adminSettings.email")}</Label>
              <Input
                id="set-email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                dir="ltr"
              />
              {err(errors.email)}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-addr-en">{t("adminSettings.addressEn")}</Label>
              <Textarea
                id="set-addr-en"
                rows={3}
                value={form.addressEn}
                onChange={(e) => setField("addressEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-addr-bn">{t("adminSettings.addressBn")}</Label>
              <Textarea
                id="set-addr-bn"
                rows={3}
                value={form.addressBn}
                onChange={(e) => setField("addressBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="set-map">{t("adminSettings.mapEmbedUrl")}</Label>
              <Input
                id="set-map"
                value={form.mapEmbedUrl}
                onChange={(e) => setField("mapEmbedUrl", e.target.value)}
                dir="ltr"
                placeholder="https://www.google.com/maps/embed?…"
              />
              <p className="text-xs text-muted-foreground">{t("adminSettings.mapHint")}</p>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="space-y-3">
            <p className="text-sm font-medium">{t("adminSettings.socials")}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="set-fb">{t("adminSettings.socialFacebook")}</Label>
                <Input
                  id="set-fb"
                  value={form.socialFacebook}
                  onChange={(e) => setField("socialFacebook", e.target.value)}
                  dir="ltr"
                  placeholder="https://facebook.com/…"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-ig">{t("adminSettings.socialInstagram")}</Label>
                <Input
                  id="set-ig"
                  value={form.socialInstagram}
                  onChange={(e) => setField("socialInstagram", e.target.value)}
                  dir="ltr"
                  placeholder="https://instagram.com/…"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-tw">{t("adminSettings.socialTwitter")}</Label>
                <Input
                  id="set-tw"
                  value={form.socialTwitter}
                  onChange={(e) => setField("socialTwitter", e.target.value)}
                  dir="ltr"
                  placeholder="https://x.com/…"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-yt">{t("adminSettings.socialYoutube")}</Label>
                <Input
                  id="set-yt"
                  value={form.socialYoutube}
                  onChange={(e) => setField("socialYoutube", e.target.value)}
                  dir="ltr"
                  placeholder="https://youtube.com/…"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ---------------- Hours & Commerce ---------------- */}
        <TabsContent value="hours" className="flex-1 min-w-0 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium">{t("adminSettings.hoursTitle")}</p>
            <div className="space-y-2">
              {DAYS.map((d) => (
                <div
                  key={d}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-border px-3 py-2"
                >
                  <span className="w-24 text-sm font-medium">{t(DAY_KEYS[d])}</span>
                  <div
                    className={`flex flex-wrap items-center gap-2 text-xs text-muted-foreground ${
                      hours[d].closed ? "opacity-40" : ""
                    }`}
                  >
                    <span>{t("adminSettings.opens")}</span>
                    <Input
                      type="time"
                      dir="ltr"
                      className="h-8 w-28"
                      value={hours[d].open}
                      disabled={hours[d].closed}
                      aria-label={`${t(DAY_KEYS[d])} — ${t("adminSettings.opens")}`}
                      onChange={(e) => setDay(d, { ...hours[d], open: e.target.value })}
                    />
                    <span>{t("adminSettings.closes")}</span>
                    <Input
                      type="time"
                      dir="ltr"
                      className="h-8 w-28"
                      value={hours[d].close}
                      disabled={hours[d].closed}
                      aria-label={`${t(DAY_KEYS[d])} — ${t("adminSettings.closes")}`}
                      onChange={(e) => setDay(d, { ...hours[d], close: e.target.value })}
                    />
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <Label
                      htmlFor={`closed-${d}`}
                      className="text-xs text-muted-foreground cursor-pointer"
                    >
                      {t("adminSettings.closed")}
                    </Label>
                    <Switch
                      id={`closed-${d}`}
                      checked={hours[d].closed}
                      onCheckedChange={(v) => setDay(d, { ...hours[d], closed: v })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-fee">{t("adminSettings.deliveryFee")}</Label>
              <Input
                id="set-fee"
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                value={form.deliveryFee}
                onChange={(e) => setField("deliveryFee", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-tax">{t("adminSettings.taxPercent")}</Label>
              <Input
                id="set-tax"
                type="number"
                min="0"
                max="50"
                step="0.01"
                dir="ltr"
                value={form.taxPercent}
                onChange={(e) => setField("taxPercent", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-slot">{t("adminSettings.slotMinutes")}</Label>
              <Select
                value={form.reservationSlotMinutes}
                onValueChange={(v) => setField("reservationSlotMinutes", v)}
              >
                <SelectTrigger id="set-slot" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SLOTS.map((s) => (
                    <SelectItem key={s} value={String(s)}>
                      {localizeNumber(s, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-md border border-border p-3 sm:col-span-2 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="set-online" className="text-sm font-normal cursor-pointer">
                  {t("adminSettings.onlinePayment")}
                </Label>
                <Switch
                  id="set-online"
                  checked={form.onlinePaymentEnabled}
                  onCheckedChange={(v) => setField("onlinePaymentEnabled", v)}
                />
              </div>
              {form.onlinePaymentEnabled && (
                <p className="flex items-start gap-1.5 text-xs text-[var(--wine)] dark:text-red-400">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  {t("adminSettings.onlineWarning")}
                </p>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ---------------- SEO ---------------- */}
        <TabsContent value="seo" className="flex-1 min-w-0 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-seo-t-en">{t("adminSettings.seoTitleEn")}</Label>
              <Input
                id="set-seo-t-en"
                value={form.seoTitleEn}
                onChange={(e) => setField("seoTitleEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-seo-t-bn">{t("adminSettings.seoTitleBn")}</Label>
              <Input
                id="set-seo-t-bn"
                value={form.seoTitleBn}
                onChange={(e) => setField("seoTitleBn", e.target.value)}
                lang="bn"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-seo-d-en">{t("adminSettings.seoDescEn")}</Label>
              <Textarea
                id="set-seo-d-en"
                rows={4}
                value={form.seoDescriptionEn}
                onChange={(e) => setField("seoDescriptionEn", e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-seo-d-bn">{t("adminSettings.seoDescBn")}</Label>
              <Textarea
                id="set-seo-d-bn"
                rows={4}
                value={form.seoDescriptionBn}
                onChange={(e) => setField("seoDescriptionBn", e.target.value)}
                lang="bn"
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Sticky save bar */}
      <div className="sticky bottom-0 mt-8 border-t border-border bg-card/95 backdrop-blur px-4 py-3 flex items-center justify-end gap-3 rounded-b-lg z-10">
        <Button
          onClick={submit}
          disabled={saveMut.isPending}
          className="bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
        >
          {saveMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {t("common.save")}
        </Button>
      </div>
    </div>
  );
}
