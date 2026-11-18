"use client";

// NOIRÉ — Ordering view: cart + checkout + order tracking in a tabbed single view.

import { useState } from "react";
import { motion as m } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import {
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useMounted } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { ApiError, publicApi } from "@/lib/api-client";
import { formatPrice, formatDateTime, localizeNumber } from "@/lib/i18n";
import { useCartStore, cartSubtotal, type CartItem } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InnerPageHero, EmptyState } from "@/components/shared/ui-bits";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types";

const FREE_DELIVERY_THRESHOLD = 2000;
const MAX_QTY = 50;
const PHONE_RE = /^[+\d][\d\s-]{5,19}$/;
const STEPS: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "READY", "DELIVERED"];

// ---------- Local status badge (StatusBadge-style) ----------
const STATUS_TONES: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  CONFIRMED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  PREPARING: "bg-[var(--gold)]/15 text-[var(--gold)] border-[var(--gold)]/40",
  READY: "bg-[var(--gold)]/15 text-[var(--gold)] border-[var(--gold)]/40",
  DELIVERED: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-600/30",
  CANCELLED: "bg-[var(--wine)]/15 text-[var(--wine)] border-[var(--wine)]/40",
  PAID: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  FAILED: "bg-[var(--wine)]/15 text-[var(--wine)] border-[var(--wine)]/40",
};

function StatusBadge({ status }: { status: string }) {
  const { t } = useI18n();
  const sLabel = t(`status.${status}`);
  const label = sLabel !== `status.${status}` ? sLabel : t(`payment.${status}`);
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wider ${STATUS_TONES[status] || "bg-muted text-muted-foreground border-border"}`}>
      {label}
    </span>
  );
}

// ---------- Vertical status timeline ----------
function StatusTimeline({ status }: { status: OrderStatus }) {
  const { t } = useI18n();

  if (status === "CANCELLED") {
    return (
      <div className="flex items-start gap-2.5 rounded-md border border-[var(--wine)]/40 bg-[var(--wine)]/10 px-4 py-3 text-sm text-[var(--wine)]">
        <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
        {t("order.cancelledNote")}
      </div>
    );
  }

  const idx = STEPS.indexOf(status);

  return (
    <ol className="mt-2" aria-label={t("track.timeline")}>
      {STEPS.map((step, i) => {
        const reached = i <= idx;
        return (
          <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
            {i < STEPS.length - 1 && (
              <span
                className={`absolute left-[15px] top-8 bottom-0 w-px ${i < idx ? "bg-[var(--gold)]/60" : "bg-border"}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                reached
                  ? "bg-[var(--gold)] border-transparent text-white"
                  : "bg-card border-border text-muted-foreground/50"
              }`}
            >
              {reached ? <Check className="w-4 h-4" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
            </span>
            <div className="pt-1">
              <p className={`text-sm font-semibold ${reached ? "text-foreground" : "text-muted-foreground/60"}`}>
                {t(`status.${step}`)}
              </p>
              <p className={`text-xs mt-0.5 ${reached ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                {t(`order.step.${step}`)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ---------- Cart line ----------
function CartLine({ item }: { item: CartItem }) {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const symbol = settings?.currencySymbol || "৳";
  const name = lang === "bn" ? item.nameBn : item.nameEn;

  return (
    <div className="flex gap-4 rounded-lg border border-border bg-card p-4">
      <img
        src={item.image}
        alt={name}
        loading="lazy"
        className="w-20 h-20 rounded-md object-cover shrink-0 border border-border/60"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold truncate">{name}</h3>
            <p className="text-sm text-[var(--gold)] font-medium mt-0.5">
              {formatPrice(item.price, symbol, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.id)}
            aria-label={t("cart.remove")}
            className="w-11 h-11 -mr-1.5 -mt-1.5 rounded-md flex items-center justify-center text-muted-foreground hover:text-[var(--wine)] hover:bg-[var(--wine)]/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 mt-2">
          {/* Quantity stepper */}
          <div className="flex items-center border border-border rounded-md overflow-hidden bg-background">
            <button
              type="button"
              onClick={() => setQuantity(item.id, item.quantity - 1)}
              aria-label={t("food.qtyDecrease")}
              className="w-9 h-9 flex items-center justify-center hover:bg-muted transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-9 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {localizeNumber(item.quantity, lang)}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= MAX_QTY}
              aria-label={t("food.qtyIncrease")}
              className="w-9 h-9 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-sm font-semibold text-[var(--gold)] tabular-nums whitespace-nowrap">
            {formatPrice(item.price * item.quantity, symbol, lang)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function OrderingView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  // Cart persists in localStorage — gate rendering until after hydration to
  // avoid an SSR/client mismatch when the cart is non-empty on load.
  const cartReady = useMounted();

  const itemsRaw = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const items = cartReady ? itemsRaw : [];

  const [tab, setTab] = useState("cart");
  const [placed, setPlaced] = useState<Order | null>(null);

  // ---- checkout form ----
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<"COD" | "ONLINE">("COD");
  const [errors, setErrors] = useState<{ name?: boolean; phone?: boolean; address?: boolean }>({});

  // ---- track form ----
  const [trackNumber, setTrackNumber] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [tracked, setTracked] = useState<Order | null>(null);
  const [trackNotFound, setTrackNotFound] = useState(false);

  const symbol = settings?.currencySymbol || "৳";
  const onlineDisabled = settings ? !settings.onlinePaymentEnabled : false;

  const subtotal = cartSubtotal(items);
  const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = items.length === 0 || freeDelivery ? 0 : (settings?.deliveryFee ?? 0);
  const taxPercent = settings?.taxPercent ?? 0;
  const tax = taxPercent > 0 ? Math.round(subtotal * (taxPercent / 100) * 100) / 100 : 0;
  const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

  // ---- mutations ----
  const placeOrder = useMutation({
    mutationFn: () =>
      publicApi.createOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim() || undefined,
        deliveryAddress: address.trim(),
        notes: notes.trim() || undefined,
        paymentMethod: payment,
        items: items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
      }),
    onSuccess: (res) => {
      clear();
      setPlaced(res.order);
      setErrors({});
      toast.success(t("order.toastSuccess"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : t("order.toastFailed"));
    },
  });

  const trackOrder = useMutation({
    mutationFn: (vars: { orderNumber: string; phone: string }) =>
      publicApi.trackOrder(vars.orderNumber, vars.phone),
    onSuccess: (res) => {
      setTracked(res.order);
      setTrackNotFound(false);
    },
    onError: (err) => {
      setTracked(null);
      if (err instanceof ApiError && err.status === 404) {
        setTrackNotFound(true);
      } else {
        setTrackNotFound(false);
        toast.error(err instanceof ApiError ? err.message : t("order.trackFailed"));
      }
    },
  });

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      name: name.trim().length === 0,
      phone: !PHONE_RE.test(phone.trim()),
      address: address.trim().length < 10,
    };
    setErrors(next);
    if (next.name || next.phone || next.address) return;
    placeOrder.mutate();
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!(trackNumber ?? "").trim() || !(trackPhone ?? "").trim()) return;
    trackOrder.mutate({ orderNumber: (trackNumber ?? "").trim(), phone: (trackPhone ?? "").trim() });
  };

  const heroImage = settings?.heroImage || "";

  const hero = heroImage ? (
    <InnerPageHero title={t("order.hero.title")} subtitle={t("order.hero.subtitle")} image={heroImage} />
  ) : (
    <section className="relative h-[46vh] min-h-[320px] max-h-[540px] bg-black flex flex-col items-center justify-end pb-14 lg:pb-20 text-center px-4">
      <h1 className="font-display text-4xl lg:text-6xl font-bold text-white tracking-wide">
        {t("order.hero.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-white/75 text-sm lg:text-base">{t("order.hero.subtitle")}</p>
    </section>
  );

  // ---------- Success panel (after placing an order) ----------
  const successPanel = placed && (
    <m.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-xl mx-auto rounded-lg border border-[var(--gold)]/40 bg-card p-8 lg:p-10 text-center"
    >
      <CheckCircle2 className="w-14 h-14 text-[var(--gold)] mx-auto" strokeWidth={1.5} />
      <h2 className="font-display text-2xl lg:text-3xl font-bold mt-5">{t("order.success.title")}</h2>

      <div className="mt-6 rounded-md border border-dashed border-[var(--gold)]/60 bg-[var(--gold-muted)]/30 px-5 py-4">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-1.5">
          {t("order.success.number")}
        </p>
        <p className="font-mono text-2xl lg:text-3xl font-bold tracking-[0.12em] text-[var(--gold)] select-all" dir="ltr">
          {placed.orderNumber}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-center gap-3 text-sm">
        <span className="font-semibold text-[var(--gold)]">{formatPrice(placed.total, symbol, lang)}</span>
        <Separator orientation="vertical" className="h-4" />
        <span className="text-muted-foreground">{t(`payment.${placed.paymentMethod}`)}</span>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">{t("order.success.note")}</p>

      <Button
        onClick={() => {
          setTrackNumber(placed.orderNumber);
          setTrackPhone(placed.customerPhone ?? "");
          setTab("track");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="mt-7 min-h-[44px] px-6 rounded-md bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-semibold gap-2"
      >
        <Search className="w-4 h-4" />
        {t("order.success.trackBtn")}
      </Button>
    </m.div>
  );

  return (
    <div>
      {hero}

      <section className="py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-6">
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="h-auto w-full max-w-md mx-auto grid grid-cols-2 bg-card border border-border rounded-full p-1.5 mb-10">
              <TabsTrigger
                value="cart"
                className="rounded-full min-h-[44px] px-4 text-xs lg:text-sm font-semibold uppercase tracking-wider data-[state=active]:bg-[var(--gold)] data-[state=active]:text-white data-[state=active]:shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                {t("order.cartTab")}
              </TabsTrigger>
              <TabsTrigger
                value="track"
                className="rounded-full min-h-[44px] px-4 text-xs lg:text-sm font-semibold uppercase tracking-wider data-[state=active]:bg-[var(--gold)] data-[state=active]:text-white data-[state=active]:shadow-md"
              >
                <Search className="w-4 h-4" />
                {t("order.trackTab")}
              </TabsTrigger>
            </TabsList>

            {/* ================= CART & CHECKOUT ================= */}
            <TabsContent value="cart">
              {placed ? (
                successPanel
              ) : items.length === 0 ? (
                <EmptyState
                  title={t("cart.empty")}
                  description={t("cart.emptyDesc")}
                  action={
                    <Link
                      to="/menu"
                      className="mt-3 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--gold)] text-white text-sm font-semibold hover:bg-[var(--gold-soft)] transition-colors"
                    >
                      {t("order.browseMenu")}
                    </Link>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
                  {/* Cart items */}
                  <div className="lg:col-span-3 space-y-4">
                    <m.div
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="flex items-baseline justify-between"
                    >
                      <h2 className="font-display text-2xl font-bold">{t("cart.title")}</h2>
                      <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        {localizeNumber(items.length, lang)} {t("cart.items")}
                      </span>
                    </m.div>
                    {items.map((item) => (
                      <CartLine key={item.id} item={item} />
                    ))}
                  </div>

                  {/* Summary — sticky on lg, spans both rows so stickiness works */}
                  <m.aside
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.08 }}
                    className="lg:col-span-2 lg:row-span-2 lg:sticky lg:top-24 self-start"
                  >
                    <div className="rounded-lg border border-border bg-card p-5 lg:p-6">
                      <h3 className="font-display text-lg font-bold mb-4">{t("order.summary")}</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                          <span className="font-medium tabular-nums">{formatPrice(subtotal, symbol, lang)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">{t("cart.deliveryFee")}</span>
                          <span className="font-medium tabular-nums">
                            {formatPrice(deliveryFee, symbol, lang)}
                          </span>
                        </div>
                        {taxPercent > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">
                              {t("order.tax")} ({localizeNumber(taxPercent, lang)}%)
                            </span>
                            <span className="font-medium tabular-nums">{formatPrice(tax, symbol, lang)}</span>
                          </div>
                        )}
                      </div>

                      {freeDelivery && (
                        <p className="mt-3.5 flex items-center gap-2 text-xs font-semibold text-[var(--gold)]">
                          <Sparkles className="w-3.5 h-3.5" />
                          {t("order.freeDeliveryHint")}
                        </p>
                      )}

                      <Separator className="my-4" />

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold uppercase tracking-wider">{t("cart.total")}</span>
                        <span className="font-display text-2xl font-bold text-[var(--gold)] tabular-nums">
                          {formatPrice(total, symbol, lang)}
                        </span>
                      </div>
                    </div>
                  </m.aside>

                  {/* Checkout form */}
                  <m.form
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.14 }}
                    onSubmit={handleCheckout}
                    noValidate
                    className="lg:col-span-3 lg:col-start-1 rounded-lg border border-border bg-card p-5 lg:p-6 space-y-5"
                  >
                    <h3 className="font-display text-lg font-bold">{t("order.checkout")}</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="ord-name">{t("form.name")}</Label>
                        <Input
                          id="ord-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t("form.namePlaceholder")}
                          aria-invalid={errors.name}
                          className="min-h-[44px]"
                        />
                        {errors.name && <p className="text-xs text-[var(--wine)]">{t("form.requiredField")}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="ord-phone">{t("form.phone")}</Label>
                        <Input
                          id="ord-phone"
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
                      <Label htmlFor="ord-email">
                        {t("form.email")} <span className="text-muted-foreground">({t("common.optional")})</span>
                      </Label>
                      <Input
                        id="ord-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("form.emailPlaceholder")}
                        className="min-h-[44px]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="ord-address">{t("form.address")}</Label>
                      <Textarea
                        id="ord-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={t("form.addressPlaceholder")}
                        rows={3}
                        aria-invalid={errors.address}
                      />
                      {errors.address && <p className="text-xs text-[var(--wine)]">{t("order.addressRequired")}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="ord-notes">
                        {t("form.notes")} <span className="text-muted-foreground">({t("common.optional")})</span>
                      </Label>
                      <Textarea
                        id="ord-notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t("form.notesPlaceholder")}
                        rows={2}
                      />
                    </div>

                    {/* Payment method */}
                    <div className="space-y-2.5">
                      <Label className="text-sm font-semibold">{t("order.payment")}</Label>
                      <RadioGroup
                        value={payment}
                        onValueChange={(v) => setPayment(v as "COD" | "ONLINE")}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                      >
                        {/* COD */}
                        <div
                          className={`rounded-lg border p-4 transition-colors ${
                            payment === "COD" ? "border-[var(--gold)] bg-[var(--gold-muted)]/25" : "border-border"
                          }`}
                        >
                          <label htmlFor="pay-cod" className="flex items-start gap-3 cursor-pointer">
                            <RadioGroupItem value="COD" id="pay-cod" className="mt-0.5" />
                            <div>
                              <p className="flex items-center gap-2 text-sm font-semibold">
                                <Banknote className="w-4 h-4 text-[var(--gold)]" />
                                {t("payment.COD")}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">{t("order.payment.codDesc")}</p>
                            </div>
                          </label>
                        </div>

                        {/* Online — disabled when not enabled in settings */}
                        <div
                          className={`rounded-lg border p-4 transition-colors ${
                            onlineDisabled
                              ? "border-border opacity-60"
                              : payment === "ONLINE"
                                ? "border-[var(--gold)] bg-[var(--gold-muted)]/25"
                                : "border-border"
                          }`}
                        >
                          <label
                            htmlFor="pay-online"
                            className={`flex items-start gap-3 ${onlineDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                          >
                            <RadioGroupItem value="ONLINE" id="pay-online" disabled={onlineDisabled} className="mt-0.5" />
                            <div>
                              <p className="flex items-center gap-2 text-sm font-semibold">
                                <CreditCard className="w-4 h-4 text-[var(--gold)]" />
                                {t("payment.ONLINE")}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">{t("order.payment.onlineDesc")}</p>
                              {onlineDisabled && (
                                <p className="text-[11px] italic text-muted-foreground mt-1.5">
                                  {t("order.payment.onlineDisabled")}
                                </p>
                              )}
                            </div>
                          </label>
                        </div>
                      </RadioGroup>

                      {payment === "ONLINE" && !onlineDisabled && (
                        <p className="flex items-start gap-2 text-[11px] text-muted-foreground">
                          <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--gold)]" />
                          {t("order.payment.securityNote")}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={placeOrder.isPending || items.length === 0}
                      className="w-full min-h-[44px] rounded-md bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-semibold tracking-wide"
                    >
                      {placeOrder.isPending ? (
                        <>
                          <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          {t("order.placing")}
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          {t("order.placeOrder")}
                        </>
                      )}
                    </Button>
                  </m.form>
                </div>
              )}
            </TabsContent>

            {/* ================= TRACK ORDER ================= */}
            <TabsContent value="track">
              <div className="max-w-2xl mx-auto space-y-8">
                {/* Track form */}
                <m.form
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  onSubmit={handleTrack}
                  noValidate
                  className="rounded-lg border border-border bg-card p-5 lg:p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold">{t("track.title")}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="tr-number">{t("track.orderNumber")}</Label>
                      <Input
                        id="tr-number"
                        value={trackNumber}
                        onChange={(e) => setTrackNumber(e.target.value)}
                        placeholder="NR-XXXXXX"
                        dir="ltr"
                        className="min-h-[44px] font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="tr-phone">{t("track.phone")}</Label>
                      <Input
                        id="tr-phone"
                        type="tel"
                        value={trackPhone}
                        onChange={(e) => setTrackPhone(e.target.value)}
                        placeholder={t("form.phonePlaceholder")}
                        dir="ltr"
                        className="min-h-[44px]"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={trackOrder.isPending || !(trackNumber ?? "").trim() || !(trackPhone ?? "").trim()}
                    className="w-full min-h-[44px] rounded-md bg-[var(--gold)] text-white hover:bg-[var(--gold-soft)] font-semibold gap-2"
                  >
                    {trackOrder.isPending ? (
                      <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                    {t("track.trackBtn")}
                  </Button>
                  {trackNotFound && (
                    <p className="text-sm text-[var(--wine)] text-center" role="alert">
                      {t("track.notFound")}
                    </p>
                  )}
                </m.form>

                {/* Tracked order result */}
                {tracked && (
                  <m.article
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-lg border border-border bg-card p-5 lg:p-8 space-y-6"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-1">
                          {t("order.success.number")}
                        </p>
                        <p className="font-mono text-xl lg:text-2xl font-bold tracking-[0.12em] text-[var(--gold)] select-all" dir="ltr">
                          {tracked.orderNumber}
                        </p>
                      </div>
                      <StatusBadge status={tracked.status} />
                    </div>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <ReceiptText className="w-3.5 h-3.5 text-[var(--gold)]" />
                      {t("order.placedOn")} {formatDateTime(tracked.createdAt, lang)}
                    </p>

                    {/* Timeline */}
                    <div>
                      <h3 className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-3">
                        {t("track.timeline")}
                      </h3>
                      <StatusTimeline status={tracked.status} />
                    </div>

                    {/* Items */}
                    <div>
                      <h3 className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-3">
                        {t("order.items")}
                      </h3>
                      <ul className="space-y-3">
                        {tracked.items.map((oi) => (
                          <li key={oi.id} className="flex items-center gap-3">
                            {oi.image ? (
                              <img
                                src={oi.image}
                                alt={lang === "bn" ? oi.nameBn : oi.nameEn}
                                loading="lazy"
                                className="w-12 h-12 rounded-md object-cover border border-border/60 shrink-0"
                              />
                            ) : null}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {lang === "bn" ? oi.nameBn : oi.nameEn}
                              </p>
                              <p className="text-xs text-muted-foreground tabular-nums">
                                {localizeNumber(oi.quantity, lang)} × {formatPrice(oi.price, symbol, lang)}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-[var(--gold)] tabular-nums whitespace-nowrap">
                              {formatPrice(oi.price * oi.quantity, symbol, lang)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Totals */}
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                        <span className="font-medium tabular-nums">{formatPrice(tracked.subtotal, symbol, lang)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{t("cart.deliveryFee")}</span>
                        <span className="font-medium tabular-nums">{formatPrice(tracked.deliveryFee, symbol, lang)}</span>
                      </div>
                      {tracked.discount > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">{t("cart.discount")}</span>
                          <span className="font-medium tabular-nums text-[var(--wine)]">
                            −{formatPrice(tracked.discount, symbol, lang)}
                          </span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase tracking-wider">{t("cart.total")}</span>
                        <span className="font-display text-xl font-bold text-[var(--gold)] tabular-nums">
                          {formatPrice(tracked.total, symbol, lang)}
                        </span>
                      </div>
                    </div>

                    {/* Payment */}
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        {t("order.paymentStatus")}
                      </span>
                      <StatusBadge status={tracked.paymentStatus} />
                      <span className="text-xs text-muted-foreground">({t(`payment.${tracked.paymentMethod}`)})</span>
                    </div>
                  </m.article>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
}
