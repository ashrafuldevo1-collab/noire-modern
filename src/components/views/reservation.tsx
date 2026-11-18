"use client";

// NOIRÉ — Reservation view: step-by-step elegant booking form with live availability.

import { useMemo, useState } from "react";
import { motion as m } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  CalendarX,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Phone,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { ApiError, publicApi } from "@/lib/api-client";
import { formatDate, localizeNumber } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { InnerPageHero } from "@/components/shared/ui-bits";
import type { OpeningHours, Reservation } from "@/lib/types";

const MAX_GUESTS = 20;
const PHONE_RE = /^[+\d][\d\s-]{5,19}$/;

function todayISO(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

interface FormErrors {
  date?: boolean;
  time?: boolean;
  name?: boolean;
  phone?: boolean;
}

function InfoSidebar() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();

  const hours = useMemo<OpeningHours | null>(() => {
    const raw = settings?.openingHours;
    if (!raw) return null;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw) as OpeningHours;
      } catch {
        return null;
      }
    }
    return raw;
  }, [settings?.openingHours]);

  const dayKeys: (keyof OpeningHours)[] = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const points = [t("reservation.info.point1"), t("reservation.info.point2"), t("reservation.info.point3")];

  return (
    <aside className="hidden lg:flex flex-col gap-5">
      {/* Why reserve */}
      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="font-display text-lg font-semibold mb-4">{t("reservation.info.title")}</h3>
        <ul className="space-y-3.5">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed">
              <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-[var(--gold)]" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      {/* Phone */}
      <div className="rounded-lg border border-border bg-card p-5">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-2">
          {t("reservation.info.call")}
        </p>
        <a
          href={settings?.phone ? `tel:${settings.phone}` : undefined}
          className="flex items-center gap-2.5 text-sm font-semibold hover:text-[var(--gold)] transition-colors"
        >
          <Phone className="w-4 h-4 text-[var(--gold)]" />
          <span dir="ltr">{settings?.phone || "—"}</span>
        </a>
      </div>

      {/* Hours mini list */}
      {hours && (
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-3">
            {t("footer.hoursTitle")}
          </p>
          <ul className="space-y-2">
            {dayKeys.map((day) => {
              const h = hours[day];
              if (!h) return null;
              return (
                <li key={day} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{t(`footer.days.${day}`)}</span>
                  <span className="font-medium tabular-nums">
                    {h.closed
                      ? t("footer.closed")
                      : `${localizeNumber(h.open, lang)} – ${localizeNumber(h.close, lang)}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}

export function ReservationView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const { navigate } = useRouter();

  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [requests, setRequests] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState<Reservation | null>(null);

  const availabilityQ = useQuery({
    queryKey: ["availability", date],
    queryFn: () => publicApi.getAvailability(date),
    enabled: Boolean(date),
  });

  const slots = availabilityQ.data?.slots || [];
  const closed = availabilityQ.data?.closed ?? false;

  const mutation = useMutation({
    mutationFn: () =>
      publicApi.createReservation({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        date,
        time,
        guests,
        specialRequests: requests.trim() || undefined,
      }),
    onSuccess: (res) => {
      setSuccess(res.reservation);
      toast.success(t("reservation.toastSuccess"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (err) => {
      const message = err instanceof ApiError ? err.message : t("reservation.toastFailed");
      toast.error(message);
      if (err instanceof ApiError && err.status === 409) {
        availabilityQ.refetch();
        setTime("");
      }
    },
  });

  const handleDateChange = (value: string) => {
    setDate(value);
    setTime("");
    setErrors((e) => ({ ...e, date: false, time: false }));
  };

  const pickGuests = (value: number) => {
    const next = Math.min(MAX_GUESTS, Math.max(1, value));
    setGuests(next);
    // Release the selected slot when it no longer fits the party size
    const chosen = slots.find((s) => s.time === time);
    if (chosen && chosen.remaining < next) setTime("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FormErrors = {
      date: !date || date < todayISO(),
      time: !time,
      name: name.trim().length === 0,
      phone: !PHONE_RE.test(phone.trim()),
    };
    setErrors(next);
    if (next.date || next.time || next.name || next.phone) return;
    mutation.mutate();
  };

  const resetForm = () => {
    setDate(todayISO());
    setTime("");
    setGuests(2);
    setName("");
    setPhone("");
    setEmail("");
    setRequests("");
    setErrors({});
    setSuccess(null);
  };

  const heroImage = settings?.heroImage || "";

  const hero = heroImage ? (
    <InnerPageHero
      title={t("reservation.hero.title")}
      subtitle={t("reservation.hero.subtitle")}
      image={heroImage}
    />
  ) : (
    <section className="relative h-[46vh] min-h-[320px] max-h-[540px] bg-black flex flex-col items-center justify-end pb-14 lg:pb-20 text-center px-4">
      <h1 className="font-display text-4xl lg:text-6xl font-bold text-white tracking-wide">
        {t("reservation.hero.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-white/75 text-sm lg:text-base">{t("reservation.hero.subtitle")}</p>
    </section>
  );

  return (
    <div>
      {hero}

      <section className="py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10">
            {/* Form / success card */}
            <div className="lg:col-span-3 w-full max-w-2xl mx-auto">
              {success ? (
                // ---------- Success state ----------
                <m.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-lg border border-[var(--gold)]/40 bg-card p-8 lg:p-10 text-center"
                >
                  <CheckCircle2 className="w-14 h-14 text-[var(--gold)] mx-auto" strokeWidth={1.5} />
                  <h2 className="font-display text-2xl lg:text-3xl font-bold mt-5">{t("reservation.success.title")}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{t("reservation.success.note")}</p>

                  <div className="mt-7 rounded-md border border-dashed border-[var(--gold)]/60 bg-[var(--gold-muted)]/30 px-5 py-4">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-1.5">
                      {t("reservation.success.number")}
                    </p>
                    <p className="font-mono text-2xl lg:text-3xl font-bold tracking-[0.15em] text-[var(--gold)] select-all" dir="ltr">
                      {success.reservationNumber}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-md border border-border py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">{t("form.date")}</p>
                      <p className="text-xs font-semibold">{formatDate(date, lang)}</p>
                    </div>
                    <div className="rounded-md border border-border py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">{t("form.time")}</p>
                      <p className="text-xs font-semibold tabular-nums" dir="ltr">{time}</p>
                    </div>
                    <div className="rounded-md border border-border py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">{t("form.guests")}</p>
                      <p className="text-xs font-semibold tabular-nums">{localizeNumber(guests, lang)}</p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      onClick={resetForm}
                      variant="outline"
                      className="min-h-[44px] px-6 rounded-md font-semibold"
                    >
                      {t("reservation.success.makeAnother")}
                    </Button>
                    <Button
                      onClick={() => navigate("/order")}
                      className="min-h-[44px] px-6 rounded-md font-semibold gap-2 bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {t("reservation.success.orderOnline")}
                    </Button>
                  </div>
                </m.div>
              ) : (
                // ---------- Booking form ----------
                <m.form
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-lg border border-border bg-card p-6 lg:p-8 space-y-7"
                >
                  {/* Step 1 — Date */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[var(--gold)] text-white text-xs font-bold flex items-center justify-center">
                        1
                      </span>
                      <Label className="text-sm font-semibold">{t("reservation.pickDate")}</Label>
                    </div>
                    <Input
                      type="date"
                      min={todayISO()}
                      value={date}
                      onChange={(e) => handleDateChange(e.target.value)}
                      aria-invalid={errors.date}
                      className="min-h-[44px] max-w-xs bg-background"
                    />
                    {errors.date && <p className="text-xs text-[var(--wine)]">{t("form.pastDate")}</p>}
                  </div>

                  {/* Step 2 — Time slots */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[var(--gold)] text-white text-xs font-bold flex items-center justify-center">
                        2
                      </span>
                      <Label className="text-sm font-semibold">{t("reservation.pickTime")}</Label>
                    </div>

                    {availabilityQ.isError ? (
                      <p className="text-sm text-[var(--wine)]">{t("common.errorDesc")}</p>
                    ) : closed ? (
                      <div className="flex items-start gap-2.5 rounded-md border border-[var(--wine)]/40 bg-[var(--wine)]/10 px-4 py-3 text-sm text-[var(--wine)]">
                        <CalendarX className="w-4 h-4 mt-0.5 shrink-0" />
                        {t("reservation.closed")}
                      </div>
                    ) : availabilityQ.isLoading ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <div key={i} className="h-11 rounded-full bg-muted animate-pulse" />
                        ))}
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-sm text-muted-foreground italic">{t("reservation.noSlots")}</p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5" role="radiogroup" aria-label={t("reservation.pickTime")}>
                        {slots.map((slot) => {
                          const disabled = slot.remaining < guests || slot.remaining <= 0;
                          const selected = time === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={disabled}
                              onClick={() => {
                                setTime(slot.time);
                                setErrors((e) => ({ ...e, time: false }));
                              }}
                              aria-pressed={selected}
                              className={`relative min-h-[44px] px-3 rounded-full border text-sm font-medium transition-all ${
                                selected
                                  ? "bg-[var(--gold)] text-white border-transparent shadow-md"
                                  : disabled
                                    ? "border-border bg-muted/50 text-muted-foreground/60 cursor-not-allowed"
                                    : "border-border bg-card hover:border-[var(--gold)]/60 hover:text-foreground"
                              }`}
                            >
                              <span className="tabular-nums" dir="ltr">{slot.time}</span>
                              {slot.remaining < 8 && slot.remaining > 0 && (
                                <span
                                  className={`block text-[10px] leading-tight ${
                                    selected ? "text-white/80" : "text-[var(--wine)]"
                                  }`}
                                >
                                  {localizeNumber(slot.remaining, lang)} {t("reservation.seatsLeft")}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {errors.time && <p className="text-xs text-[var(--wine)]">{t("reservation.timeRequired")}</p>}
                  </div>

                  {/* Step 3 — Guests */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[var(--gold)] text-white text-xs font-bold flex items-center justify-center">
                        3
                      </span>
                      <Label className="text-sm font-semibold">{t("reservation.pickGuests")}</Label>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => pickGuests(guests - 1)}
                        disabled={guests <= 1}
                        aria-label={t("food.qtyDecrease")}
                        className="w-11 h-11 p-0"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <span className="inline-flex items-center gap-2 min-w-[72px] justify-center" aria-live="polite">
                        <Users className="w-4 h-4 text-[var(--gold)]" />
                        <span className="font-display text-2xl font-bold tabular-nums">
                          {localizeNumber(guests, lang)}
                        </span>
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => pickGuests(guests + 1)}
                        disabled={guests >= MAX_GUESTS}
                        aria-label={t("food.qtyIncrease")}
                        className="w-11 h-11 p-0"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      <span className="text-xs text-muted-foreground">/ {localizeNumber(MAX_GUESTS, lang)}</span>
                    </div>
                  </div>

                  {/* Step 4 — Details */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[var(--gold)] text-white text-xs font-bold flex items-center justify-center">
                        4
                      </span>
                      <Label className="text-sm font-semibold">{t("reservation.yourDetails")}</Label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="res-name">{t("form.name")}</Label>
                        <Input
                          id="res-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t("form.namePlaceholder")}
                          aria-invalid={errors.name}
                          className="min-h-[44px]"
                        />
                        {errors.name && <p className="text-xs text-[var(--wine)]">{t("form.requiredField")}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="res-phone">{t("form.phone")}</Label>
                        <Input
                          id="res-phone"
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t("form.phonePlaceholder")}
                          aria-invalid={errors.phone}
                          className="min-h-[44px]"
                        />
                        {errors.phone && <p className="text-xs text-[var(--wine)]">{t("form.invalidPhone")}</p>}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="res-email">
                        {t("form.email")} <span className="text-muted-foreground">({t("common.optional")})</span>
                      </Label>
                      <Input
                        id="res-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("form.emailPlaceholder")}
                        className="min-h-[44px]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="res-notes">
                        {t("form.notes")} <span className="text-muted-foreground">({t("common.optional")})</span>
                      </Label>
                      <Textarea
                        id="res-notes"
                        value={requests}
                        onChange={(e) => setRequests(e.target.value)}
                        placeholder={t("form.notesPlaceholder")}
                        rows={3}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={mutation.isPending || closed}
                    className="w-full min-h-[44px] rounded-md bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-semibold tracking-wide"
                  >
                    {mutation.isPending ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                        {t("reservation.submitting")}
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        {t("reservation.submit")}
                      </>
                    )}
                  </Button>
                </m.form>
              )}
            </div>

            {/* Info sidebar */}
            <InfoSidebar />
          </div>
        </div>
      </section>
    </div>
  );
}
