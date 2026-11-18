"use client";

import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/app-providers";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  dark?: boolean;
}

export function SectionHeading({ eyebrow, title, subtitle, align = "center", dark }: SectionHeadingProps) {
  const { t } = useI18n();
  const alignCls = align === "center" ? "text-center items-center" : "text-left items-start";
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col ${alignCls} mb-10 lg:mb-14`}
    >
      {eyebrow && (
        <span
          className={`text-[11px] lg:text-xs uppercase tracking-[0.35em] font-semibold text-[var(--gold)] mb-3 flex items-center gap-3 ${
            align === "center" ? "" : ""
          }`}
        >
          {align === "center" && <span className="hidden sm:inline gold-divider" />}
          {eyebrow}
          {align === "center" && <span className="hidden sm:inline gold-divider" />}
        </span>
      )}
      <h2
        className={`font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight ${
          dark ? "text-white" : "text-foreground"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3.5 max-w-2xl text-sm lg:text-base leading-relaxed ${
            dark ? "text-white/65" : "text-muted-foreground"
          }`}
        >
          {subtitle}
        </p>
      )}
      <span className="sr-only">{t("common.viewDetails")}</span>
    </motion.div>
  );
}
