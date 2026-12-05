"use client";

import React, { useEffect, useState } from "react";
import { Lock, ShieldCheck, Sparkles, X } from "lucide-react";
import { useApp } from "./AppProvider";

export function AuthModal() {
  const {
    showAuthModal,
    authModalTab,
    closeAuthModal,
    refreshUser,
    signInDemo,
    lang,
    t,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<"login" | "register">(authModalTab);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTab(authModalTab);
    setError(null);
  }, [authModalTab, showAuthModal]);

  if (!showAuthModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const endpoint =
        tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { email, password }
          : {
              fullName,
              email,
              phone: phone || undefined,
              password,
              preferredLang: lang,
              consentAccepted,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please check your input.");
        setBusy(false);
        return;
      }

      await refreshUser();
      closeAuthModal();
      showToast(
        tab === "login"
          ? "Welcome back to MedCheck AI!"
          : "Account created safely! Welcome to MedCheck AI.",
        "success"
      );
      setPassword("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async () => {
    setBusy(true);
    setError(null);
    await signInDemo();
    setBusy(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:rounded-3xl sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="auth-modal-title"
              className="text-2xl font-extrabold text-[var(--text-primary)]"
            >
              {tab === "login" ? t("signIn") : t("createAccount")}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Save family profiles, reminders, and expiry alerts privately with
              encrypted protection.
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1-Tap Seeded Demo Family CTA */}
        <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 dark:border-teal-800 dark:bg-teal-950/50">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
            <Sparkles className="h-4 w-4" />
            <span>Instant Demo Family Workspace</span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Try pre-seeded <strong>Asha Sharma Family</strong> (4 members, 6
            reminders, expiry alerts & AI chat history).
          </p>
          <p className="mt-1 font-mono text-xs text-teal-900/80 dark:text-teal-200/80">
            asha.sharma@medcheck.in / MedCheck@2025
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleDemo}
            className="tap-target mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-400 dark:text-slate-950"
          >
            <ShieldCheck className="h-5 w-5" />
            <span>{busy ? t("loading") : t("tryDemo")}</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-5 grid grid-cols-2 rounded-xl bg-[var(--bg-surface-soft)] p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={`h-11 rounded-lg text-sm font-bold transition ${
              tab === "login"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)]"
            }`}
          >
            {t("signIn")}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={`h-11 rounded-lg text-sm font-bold transition ${
              tab === "register"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)]"
            }`}
          >
            {t("createAccount")}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {tab === "register" && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-[var(--text-primary)]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-base text-[var(--text-primary)] focus:border-teal-600 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-semibold text-[var(--text-primary)]">
              Email Address *
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-base text-[var(--text-primary)] focus:border-teal-600 focus:outline-none"
            />
          </div>

          {tab === "register" && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-[var(--text-primary)]">
                Mobile Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-base text-[var(--text-primary)] focus:border-teal-600 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-semibold text-[var(--text-primary)]">
              Password *{" "}
              {tab === "register" && (
                <span className="font-normal text-xs text-[var(--text-secondary)]">
                  (min 8 characters)
                </span>
              )}
            </label>
            <input
              type="password"
              required
              minLength={tab === "register" ? 8 : 1}
              autoComplete={
                tab === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-base text-[var(--text-primary)] focus:border-teal-600 focus:outline-none"
            />
          </div>

          {tab === "register" && (
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-sm">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                required
                className="mt-1 h-5 w-5 shrink-0 accent-teal-700"
              />
              <span className="text-xs leading-relaxed text-[var(--text-secondary)]">
                I give my informed consent to save my account and family
                medicine details securely (sensitive allergies &amp; conditions
                are encrypted). I understand{" "}
                <strong className="text-[var(--text-primary)]">
                  MedCheck AI is for education only — NOT a doctor or diagnostic
                  tool
                </strong>
                .
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={busy}
            className="tap-target flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-base font-bold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950"
          >
            <Lock className="h-4 w-4" />
            <span>
              {busy
                ? t("loading")
                : tab === "login"
                ? t("signIn")
                : t("createAccount")}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
