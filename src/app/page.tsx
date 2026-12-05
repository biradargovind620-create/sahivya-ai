"use client";

import React from "react";
import Link from "next/link";
import {
  AlarmClock,
  ArrowRight,
  Camera,
  Globe,
  MessageSquareHeart,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AudioReadButton } from "@/components/AudioReadButton";
import type { LanguageCode } from "@/lib/languages";

const QUICK_LANGS: Array<{ code: LanguageCode; label: string }> = [
  { code: "hi", label: "हिन्दी" },
  { code: "en", label: "English" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "mr", label: "मराठी" },
  { code: "te", label: "తెలుగు" },
  { code: "ta", label: "தமிழ்" },
  { code: "bn", label: "বাংলা" },
  { code: "ur", label: "اردو" },
];

export default function HomePage() {
  const {
    user,
    lang,
    langMeta,
    t,
    setLanguage,
    setShowLanguageModal,
    isFirstLaunchPicker,
  } = useApp();

  const fourOptions = [
    {
      num: "1",
      href: "/scan",
      title: t("scanMedicine"),
      subtitle: t("scanMedicineSub"),
      icon: Camera,
      cardBg:
        "bg-white hover:border-teal-600 dark:bg-[#122225] dark:hover:border-teal-400",
      iconWrap:
        "bg-[#E3F4F2] text-[#0D6E6E] dark:bg-teal-950/90 dark:text-teal-300",
      badgeBg:
        "bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950",
      arrowColor: "text-teal-700 dark:text-teal-300",
      glow: "hover:shadow-[0_14px_32px_-12px_rgba(13,110,110,0.22)]",
    },
    {
      num: "2",
      href: "/search",
      title: t("searchMedicine"),
      subtitle: t("searchMedicineSub"),
      icon: Search,
      cardBg:
        "bg-white hover:border-blue-600 dark:bg-[#121F2B] dark:hover:border-blue-400",
      iconWrap:
        "bg-[#E8F1FC] text-[#1D5FA7] dark:bg-blue-950/90 dark:text-blue-300",
      badgeBg:
        "bg-[#1D5FA7] text-white dark:bg-blue-400 dark:text-slate-950",
      arrowColor: "text-[#1D5FA7] dark:text-blue-300",
      glow: "hover:shadow-[0_14px_32px_-12px_rgba(29,95,167,0.22)]",
    },
    {
      num: "3",
      href: "/ask",
      title: t("askAi"),
      subtitle: t("askAiSub"),
      icon: MessageSquareHeart,
      cardBg:
        "bg-white hover:border-indigo-600 dark:bg-[#181B2C] dark:hover:border-indigo-400",
      iconWrap:
        "bg-[#EFEDFA] text-[#5B4B9A] dark:bg-indigo-950/90 dark:text-indigo-300",
      badgeBg:
        "bg-[#5B4B9A] text-white dark:bg-indigo-400 dark:text-slate-950",
      arrowColor: "text-[#5B4B9A] dark:text-indigo-300",
      glow: "hover:shadow-[0_14px_32px_-12px_rgba(91,75,154,0.22)]",
    },
    {
      num: "4",
      href: "/reminders",
      title: t("medicineReminder"),
      subtitle: t("medicineReminderSub"),
      icon: AlarmClock,
      cardBg:
        "bg-white hover:border-amber-600 dark:bg-[#231D14] dark:hover:border-amber-400",
      iconWrap:
        "bg-[#FEF2E2] text-[#B45309] dark:bg-amber-950/90 dark:text-amber-300",
      badgeBg:
        "bg-[#B45309] text-white dark:bg-amber-400 dark:text-slate-950",
      arrowColor: "text-[#B45309] dark:text-amber-300",
      glow: "hover:shadow-[0_14px_32px_-12px_rgba(180,83,9,0.22)]",
    },
  ];

  const audioIntro = `${langMeta.sampleGreeting}. ${t("appName")}. ${t("welcomeHome")} 1, ${t("scanMedicine")}: ${t("scanMedicineSub")}. 2, ${t("searchMedicine")}: ${t("searchMedicineSub")}. 3, ${t("askAi")}: ${t("askAiSub")}. 4, ${t("medicineReminder")}: ${t("medicineReminderSub")}.`;

  return (
    <div className="mx-auto flex max-w-4xl flex-col justify-center py-2 sm:py-6">
      {/* First-Launch Compact 22-Language Selector Bar (non-blocking & hides after first tap) */}
      {isFirstLaunchPicker && (
        <section
          aria-label="First launch language selection"
          className="mb-6 rounded-3xl border-2 border-teal-200 bg-teal-50/90 p-4 shadow-xs dark:border-teal-800 dark:bg-teal-950/50"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-teal-950 dark:text-teal-100">
              <Globe className="h-4.5 w-4.5 text-teal-700 dark:text-teal-300" />
              <span>{t("chooseLanguage")} (22 Indian Languages)</span>
            </div>
            <button
              type="button"
              onClick={() => setShowLanguageModal(true)}
              className="text-xs font-bold text-teal-800 underline underline-offset-2 hover:text-teal-950 dark:text-teal-300"
            >
              All 22 →
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_LANGS.map((q) => (
              <button
                key={q.code}
                type="button"
                onClick={() => setLanguage(q.code, true)}
                className={`tap-target h-10 rounded-full border px-3.5 text-sm font-bold transition ${
                  lang === q.code
                    ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                    : "border-teal-200 bg-white text-teal-950 hover:bg-teal-100 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-100"
                }`}
              >
                {q.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowLanguageModal(true)}
              className="tap-target h-10 rounded-full border border-dashed border-teal-500 bg-white/70 px-3.5 text-sm font-bold text-teal-900 hover:bg-teal-100 dark:bg-slate-900/60 dark:text-teal-200"
            >
              +14 more
            </button>
          </div>
        </section>
      )}

      {/* Calm, centered Greeting & Audio button */}
      <div className="mb-7 flex flex-col items-start justify-between gap-4 sm:mb-9 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-teal-700 dark:text-teal-300">
            {langMeta.sampleGreeting}
            {user ? `, ${user.fullName.split(" ")[0]}` : ""} 👋
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {t("welcomeHome")}
          </h1>
          <p className="mt-1.5 text-base text-[var(--text-secondary)]">
            {t("tagline")}
          </p>
        </div>
        <AudioReadButton
          text={audioIntro}
          id="home-options-readout"
          label={t("listenAloud")}
          size="md"
        />
      </div>

      {/* STRICTLY FOUR LARGE HOME OPTIONS (Requirement §4) */}
      <section
        aria-label="Four main actions"
        data-testid="home-four-options"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6"
      >
        {fourOptions.map((opt) => {
          const Icon = opt.icon;
          return (
            <Link
              key={opt.href}
              href={opt.href}
              data-testid={`home-tile-${opt.num}`}
              className={`tap-target group relative flex min-h-[188px] flex-col justify-between rounded-[28px] border-2 border-[var(--border-subtle)] p-6 shadow-xs transition-all duration-200 sm:min-h-[228px] sm:p-7 ${opt.cardBg} ${opt.glow}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className={`flex h-18 w-18 items-center justify-center rounded-3xl transition-transform duration-200 group-hover:scale-105 ${opt.iconWrap}`}
                >
                  <Icon className="h-9 w-9 stroke-[2.2]" />
                </div>
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold ${opt.badgeBg}`}
                >
                  {opt.num}
                </span>
              </div>

              <div className="mt-6 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-[1.65rem]">
                    {opt.title}
                  </h2>
                  <p className="mt-1.5 text-sm font-medium leading-snug text-[var(--text-secondary)] sm:text-base">
                    {opt.subtitle}
                  </p>
                </div>
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-soft)] transition-transform duration-200 group-hover:translate-x-1 ${opt.arrowColor}`}
                >
                  <ArrowRight className="h-5 w-5 stroke-[2.5]" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Subtle Trust & Offline Honesty Strip */}
      <footer className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <span>{t("offlineNotice")}</span>
        </div>
        <Link
          href="/safety"
          className="shrink-0 font-bold text-teal-800 underline underline-offset-2 hover:text-teal-950 dark:text-teal-300"
        >
          {t("safetySources")} →
        </Link>
      </footer>
    </div>
  );
}
