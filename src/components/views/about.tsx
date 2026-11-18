"use client";

// NOIRÉ — About view: story, values, team, numbers, reservation CTA.

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ChefHat, Leaf, Sparkles, Wine } from "lucide-react";
import { useRouter } from "@/lib/router";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings, pickLang } from "@/hooks/use-settings";
import { publicApi } from "@/lib/api-client";
import { localizeNumber } from "@/lib/i18n";
import { SectionHeading } from "@/components/shared/section-heading";
import { InnerPageHero, LoadingGrid, ErrorState } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";

const SECTION = "py-14 lg:py-20";
const CONTAINER = "container mx-auto px-4 lg:px-6";
const EASE = [0.22, 1, 0.36, 1] as const;

const VALUES = [
  { icon: ChefHat, titleKey: "about.values.artistry.title", descKey: "about.values.artistry.desc" },
  { icon: Wine, titleKey: "about.values.collection.title", descKey: "about.values.collection.desc" },
  { icon: Leaf, titleKey: "about.values.fresh.title", descKey: "about.values.fresh.desc" },
  { icon: Sparkles, titleKey: "about.values.moments.title", descKey: "about.values.moments.desc" },
];

const TEAM = [
  { nameKey: "about.team.name1", roleKey: "about.team.role1" },
  { nameKey: "about.team.name2", roleKey: "about.team.role2" },
  { nameKey: "about.team.name3", roleKey: "about.team.role3" },
];

// ---------------- Story ----------------

function Story() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const image = settings?.aboutImage || settings?.heroImage || "";

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative"
          >
            <div
              aria-hidden
              className="absolute -top-4 -left-4 lg:-top-6 lg:-left-6 w-full h-full border border-[var(--gold)]/50 rounded-lg"
            />
            <div className="img-zoom rounded-lg overflow-hidden border border-border aspect-[4/3]">
              <img
                src={image}
                alt={pickLang(settings, lang, "aboutTitle")}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
          >
            <span className="text-[11px] uppercase tracking-[0.35em] font-semibold text-[var(--gold)]">
              {t("about.story.eyebrow")}
            </span>
            <h2 className="font-display text-3xl lg:text-[2.75rem] font-bold leading-tight mt-3">
              {pickLang(settings, lang, "aboutTitle")}
            </h2>
            <span aria-hidden className="block h-px w-20 bg-[var(--gold)]/70 my-6" />
            <p className="text-sm lg:text-base text-foreground/85 leading-relaxed">
              {pickLang(settings, lang, "aboutText")}
            </p>
            <p className="mt-4 text-sm lg:text-base text-muted-foreground leading-relaxed">
              {t("about.story.p2")}
            </p>
            <p className="mt-4 text-sm lg:text-base text-muted-foreground leading-relaxed">
              {t("about.story.p3")}
            </p>
            <p className="mt-4 text-sm lg:text-base text-muted-foreground leading-relaxed">
              {t("about.story.p4")}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ---------------- Values ----------------

function Values() {
  const { t } = useI18n();

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading eyebrow={t("about.values.eyebrow")} title={t("about.values.title")} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {VALUES.map(({ icon: Icon, titleKey, descKey }, i) => (
            <motion.div
              key={titleKey}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: (i % 4) * 0.08, ease: EASE }}
              className="text-center bg-card border border-border rounded-lg p-5 lg:p-6 hover:border-[var(--gold)]/50 hover-lift transition-colors"
            >
              <span className="mx-auto mb-5 w-12 h-12 rounded-full border border-[var(--gold)]/50 text-[var(--gold)] flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden />
              </span>
              <h3 className="font-display text-lg font-semibold">{t(titleKey)}</h3>
              <p className="mt-2.5 text-[13px] text-muted-foreground leading-relaxed">{t(descKey)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------- Team strip ----------------

function Team() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const q = useQuery({ queryKey: ["about-gallery"], queryFn: () => publicApi.getGallery() });
  const images = q.data?.images ?? [];
  const teamPhotos = images.filter((i) => (i.category || "").toLowerCase() === "team");
  const photos = teamPhotos.length >= 3 ? teamPhotos : images.slice(0, 3);

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <SectionHeading
          eyebrow={t("about.team.eyebrow")}
          title={t("about.team.title")}
          subtitle={t("about.team.subtitle")}
        />
        {q.isLoading && <LoadingGrid count={3} aspect="aspect-[3/4]" />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {!q.isLoading && !q.isError && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 lg:gap-6">
            {TEAM.map(({ nameKey, roleKey }, i) => (
              <motion.figure
                key={nameKey}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: (i % 3) * 0.08, ease: EASE }}
                className="group"
              >
                <div className="img-zoom rounded-lg overflow-hidden border border-border aspect-[3/4] group-hover:border-[var(--gold)]/50 transition-colors">
                  <img
                    src={photos[i]?.image || settings?.heroImage || ""}
                    alt={t(nameKey)}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="mt-4 text-center">
                  <p className="font-display text-lg font-semibold">{t(nameKey)}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-[var(--gold)]">
                    {t(roleKey)}
                  </p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------- Numbers band ----------------

function Numbers() {
  const { t, lang } = useI18n();

  const stats = [
    { value: localizeNumber("2015", lang), labelKey: "about.numbers.estPrefix" },
    { value: `${localizeNumber("50", lang)}+`, labelKey: "about.numbers.dishes" },
    { value: `${localizeNumber("25,000", lang)}+`, labelKey: "about.numbers.guests" },
    { value: localizeNumber("4.9", lang), labelKey: "about.numbers.rating" },
  ];

  return (
    <section className="py-14 lg:py-20 bg-[var(--card)] border-y border-[var(--gold)]/30">
      <div className={CONTAINER}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 text-center">
          {stats.map(({ value, labelKey }, i) => (
            <motion.div
              key={labelKey}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: (i % 4) * 0.08, ease: EASE }}
            >
              <p className="font-display text-3xl lg:text-4xl font-bold text-[var(--gold)]" dir="ltr">
                {value}
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {t(labelKey)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------- Reservation CTA ----------------

function Cta() {
  const { t } = useI18n();
  const { navigate } = useRouter();

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="max-w-2xl mx-auto text-center"
        >
          <span aria-hidden className="hidden sm:inline gold-divider text-[var(--gold)] text-xs mb-6">
            ✦ ✦ ✦
          </span>
          <h2 className="font-display text-3xl lg:text-4xl font-bold">{t("about.cta.title")}</h2>
          <p className="mt-4 text-sm lg:text-base text-muted-foreground leading-relaxed">
            {t("about.cta.subtitle")}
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
  );
}

// ---------------- View ----------------

export function AboutView() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();

  return (
    <>
      <InnerPageHero
        title={pickLang(settings, lang, "aboutTitle")}
        subtitle={t("about.hero.subtitle")}
        image={settings?.aboutImage || settings?.heroImage || ""}
      />
      <Story />
      <Values />
      <Team />
      <Numbers />
      <Cta />
    </>
  );
}
