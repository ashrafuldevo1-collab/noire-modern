"use client";

import { Facebook, Instagram, Twitter, Youtube, MapPin, Phone, Mail, ShieldCheck } from "lucide-react";
import { Link } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings, pickLang } from "@/hooks/use-settings";
import { localizeNumber } from "@/lib/i18n";
import type { OpeningHours } from "@/lib/types";

const QUICK_LINKS = [
  { to: "/menu", key: "nav.menu" },
  { to: "/reservation", key: "nav.reservation" },
  { to: "/order", key: "nav.order" },
  { to: "/offers", key: "nav.offers" },
  { to: "/gallery", key: "nav.gallery" },
  { to: "/reviews", key: "nav.reviews" },
];

const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export function Footer() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();

  const hours: OpeningHours | null = (() => {
    if (!settings?.openingHours) return null;
    if (typeof settings.openingHours === "string") {
      try {
        return JSON.parse(settings.openingHours) as OpeningHours;
      } catch {
        return null;
      }
    }
    return settings.openingHours;
  })();

  const socials = [
    { url: settings?.socialFacebook, icon: Facebook, label: "Facebook" },
    { url: settings?.socialInstagram, icon: Instagram, label: "Instagram" },
    { url: settings?.socialTwitter, icon: Twitter, label: "Twitter" },
    { url: settings?.socialYoutube, icon: Youtube, label: "YouTube" },
  ].filter((s) => s.url);

  return (
    <footer className="mt-auto bg-[var(--card)] border-t border-[var(--gold)]/25 pb-safe">
      {/* Gold top accent */}
      <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" />

      <div className="container mx-auto px-4 lg:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="flex items-center justify-center w-10 h-10 rounded-full border border-[var(--gold)]/60 text-[var(--gold)] font-display font-bold text-xl">
                N
              </span>
              <div className="leading-tight">
                <p className="font-display text-2xl font-bold tracking-[0.16em]">
                  {lang === "bn" ? settings?.siteNameBn || "নোয়ারে" : settings?.siteNameEn || "NOIRÉ"}
                </p>
                <p className="text-[10px] tracking-[0.3em] uppercase text-[var(--gold)]">
                  {lang === "bn" ? settings?.taglineBn || "আধুনিক ডাইনিং" : settings?.taglineEn || "Modern Dining"}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              {t("footer.aboutText")}
            </p>
            {socials.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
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
                      className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-[var(--gold)] hover:border-[var(--gold)]/60 hover:-translate-y-0.5 transition-all"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gold)] mb-5">
              {t("footer.quickLinks")}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors"
                  >
                    {t(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link to="/privacy" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">
                  {t("footer.terms")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gold)] mb-5">
              {t("footer.contactTitle")}
            </h3>
            <ul className="space-y-3.5 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--gold)]" />
                <span>{lang === "bn" ? settings?.addressBn : settings?.addressEn}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="w-4 h-4 mt-0.5 shrink-0 text-[var(--gold)]" />
                <a href={`tel:${settings?.phone}`} className="hover:text-[var(--gold)] transition-colors" dir="ltr">
                  {localizeNumber(settings?.phone || "", lang)}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[var(--gold)]" />
                <a href={`mailto:${settings?.email}`} className="hover:text-[var(--gold)] transition-colors">
                  {settings?.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Opening hours */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gold)] mb-5">
              {t("footer.hoursTitle")}
            </h3>
            <ul className="space-y-2 text-sm">
              {DAY_KEYS.map((day) => {
                const h = hours?.[day];
                return (
                  <li key={day} className="flex items-center justify-between gap-4 border-b border-border/60 pb-2">
                    <span className="text-muted-foreground">{t(`footer.days.${day}`)}</span>
                    <span className={h?.closed ? "text-[var(--wine)]" : "text-foreground/90"} dir="ltr">
                      {h?.closed
                        ? t("footer.closed")
                        : h
                          ? `${localizeNumber(h.open, lang)} – ${localizeNumber(h.close, lang)}`
                          : "—"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 lg:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()}{" "}
            <span className="text-foreground font-semibold">
              {lang === "bn" ? settings?.siteNameBn || "নোয়ারে" : settings?.siteNameEn || "NOIRÉ"}
            </span>
            . {t("footer.rights")}
          </p>
          <p className="flex items-center gap-1.5">
            {t("footer.designedBy")}{" "}
            <span className="font-semibold text-[var(--gold)] tracking-wide">{t("footer.studio")}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--gold)]" />
          </p>
          <Link to="/admin" className="hover:text-[var(--gold)] transition-colors uppercase tracking-widest">
            {t("footer.adminPanel")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
