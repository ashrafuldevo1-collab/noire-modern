"use client";

// NOIRÉ — Contact view: info cards, demo message form, map, reservation CTA.
// NOTE: the message form has no API — it simulates success locally (clearly marked as a demo).

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Facebook,
  Info,
  Instagram,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { localizeNumber } from "@/lib/i18n";
import { InnerPageHero } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { OpeningHours } from "@/lib/types";

const SECTION = "py-14 lg:py-20";
const CONTAINER = "container mx-auto px-4 lg:px-6";
const EASE = [0.22, 1, 0.36, 1] as const;

const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

function parseHours(raw: OpeningHours | string | null | undefined): OpeningHours | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as OpeningHours;
    } catch {
      return null;
    }
  }
  return raw;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const EMPTY_FORM: FormState = { name: "", email: "", phone: "", message: "" };

// ---------------- Message form (demo) ----------------

function MessageForm() {
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    timerRef.current = window.setTimeout(() => {
      setSending(false);
      toast.success(t("contact.form.success"));
      setForm(EMPTY_FORM);
    }, 800);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
      onSubmit={onSubmit}
      className="bg-card border border-border rounded-lg p-5 lg:p-7 space-y-4"
    >
      <h3 className="font-display text-2xl font-semibold">{t("contact.form.title")}</h3>
      <p className="text-sm text-muted-foreground">{t("contact.form.subtitle")}</p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contact-name">{t("form.name")}</Label>
          <Input
            id="contact-name"
            value={form.name}
            onChange={set("name")}
            placeholder={t("form.namePlaceholder")}
            required
            minLength={2}
            className="min-h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">{t("form.email")}</Label>
          <Input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={set("email")}
            placeholder={t("form.emailPlaceholder")}
            required
            className="min-h-11"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-phone">{t("form.phone")}</Label>
        <Input
          id="contact-phone"
          type="tel"
          value={form.phone}
          onChange={set("phone")}
          placeholder={t("form.phonePlaceholder")}
          className="min-h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">{t("contact.form.message")}</Label>
        <Textarea
          id="contact-message"
          value={form.message}
          onChange={set("message")}
          placeholder={t("contact.form.messagePlaceholder")}
          required
          rows={5}
        />
      </div>

      <p className="flex items-start gap-2 text-[11px] text-muted-foreground/85">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
        {t("contact.form.demoNote")}
      </p>

      <Button
        type="submit"
        disabled={sending}
        className="w-full min-h-11 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
      >
        {sending ? t("form.submitting") : t("contact.form.send")}
      </Button>
    </motion.form>
  );
}

// ---------------- Info column ----------------

function InfoColumn() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const hours = parseHours(settings?.openingHours);

  const socials = [
    { url: settings?.socialFacebook, icon: Facebook, label: "Facebook" },
    { url: settings?.socialInstagram, icon: Instagram, label: "Instagram" },
    { url: settings?.socialTwitter, icon: Twitter, label: "Twitter" },
    { url: settings?.socialYoutube, icon: Youtube, label: "YouTube" },
  ].filter((s) => s.url);

  const cards = [
    {
      icon: MapPin,
      labelKey: "contact.info.address",
      value: lang === "bn" ? settings?.addressBn || "" : settings?.addressEn || "",
      href: undefined as string | undefined,
      ltr: false,
    },
    {
      icon: Phone,
      labelKey: "contact.info.phone",
      value: settings?.phone || "",
      href: settings?.phone ? `tel:${settings.phone}` : undefined,
      ltr: true,
    },
    {
      icon: Mail,
      labelKey: "contact.info.email",
      value: settings?.email || "",
      href: settings?.email ? `mailto:${settings.email}` : undefined,
      ltr: true,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: EASE }}
      className="space-y-4"
    >
      <h3 className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
        {t("contact.info.title")}
      </h3>

      {cards.map(({ icon: Icon, labelKey, value, href, ltr }) => (
        <div key={labelKey} className="flex gap-4 bg-card border border-border rounded-lg p-4 lg:p-5">
          <span className="w-11 h-11 rounded-full bg-[var(--gold-muted)] text-[var(--gold)] flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
              {t(labelKey)}
            </p>
            {href ? (
              <a
                href={href}
                className="block mt-1 text-sm text-foreground/85 leading-relaxed hover:text-[var(--gold)] transition-colors break-words"
                dir={ltr ? "ltr" : undefined}
              >
                {value}
              </a>
            ) : (
              <p className="mt-1 text-sm text-foreground/85 leading-relaxed">{value}</p>
            )}
          </div>
        </div>
      ))}

      {/* Opening hours */}
      <div className="bg-card border border-border rounded-lg p-4 lg:p-5">
        <div className="flex gap-4">
          <span className="w-11 h-11 rounded-full bg-[var(--gold-muted)] text-[var(--gold)] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" aria-hidden />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
              {t("contact.info.hours")}
            </p>
            <ul className="mt-2.5 grid sm:grid-cols-2 gap-x-6">
              {DAY_KEYS.map((day) => {
                const h = hours?.[day];
                return (
                  <li
                    key={day}
                    className="flex items-center justify-between gap-3 py-1.5 border-b border-border/60 last:border-0 text-sm"
                  >
                    <span className="text-muted-foreground">{t(`footer.days.${day}`)}</span>
                    {h?.closed ? (
                      <span className="font-medium text-[var(--wine)]">{t("footer.closed")}</span>
                    ) : h ? (
                      <span className="text-foreground/90" dir="ltr">
                        {localizeNumber(h.open, lang)} – {localizeNumber(h.close, lang)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {socials.length > 0 && (
        <div className="flex items-center gap-4 pt-1">
          <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
            {t("footer.followUs")}
          </p>
          <div className="flex items-center gap-2.5">
            {socials.map(({ url, icon: Icon, label }) => (
              <a
                key={label}
                href={url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-11 h-11 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-[var(--gold)] hover:border-[var(--gold)]/60 transition-colors"
              >
                <Icon className="w-4 h-4" aria-hidden />
              </a>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ---------------- View ----------------

export function ContactView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings?.addressEn || "")}`;

  return (
    <>
      <InnerPageHero title={t("nav.contact")} subtitle={t("contact.hero.subtitle")} image={settings?.heroImage || ""} />

      {/* Info + form */}
      <section className={SECTION}>
        <div className={CONTAINER}>
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            <InfoColumn />
            <MessageForm />
          </div>
        </div>
      </section>

      {/* Map / directions */}
      <section className={SECTION}>
        <div className={CONTAINER}>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-center mb-8 lg:mb-10">
            {t("contact.map.title")}
          </h2>
          {settings?.mapEmbedUrl ? (
            <iframe
              src={settings.mapEmbedUrl}
              className="w-full h-[400px] rounded-lg border"
              loading="lazy"
              title={t("contact.map.title")}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: EASE }}
              className="rounded-lg border border-[var(--gold)]/30 bg-[var(--card)] px-6 py-12 lg:py-16 flex flex-col items-center text-center gap-4"
            >
              <span className="w-14 h-14 rounded-full border border-[var(--gold)]/50 text-[var(--gold)] flex items-center justify-center">
                <MapPin className="w-6 h-6" aria-hidden />
              </span>
              <p className="font-display text-xl lg:text-2xl font-semibold max-w-md leading-relaxed">
                {lang === "bn" ? settings?.addressBn : settings?.addressEn}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 min-h-11 px-7 rounded-md bg-[var(--gold)] text-white text-sm font-medium hover:bg-[var(--gold-soft)] transition-colors"
              >
                <Navigation className="w-4 h-4" aria-hidden />
                {t("contact.directions")}
              </a>
            </motion.div>
          )}
        </div>
      </section>

      {/* Reservation CTA */}
      <section className={SECTION}>
        <div className={CONTAINER}>
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative overflow-hidden rounded-xl border border-[var(--gold)]/30 bg-[var(--card)] px-6 py-12 lg:py-16 text-center"
          >
            <span aria-hidden className="hidden sm:inline gold-divider text-[var(--gold)] text-xs mb-6">
              ✦ ✦ ✦
            </span>
            <h2 className="font-display text-3xl lg:text-4xl font-bold">{t("contact.cta.title")}</h2>
            <p className="mt-4 text-sm lg:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
              {t("contact.cta.subtitle")}
            </p>
            <Button
              onClick={() => navigate("/reservation")}
              className="mt-8 min-h-11 px-8 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
            >
              {t("nav.reserveTable")}
            </Button>
          </motion.div>
        </div>
      </section>
    </>
  );
}
