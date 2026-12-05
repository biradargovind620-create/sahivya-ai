"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Contrast,
  Globe,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Type,
  User,
  Volume2,
} from "lucide-react";
import { useApp, type TextScale } from "@/components/AppProvider";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { AudioReadButton } from "@/components/AudioReadButton";

export default function SettingsPage() {
  const {
    user,
    lang,
    langMeta,
    t,
    theme,
    setTheme,
    textScale,
    setTextScale,
    highContrast,
    setHighContrast,
    setLanguage,
    setShowLanguageModal,
    openAuthModal,
    signOut,
    refreshUser,
    showToast,
  } = useApp();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [savingAccount, setSavingAccount] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName ?? "");
    setPhone(user?.phone ?? "");
  }, [user]);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingAccount(true);
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim() || null,
        }),
      });
      if (res.ok) {
        await refreshUser();
        showToast("Account details saved!", "success");
      } else {
        showToast("Could not update profile.", "error");
      }
    } finally {
      setSavingAccount(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {t("settings")}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Change your language anytime, make text larger for comfortable reading,
          and switch between Light, Dark, or Senior High-Contrast mode.
        </p>
      </div>

      {/* 1. 22 Indian Languages Section */}
      <section className="card-elevated rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold">{t("chooseLanguage")}</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Active:{" "}
                <strong className="text-[var(--text-primary)]">
                  {langMeta.nativeName} ({langMeta.englishName})
                </strong>{" "}
                · {langMeta.script}
                {langMeta.dir === "rtl" ? " · Right-to-Left (RTL)" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowLanguageModal(true)}
            className="tap-target h-11 rounded-xl bg-teal-700 px-4 text-sm font-bold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
          >
            Open Searchable Picker
          </button>
        </div>

        {/* All 22 Languages inline grid */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code, true)}
                className={`tap-target flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-2 border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/60"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-teal-400"
                }`}
              >
                <div className="flex w-full items-center justify-between text-[10px] font-bold text-[var(--text-secondary)]">
                  <span>{item.order}</span>
                  {active && (
                    <Check className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" />
                  )}
                </div>
                <span
                  dir={item.dir}
                  className="mt-1 w-full truncate text-base font-extrabold text-[var(--text-primary)]"
                >
                  {item.nativeName}
                </span>
                <span className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                  {item.englishName}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Display & Senior Accessibility */}
      <section className="card-elevated space-y-5 rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">{t("appearanceTitle")}</h2>

        {/* Theme */}
        <div>
          <label className="mb-2 block text-sm font-bold text-[var(--text-secondary)]">
            Theme Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`tap-target flex h-14 items-center justify-center gap-2 rounded-2xl border-2 text-sm font-extrabold ${
                theme === "light"
                  ? "border-teal-700 bg-teal-50 text-teal-950"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              }`}
            >
              <Sun className="h-5 w-5 text-amber-600" />
              <span>{t("lightMode")}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`tap-target flex h-14 items-center justify-center gap-2 rounded-2xl border-2 text-sm font-extrabold ${
                theme === "dark"
                  ? "border-teal-400 bg-teal-950/70 text-teal-100"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              }`}
            >
              <Moon className="h-5 w-5 text-indigo-400" />
              <span>{t("darkMode")}</span>
            </button>
          </div>
        </div>

        {/* Text Size */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--text-secondary)]">
            <Type className="h-4 w-4" />
            <span>{t("textSize")}</span>
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: "normal", label: t("normalSize"), sample: "Aa" },
                { id: "large", label: t("largeSize"), sample: "Aa" },
                { id: "xlarge", label: t("xlargeSize"), sample: "Aa" },
              ] as Array<{ id: TextScale; label: string; sample: string }>
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setTextScale(s.id)}
                className={`tap-target flex flex-col items-center justify-center rounded-2xl border-2 py-3 text-center font-bold ${
                  textScale === s.id
                    ? "border-teal-700 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/70 dark:text-teal-100"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                }`}
              >
                <span
                  className={
                    s.id === "normal"
                      ? "text-base"
                      : s.id === "large"
                      ? "text-xl"
                      : "text-2xl"
                  }
                >
                  {s.sample}
                </span>
                <span className="mt-0.5 text-xs">{s.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 rounded-xl bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-secondary)]">
            Live preview: <strong>Paracetamol 650 mg</strong> — Check the expiry
            date printed on the strip before taking any medicine.
          </p>
        </div>

        {/* High Contrast Toggle */}
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex items-center gap-3">
            <Contrast className="h-5 w-5 text-teal-700 dark:text-teal-300" />
            <div>
              <div className="text-sm font-extrabold">{t("highContrast")}</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Sharper borders and darker text for senior eyes &amp; bright
                outdoors.
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
            className="h-6 w-6 accent-teal-700"
          />
        </label>

        {/* Voice Test */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex items-center gap-3">
            <Volume2 className="h-5 w-5 text-teal-700 dark:text-teal-300" />
            <div>
              <div className="text-sm font-extrabold">
                Test Audio Readout ({langMeta.nativeName})
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Uses your phone or browser&apos;s free built-in voice engine.
                Text alternative is always displayed.
              </div>
            </div>
          </div>
          <AudioReadButton
            text={`${langMeta.sampleGreeting}. ${t("appName")}. ${t("tagline")}. ${t("safetyNoticeShort")}`}
            id="settings-voice-test"
            label="Test Voice"
            size="md"
          />
        </div>
      </section>

      {/* 3. Account Section */}
      <section className="card-elevated rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 text-lg font-extrabold">
          <User className="h-5 w-5 text-teal-700 dark:text-teal-300" />
          <span>Account &amp; Sync</span>
        </div>

        {!user ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              You are browsing in guest mode. Your preferences are saved on this
              device. Sign in to sync reminders, expiry cabinet, and encrypted
              family profiles.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-700 px-5 text-sm font-bold text-white"
            >
              <LogIn className="h-4 w-4" />
              <span>
                {t("signIn")} / {t("tryDemo")}
              </span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveAccount} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium"
                />
              </div>
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Email: <strong>{user.email}</strong> · Privacy &amp; medical safety
              consent recorded ✓
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={savingAccount}
                className="h-12 rounded-xl bg-teal-700 px-6 text-sm font-extrabold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {savingAccount ? t("loading") : t("saveChanges")}
              </button>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 text-sm font-bold text-red-800 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
              >
                <LogOut className="h-4 w-4" />
                <span>{t("signOut")}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
