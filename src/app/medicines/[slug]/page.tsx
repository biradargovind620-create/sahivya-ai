"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  AlarmClock,
  AlertOctagon,
  AlertTriangle,
  Baby,
  BadgeCheck,
  BookmarkPlus,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitCompareArrows,
  HelpCircle,
  Info,
  Package,
  PhoneCall,
  Pill,
  ShieldAlert,
  Stethoscope,
  Thermometer,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AudioReadButton } from "@/components/AudioReadButton";
import type { LocalizedMedicine } from "@/lib/medicine-localize";

interface ProfileOption {
  id: string;
  name: string;
  relationship: string;
}

export default function MedicineDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug;
  const { lang, user, t, openAuthModal, showToast, refreshUser } = useApp();

  const [med, setMed] = useState<LocalizedMedicine | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Save to Family Cabinet modal
  const [saveOpen, setSaveOpen] = useState(false);
  const [profiles, setProfiles] = useState<ProfileOption[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [brandUsed, setBrandUsed] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    fetch(`/api/medicines/${encodeURIComponent(slug)}?lang=${encodeURIComponent(lang)}`)
      .then(async (res) => {
        if (res.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = (await res.json()) as { medicine: LocalizedMedicine };
        if (!cancelled) {
          setMed(data.medicine);
          setBrandUsed(data.medicine.brandNames[0] ?? "");
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, lang]);

  const handleOpenSave = async () => {
    if (!user) {
      openAuthModal("login");
      showToast("Sign in or try Demo Family to save medicines.", "info");
      return;
    }
    setSaveOpen(true);
    try {
      const res = await fetch("/api/family");
      if (res.ok) {
        const data = (await res.json()) as { profiles: ProfileOption[] };
        setProfiles(data.profiles);
        if (data.profiles[0] && !selectedProfileId) {
          setSelectedProfileId(data.profiles[0].id);
        }
      }
    } catch {
      // ignore
    }
  };

  const handleSaveCabinet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!med || !selectedProfileId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/expiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: selectedProfileId,
          medicineId: med.id,
          customName: med.englishGenericName,
          brandName: brandUsed || med.brandNames[0] || null,
          strength: med.strength,
          expiryDate: expiryDate || null,
          notes: notes || null,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        showToast(d.error || "Could not save medicine.", "error");
      } else {
        showToast("Saved to Family Medicine Cabinet!", "success");
        setSaveOpen(false);
        setExpiryDate("");
        setNotes("");
        await refreshUser();
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="card-elevated h-44 animate-pulse rounded-3xl p-6" />
        <div className="card-elevated h-36 animate-pulse rounded-3xl p-6" />
        <div className="card-elevated h-36 animate-pulse rounded-3xl p-6" />
      </div>
    );
  }

  if (notFound || !med) {
    return (
      <div className="card-elevated mx-auto max-w-xl rounded-3xl p-8 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-amber-600" />
        <h1 className="mt-3 text-2xl font-extrabold">{t("noResultsTitle")}</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          This medicine was not found in our verified catalog. MedCheck AI never
          generates unverified medicine cards.
        </p>
        <Link
          href="/search"
          className="mt-5 inline-flex h-12 items-center rounded-2xl bg-teal-700 px-6 text-sm font-bold text-white"
        >
          Back to Search
        </Link>
      </div>
    );
  }

  const isOtc = med.prescriptionStatus === "OTC";
  const isH1 = med.prescriptionStatus === "RX_SCHEDULE_H1";

  const fullSummaryAudio = [
    `${med.genericName}, ${med.strength}, ${med.dosageForm}.`,
    `${t("sec1WhatIsIt")} ${med.whatIsIt}`,
    `${t("sec2UsedFor")} ${med.usedFor.join(". ")}.`,
    `${t("sec3HowItWorks")} ${med.howItWorks}`,
    `${t("sec4Precautions")} ${med.precautions.join(". ")}.`,
    `${t("sec7Storage")} ${med.storageInstructions}`,
    `${t("sec10SeeDoctor")} ${med.whenToSeeDoctor.join(". ")}.`,
    t("safetyNoticeShort"),
  ].join(" ");

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Hero Summary Card */}
      <section className="card-elevated rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            <BadgeCheck className="h-4 w-4" />
            <span>{t("verifiedInfoBadge")}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
              isOtc
                ? "bg-teal-50 text-teal-900 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800"
                : isH1
                ? "bg-red-100 text-red-900 border border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-800"
                : "bg-amber-100 text-amber-950 border border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800"
            }`}
          >
            {isOtc ? t("otcBadge") : isH1 ? t("rxH1") : t("rxOnly")}
          </span>
          {med.janAushadhiAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-900 dark:bg-blue-950/70 dark:text-blue-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("janAushadhi")}</span>
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-teal-700 text-white shadow-sm dark:bg-teal-400 dark:text-slate-950">
              <Pill className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                {med.genericName}
              </h1>
              <p className="mt-1 text-base font-bold text-teal-700 dark:text-teal-300">
                {med.strength} · {med.dosageForm}
              </p>
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                {med.drugClass}
              </p>
            </div>
          </div>

          <AudioReadButton
            text={fullSummaryAudio}
            id={`med-full-${med.slug}`}
            label={`${t("listenAloud")} (All)`}
            size="lg"
          />
        </div>

        {/* Common Indian Brands & Manufacturer */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-[var(--bg-canvas)] p-4 sm:grid-cols-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Common Indian Brand Names
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {med.brandNames.map((b) => (
                <span
                  key={b}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Example Manufacturers
            </div>
            <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
              {med.manufacturerExample}
            </p>
          </div>
        </div>

        {/* Source & Last Verified Date */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span>
            <strong>{t("sourceLabel")}:</strong>{" "}
            <a
              href={med.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-teal-800 underline dark:text-teal-300"
            >
              {med.sourceName}
              <ExternalLink className="h-3 w-3" />
            </a>
          </span>
          <span className="font-semibold">
            {t("lastVerifiedLabel")}: {med.lastVerifiedDate}
          </span>
        </div>

        {med.translationNote && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
            <span>{med.translationNote}</span>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleOpenSave}
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-700 px-4 text-sm font-bold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
          >
            <BookmarkPlus className="h-4.5 w-4.5" />
            <span>{t("saveToFamily")}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              router.push(
                `/reminders?add=${encodeURIComponent(
                  `${med.brandNames[0] || med.englishGenericName} (${med.strength})`
                )}&medicineId=${encodeURIComponent(med.id)}`
              )
            }
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
          >
            <AlarmClock className="h-4.5 w-4.5 text-amber-700 dark:text-amber-300" />
            <span>{t("setReminderForMed")}</span>
          </button>
          <Link
            href={`/interactions?med=${encodeURIComponent(med.englishGenericName)}`}
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
          >
            <GitCompareArrows className="h-4.5 w-4.5 text-blue-700 dark:text-blue-300" />
            <span>{t("interactionChecker")}</span>
          </Link>
        </div>
      </section>

      {/* No-Dosing Medical Safety Reminder */}
      <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-950 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-100">
        <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300" />
        <p>
          <strong>Educational Guide Only:</strong> MedCheck AI intentionally does{" "}
          <strong>not</strong> prescribe personal doses or tell you to start,
          stop, or change medicine. Always follow your doctor&apos;s written
          prescription or pharmacist&apos;s exact advice.
        </p>
      </div>

      {/* ALL 10 REQUIRED NUMBERED SECTIONS (§3.B) */}
      <div className="grid grid-cols-1 gap-4">
        {/* 1. What is this medicine? */}
        <SectionCard
          title={t("sec1WhatIsIt")}
          icon={<HelpCircle className="h-5 w-5 text-teal-700 dark:text-teal-300" />}
          audioText={`${t("sec1WhatIsIt")} ${med.whatIsIt}`}
          audioId="sec-1"
        >
          <p className="text-base leading-relaxed text-[var(--text-primary)]">
            {med.whatIsIt}
          </p>
        </SectionCard>

        {/* 2. What is it generally used for? */}
        <SectionCard
          title={t("sec2UsedFor")}
          icon={<CheckCircle2 className="h-5 w-5 text-blue-700 dark:text-blue-300" />}
          audioText={`${t("sec2UsedFor")} ${med.usedFor.join(". ")}`}
          audioId="sec-2"
        >
          <ul className="space-y-2">
            {med.usedFor.map((u, i) => (
              <li key={i} className="flex items-start gap-2.5 text-base">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
                <span>{u}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        {/* 3. How does it work? */}
        <SectionCard
          title={t("sec3HowItWorks")}
          icon={<Activity className="h-5 w-5 text-indigo-700 dark:text-indigo-300" />}
          audioText={`${t("sec3HowItWorks")} ${med.howItWorks}`}
          audioId="sec-3"
        >
          <p className="text-base leading-relaxed">{med.howItWorks}</p>
        </SectionCard>

        {/* 4. Important precautions */}
        <SectionCard
          title={t("sec4Precautions")}
          icon={<AlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-300" />}
          audioText={`${t("sec4Precautions")} ${med.precautions.join(". ")}`}
          audioId="sec-4"
          tone="amber"
        >
          <ul className="space-y-2.5">
            {med.precautions.map((p, i) => (
              <li key={i} className="flex items-start gap-2.5 text-base">
                <span className="mt-1 text-amber-700 dark:text-amber-300 font-bold">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        {/* Special Children / Pregnancy / Allergy Box */}
        <div className="rounded-3xl border-2 border-purple-200 bg-purple-50/70 p-5 dark:border-purple-900 dark:bg-purple-950/30">
          <div className="flex items-center gap-2.5 text-lg font-extrabold text-purple-950 dark:text-purple-100">
            <Baby className="h-5 w-5 text-purple-700 dark:text-purple-300" />
            <span>{t("childPregnancyTitle")}</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[var(--bg-surface)] p-3.5 text-sm">
              <div className="font-bold text-purple-900 dark:text-purple-200">
                Children
              </div>
              <p className="mt-1 text-[var(--text-primary)]">{med.childWarning}</p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-surface)] p-3.5 text-sm">
              <div className="font-bold text-purple-900 dark:text-purple-200">
                Pregnancy &amp; Breastfeeding
              </div>
              <p className="mt-1 text-[var(--text-primary)]">
                {med.pregnancyWarning}
              </p>
            </div>
          </div>
        </div>

        {/* 5. Common and serious side effects */}
        <SectionCard
          title={t("sec5SideEffects")}
          icon={<AlertOctagon className="h-5 w-5 text-red-700 dark:text-red-300" />}
          audioText={`${t("sec5SideEffects")}. ${t("commonSideEffects")}: ${med.sideEffectsCommon.join(". ")}. ${t("seriousSideEffects")}: ${med.sideEffectsSerious.join(". ")}`}
          audioId="sec-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
                {t("commonSideEffects")}
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm sm:text-base">
                {med.sideEffectsCommon.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border-2 border-red-200 bg-red-50/80 p-4 dark:border-red-900 dark:bg-red-950/40">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-red-800 dark:text-red-300">
                {t("seriousSideEffects")}
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm text-red-950 sm:text-base dark:text-red-100">
                {med.sideEffectsSerious.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 font-bold text-red-700 dark:text-red-300">!</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SectionCard>

        {/* 6. Known interactions and warnings */}
        <SectionCard
          title={t("sec6Interactions")}
          icon={<GitCompareArrows className="h-5 w-5 text-orange-700 dark:text-orange-300" />}
          audioText={`${t("sec6Interactions")} ${med.interactionsSummary.join(". ")}`}
          audioId="sec-6"
        >
          <ul className="space-y-2">
            {med.interactionsSummary.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-base">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600 dark:bg-orange-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link
            href={`/interactions?med=${encodeURIComponent(med.englishGenericName)}`}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-800 underline underline-offset-2 dark:text-teal-300"
          >
            Check with your other medicines in Interaction Checker →
          </Link>
        </SectionCard>

        {/* 7. Storage instructions & 8. Expiry */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SectionCard
            title={t("sec7Storage")}
            icon={<Thermometer className="h-5 w-5 text-teal-700 dark:text-teal-300" />}
            audioText={`${t("sec7Storage")} ${med.storageInstructions}`}
            audioId="sec-7"
          >
            <p className="text-base leading-relaxed">{med.storageInstructions}</p>
          </SectionCard>

          <SectionCard
            title={t("sec8Expiry")}
            icon={<CalendarClock className="h-5 w-5 text-blue-700 dark:text-blue-300" />}
            audioText={`${t("sec8Expiry")} ${med.expiryGuidance}`}
            audioId="sec-8"
          >
            <p className="text-base leading-relaxed">{med.expiryGuidance}</p>
          </SectionCard>
        </div>

        {/* 9. Prescription status */}
        <SectionCard
          title={t("sec9Prescription")}
          icon={<FileCheck2 className="h-5 w-5 text-slate-700 dark:text-slate-300" />}
          audioText={`${t("sec9Prescription")} ${isOtc ? t("otcBadge") : isH1 ? t("rxH1") : t("rxOnly")}`}
          audioId="sec-9"
        >
          <div className="flex items-start gap-3">
            <Package className="mt-1 h-5 w-5 shrink-0 text-[var(--text-secondary)]" />
            <p className="text-base">
              {isOtc ? (
                <>
                  <strong>Over-the-Counter (OTC)</strong> — commonly available
                  without a prescription for short-term general use. Even OTC
                  medicines must be used safely and never doubled up.
                </>
              ) : isH1 ? (
                <>
                  <strong className="text-red-700 dark:text-red-300">
                    Schedule H1 Strict Prescription Medicine (Red Box Warning)
                  </strong>{" "}
                  — in India, pharmacies require a valid doctor&apos;s
                  prescription and must log sale details. Never self-medicate or
                  share leftover antibiotics.
                </>
              ) : (
                <>
                  <strong className="text-amber-800 dark:text-amber-300">
                    Schedule H Prescription Medicine (Rx / Red Line)
                  </strong>{" "}
                  — must ONLY be sold and taken with a qualified doctor&apos;s
                  prescription.
                </>
              )}
            </p>
          </div>
        </SectionCard>

        {/* 10. When to contact a doctor */}
        <SectionCard
          title={t("sec10SeeDoctor")}
          icon={<Stethoscope className="h-5 w-5 text-red-700 dark:text-red-300" />}
          audioText={`${t("sec10SeeDoctor")} ${med.whenToSeeDoctor.join(". ")}`}
          audioId="sec-10"
          tone="red"
        >
          <ul className="space-y-2.5">
            {med.whenToSeeDoctor.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-base">
                <span className="mt-1 font-extrabold text-red-700 dark:text-red-300">
                  →
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-red-700 px-4 py-3 text-sm font-bold text-white">
            <PhoneCall className="h-4.5 w-4.5 shrink-0" />
            <span>
              Emergency / overdose / throat swelling? Call{" "}
              <a href="tel:108" className="underline">
                108
              </a>{" "}
              or{" "}
              <a href="tel:112" className="underline">
                112
              </a>{" "}
              immediately.
            </span>
          </div>
        </SectionCard>
      </div>

      {/* Save to Family Cabinet Modal */}
      {saveOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">{t("saveToFamily")}</h2>
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCabinet} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Family Member *
                </label>
                <select
                  required
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.relationship})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Brand on your pack
                </label>
                <input
                  type="text"
                  value={brandUsed}
                  onChange={(e) => setBrandUsed(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Expiry Date (printed as EXP on strip)
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Kept in bedroom cupboard"
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  className="h-12 flex-1 rounded-xl border border-[var(--border-subtle)] text-sm font-bold"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving || !selectedProfileId}
                  className="h-12 flex-1 rounded-xl bg-teal-700 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? t("loading") : t("saveChanges")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionCard({
  title,
  icon,
  audioText,
  audioId,
  tone = "default",
  children,
}: {
  title: string;
  icon: React.ReactNode;
  audioText: string;
  audioId: string;
  tone?: "default" | "amber" | "red";
  children: React.ReactNode;
}) {
  const toneStyles =
    tone === "amber"
      ? "border-amber-200 bg-amber-50/40 dark:border-amber-900/80 dark:bg-amber-950/20"
      : tone === "red"
      ? "border-red-200 bg-red-50/40 dark:border-red-900/80 dark:bg-red-950/20"
      : "border-[var(--border-subtle)] bg-[var(--bg-surface)]";

  return (
    <section
      className={`rounded-3xl border p-5 shadow-xs sm:p-6 ${toneStyles}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface-soft)]">
            {icon}
          </span>
          <span>{title}</span>
        </h2>
        <AudioReadButton text={audioText} id={audioId} size="sm" />
      </div>
      {children}
    </section>
  );
}
