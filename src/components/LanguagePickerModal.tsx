"use client";

import React, { useMemo, useState } from "react";
import { Check, Globe, Search, Volume2, X } from "lucide-react";
import { SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/languages";
import { useApp } from "./AppProvider";
import { useSpeechSynthesis } from "@/lib/use-speech";

export function LanguagePickerModal() {
  const {
    showLanguageModal,
    setShowLanguageModal,
    lang,
    setLanguage,
    t,
  } = useApp();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<LanguageCode>(lang);
  const { speak, voiceSupported } = useSpeechSynthesis();

  React.useEffect(() => {
    setSelected(lang);
  }, [lang, showLanguageModal]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (l) =>
        l.englishName.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.regionHint.toLowerCase().includes(q) ||
        l.script.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  if (!showLanguageModal) return null;

  const handleConfirm = async (code: LanguageCode) => {
    setSelected(code);
    await setLanguage(code, true);
    setShowLanguageModal(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="lang-modal-title"
                className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]"
              >
                {t("chooseLanguage")}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {t("chooseLanguageSub")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowLanguageModal(false)}
            aria-label="Close language picker"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search input */}
        <div className="border-b border-[var(--border-subtle)] px-5 py-3 sm:px-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language — हिन्दी, ಕನ್ನಡ, Tamil, Manipuri, Santali, Urdu..."
              className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-11 pr-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span>All 22 Indian Scheduled Languages supported with native scripts</span>
            <span className="font-medium text-teal-700 dark:text-teal-300">
              {filtered.length} / 22 shown
            </span>
          </div>
        </div>

        {/* 22-Language Grid */}
        <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto px-5 py-4 sm:grid-cols-2 sm:px-6 md:grid-cols-3">
          {filtered.map((item) => {
            const isSelected = selected === item.code;
            return (
              <div
                key={item.code}
                className={`tap-target group relative flex flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-teal-700 bg-teal-50/90 shadow-xs dark:border-teal-400 dark:bg-teal-950/60"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-teal-400 hover:bg-[var(--bg-surface-soft)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleConfirm(item.code)}
                  className="flex w-full flex-col items-start text-left"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[var(--bg-surface-soft)] px-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
                      {item.order}
                    </span>
                    <div className="flex items-center gap-1">
                      {item.dir === "rtl" && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                          RTL
                        </span>
                      )}
                      {isSelected && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    dir={item.dir}
                    className="mt-2 block w-full text-xl font-bold leading-snug text-[var(--text-primary)]"
                  >
                    {item.nativeName}
                  </span>
                  <span className="mt-0.5 text-sm font-semibold text-teal-800 dark:text-teal-300">
                    {item.englishName}
                  </span>
                  <span className="mt-1 text-xs text-[var(--text-secondary)]">
                    {item.sampleGreeting} · {item.regionHint}
                  </span>
                </button>
                {voiceSupported && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(
                        `${item.sampleGreeting}. ${item.nativeName}`,
                        item.code,
                        `lang-preview-${item.code}`
                      );
                    }}
                    title={`Hear ${item.englishName} greeting`}
                    aria-label={`Hear ${item.englishName} greeting`}
                    className="mt-2 inline-flex items-center gap-1 self-end rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-teal-100 hover:text-teal-900 dark:hover:bg-teal-900/60 dark:hover:text-teal-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{item.script}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--text-secondary)]">
            Tap any language card to switch immediately.
          </p>
          <button
            type="button"
            onClick={() => setShowLanguageModal(false)}
            className="h-11 rounded-xl bg-teal-700 px-5 text-sm font-bold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
          >
            {t("continueBtn")}
          </button>
        </div>
      </div>
    </div>
  );
}
