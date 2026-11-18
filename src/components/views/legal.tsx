"use client";

// NOIRÉ — Legal views: Privacy Policy + Terms & Conditions (elegant prose layout).

import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/app-providers";
import { useSettings } from "@/hooks/use-settings";
import { formatDate, localizeNumber } from "@/lib/i18n";
import { InnerPageHero } from "@/components/shared/ui-bits";

const CONTAINER = "container mx-auto px-4 lg:px-6";
const EASE = [0.22, 1, 0.36, 1] as const;

interface LegalSection {
  titleKey: string;
  bodyKey: string;
}

const PRIVACY_SECTIONS: LegalSection[] = [
  { titleKey: "privacy.s1.title", bodyKey: "privacy.s1.body" },
  { titleKey: "privacy.s2.title", bodyKey: "privacy.s2.body" },
  { titleKey: "privacy.s3.title", bodyKey: "privacy.s3.body" },
  { titleKey: "privacy.s4.title", bodyKey: "privacy.s4.body" },
  { titleKey: "privacy.s5.title", bodyKey: "privacy.s5.body" },
  { titleKey: "privacy.s6.title", bodyKey: "privacy.s6.body" },
];

const TERMS_SECTIONS: LegalSection[] = [
  { titleKey: "terms.s1.title", bodyKey: "terms.s1.body" },
  { titleKey: "terms.s2.title", bodyKey: "terms.s2.body" },
  { titleKey: "terms.s3.title", bodyKey: "terms.s3.body" },
  { titleKey: "terms.s4.title", bodyKey: "terms.s4.body" },
  { titleKey: "terms.s5.title", bodyKey: "terms.s5.body" },
  { titleKey: "terms.s6.title", bodyKey: "terms.s6.body" },
  { titleKey: "terms.s7.title", bodyKey: "terms.s7.body" },
];

function LegalPage({
  heroTitleKey,
  heroSubtitleKey,
  image,
  sections,
}: {
  heroTitleKey: string;
  heroSubtitleKey: string;
  image: string;
  sections: LegalSection[];
}) {
  const { t, lang } = useI18n();

  return (
    <>
      <InnerPageHero title={t(heroTitleKey)} subtitle={t(heroSubtitleKey)} image={image} />

      <section className="py-14 lg:py-20">
        <div className={CONTAINER}>
          <div className="max-w-3xl mx-auto">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--gold)] font-semibold mb-10 flex items-center gap-3">
              {t("privacy.updated")}:
              <span className="text-muted-foreground normal-case tracking-normal font-normal" suppressHydrationWarning>
                {formatDate(new Date(), lang)}
              </span>
            </p>

            <div className="space-y-10">
              {sections.map((s, i) => (
                <motion.div
                  key={s.titleKey}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="border-l-2 border-[var(--gold)] pl-5 lg:pl-7"
                >
                  <h3 className="font-display text-xl lg:text-2xl font-semibold mb-3">
                    <span className="text-[var(--gold)] mr-2.5">{localizeNumber(i + 1, lang)}.</span>
                    {t(s.titleKey)}
                  </h3>
                  <p className="text-sm lg:text-base text-muted-foreground leading-relaxed">{t(s.bodyKey)}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyView() {
  const { settings } = useSettings();
  return (
    <LegalPage
      heroTitleKey="privacy.hero.title"
      heroSubtitleKey="privacy.hero.subtitle"
      image={settings?.heroImage || ""}
      sections={PRIVACY_SECTIONS}
    />
  );
}

export function TermsView() {
  const { settings } = useSettings();
  return (
    <LegalPage
      heroTitleKey="terms.hero.title"
      heroSubtitleKey="terms.hero.subtitle"
      image={settings?.heroImage || ""}
      sections={TERMS_SECTIONS}
    />
  );
}
