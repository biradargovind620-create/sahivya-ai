"use client";

import React, { useState } from "react";
import { Lock, ShieldCheck, UserPlus, LogIn } from "lucide-react";
import { useApp } from "./AppProvider";

interface AuthGateCardProps {
  title: string;
  description: string;
}

export function AuthGateCard({ title, description }: AuthGateCardProps) {
  const { openAuthModal, signInDemo, t } = useApp();
  const [busy, setBusy] = useState(false);

  const handleDemo = async () => {
    setBusy(true);
    await signInDemo();
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-2xl py-6">
      <div className="card-elevated overflow-hidden rounded-3xl p-6 text-center sm:p-10">
        <div className="mx-auto mb-5 flex h-52 w-full max-w-md items-center justify-center overflow-hidden rounded-2xl bg-white p-1 dark:bg-white/95">
          <img
            src="/images/family-care-illustration.png"
            alt="Indian multigenerational family healthcare care"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
          <Lock className="h-3.5 w-3.5" />
          <span>Private &amp; AES-256 Encrypted</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-base text-[var(--text-secondary)]">
          {description}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={busy}
            onClick={handleDemo}
            className="tap-target inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-teal-700 px-6 text-base font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-400 dark:text-slate-950"
          >
            <ShieldCheck className="h-5 w-5" />
            <span>{busy ? t("loading") : t("tryDemo")}</span>
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="tap-target inline-flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
          >
            <LogIn className="h-5 w-5" />
            <span>{t("signIn")}</span>
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("register")}
            className="tap-target inline-flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-teal-200 bg-teal-50/60 px-5 text-base font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200"
          >
            <UserPlus className="h-5 w-5" />
            <span>{t("createAccount")}</span>
          </button>
        </div>

        <p className="mt-5 text-xs text-[var(--text-secondary)]">
          Demo account includes pre-seeded profiles for Asha Sharma, Ramesh
          Sharma (71), Kavita Sharma (66), and Aarav Sharma (9) with active
          reminders and expiry alerts.
        </p>
      </div>
    </div>
  );
}
