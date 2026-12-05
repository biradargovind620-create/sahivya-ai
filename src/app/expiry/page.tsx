"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  AlertTriangle,
  CalendarClock,
  Camera,
  CheckCircle2,
  Plus,
  Recycle,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AuthGateCard } from "@/components/AuthGateCard";
import { AudioReadButton } from "@/components/AudioReadButton";
import { SAFE_DISPOSAL_STEPS } from "@/lib/medical-safety";

interface CabinetItem {
  id: string;
  profileId: string;
  customName: string;
  brandName: string | null;
  strength: string | null;
  expiryDate: string | null;
  expiryMonthLabel: string | null;
  batchNumber: string | null;
  scannedSource: boolean;
  scanConfidence: number | null;
  notes: string | null;
  disposed: boolean;
  expiryStatus: "EXPIRED" | "EXPIRING_SOON" | "SAFE" | "UNKNOWN" | "DISPOSED";
  daysRemaining: number | null;
  expiryFormatted: string;
  profile: {
    id: string;
    name: string;
    relationship: string;
    avatarColor: string;
  };
}

interface ProfileOption {
  id: string;
  name: string;
  relationship: string;
}

export default function ExpiryCheckerPage() {
  const { user, authLoading, lang, t, showToast, refreshUser } = useApp();
  const [items, setItems] = useState<CabinetItem[]>([]);
  const [profiles, setProfiles] = useState<ProfileOption[]>([]);
  const [stats, setStats] = useState({
    expired: 0,
    expiringSoon: 0,
    safe: 0,
    disposed: 0,
  });
  const [tab, setTab] = useState<
    "active" | "EXPIRED" | "EXPIRING_SOON" | "SAFE" | "DISPOSED"
  >("active");
  const [loading, setLoading] = useState(true);

  // Add modal
  const [modalOpen, setModalOpen] = useState(false);
  const [profileId, setProfileId] = useState("");
  const [customName, setCustomName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [strength, setStrength] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCabinet = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/expiry", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          items: CabinetItem[];
          profiles: ProfileOption[];
          stats: typeof stats;
        };
        setItems(data.items);
        setProfiles(data.profiles);
        setStats(data.stats);
        if (data.profiles[0] && !profileId) {
          setProfileId(data.profiles[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user, profileId]);

  useEffect(() => {
    loadCabinet();
  }, [loadCabinet]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId || !customName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/expiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          customName: customName.trim(),
          brandName: brandName.trim() || null,
          strength: strength.trim() || null,
          expiryDate: expiryDate || null,
          batchNumber: batchNumber.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        showToast(d.error || "Could not add medicine.", "error");
        return;
      }
      setModalOpen(false);
      setCustomName("");
      setBrandName("");
      setStrength("");
      setExpiryDate("");
      setBatchNumber("");
      setNotes("");
      showToast("Medicine added to Expiry Cabinet!", "success");
      await loadCabinet();
      await refreshUser();
    } finally {
      setSaving(false);
    }
  };

  const handleMarkDisposed = async (id: string, disposed: boolean) => {
    const res = await fetch(`/api/expiry/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disposed }),
    });
    if (res.ok) {
      showToast(
        disposed
          ? "Marked as safely disposed. Thank you for protecting water & family!"
          : "Restored to active cabinet.",
        "success"
      );
      await loadCabinet();
      await refreshUser();
    }
  };

  const handleDelete = async (id: string) => {
    const prev = items;
    setItems((curr) => curr.filter((i) => i.id !== id));
    const res = await fetch(`/api/expiry/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Removed from cabinet.", "info");
      await loadCabinet();
      await refreshUser();
    } else {
      setItems(prev);
      showToast("Could not remove item.", "error");
    }
  };

  const disposalSteps = SAFE_DISPOSAL_STEPS[lang] || SAFE_DISPOSAL_STEPS.en;

  const filtered = items.filter((item) => {
    if (tab === "active") return !item.disposed;
    if (tab === "DISPOSED") return item.disposed;
    return item.expiryStatus === tab;
  });

  if (authLoading) {
    return <div className="card-elevated h-48 animate-pulse rounded-3xl p-6" />;
  }

  if (!user) {
    return (
      <AuthGateCard
        title={t("expiryChecker")}
        description="Track expiry dates for your household medicine box, get urgent expired alerts before taking old tablets, and learn how to dispose of expired medicines safely."
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("expiryChecker")}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track expiry dates across family profiles and get alerted before
            medicines expire.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/scan"
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl border border-teal-300 bg-teal-50 px-4 text-sm font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
          >
            <Camera className="h-4.5 w-4.5" />
            <span>Scan EXP Date</span>
          </Link>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-700 px-5 text-sm font-extrabold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
          >
            <Plus className="h-5 w-5" />
            <span>{t("addCabinetItem")}</span>
          </button>
        </div>
      </div>

      {/* Status Alert Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setTab("EXPIRED")}
          className="rounded-2xl border-2 border-red-200 bg-red-50/90 p-4 text-left transition hover:border-red-500 dark:border-red-900 dark:bg-red-950/40"
        >
          <div className="text-3xl font-extrabold text-red-700 dark:text-red-300">
            {stats.expired}
          </div>
          <div className="mt-0.5 text-xs font-bold text-red-900 dark:text-red-200">
            Expired (Alert!)
          </div>
        </button>
        <button
          type="button"
          onClick={() => setTab("EXPIRING_SOON")}
          className="rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-4 text-left transition hover:border-amber-500 dark:border-amber-900 dark:bg-amber-950/40"
        >
          <div className="text-3xl font-extrabold text-amber-800 dark:text-amber-300">
            {stats.expiringSoon}
          </div>
          <div className="mt-0.5 text-xs font-bold text-amber-950 dark:text-amber-200">
            Expiring ≤60 days
          </div>
        </button>
        <button
          type="button"
          onClick={() => setTab("SAFE")}
          className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/90 p-4 text-left transition hover:border-emerald-500 dark:border-emerald-900 dark:bg-emerald-950/40"
        >
          <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {stats.safe}
          </div>
          <div className="mt-0.5 text-xs font-bold text-emerald-950 dark:text-emerald-200">
            Valid / Safe
          </div>
        </button>
        <button
          type="button"
          onClick={() => setTab("DISPOSED")}
          className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition hover:border-teal-500"
        >
          <div className="text-3xl font-extrabold text-[var(--text-primary)]">
            {stats.disposed}
          </div>
          <div className="mt-0.5 text-xs font-bold text-[var(--text-secondary)]">
            Safely Disposed
          </div>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "active", label: "All Active" },
            { id: "EXPIRED", label: "Expired" },
            { id: "EXPIRING_SOON", label: "Expiring Soon" },
            { id: "SAFE", label: "Valid" },
            { id: "DISPOSED", label: "Disposed" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-10 rounded-full border px-4 text-xs font-bold ${
              tab === item.id
                ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Cabinet Items */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="card-elevated h-28 animate-pulse rounded-3xl p-5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-elevated rounded-3xl p-8 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-teal-700/60" />
          <h2 className="mt-2 text-lg font-extrabold">
            No medicines in this view
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Scan a medicine strip or tap &quot;{t("addCabinetItem")}&quot; to
            start tracking expiry dates.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isExp = item.expiryStatus === "EXPIRED";
            const isSoon = item.expiryStatus === "EXPIRING_SOON";
            return (
              <article
                key={item.id}
                className={`rounded-3xl border-2 p-4 shadow-xs sm:p-5 ${
                  isExp
                    ? "border-red-400 bg-red-50/80 dark:border-red-800 dark:bg-red-950/40"
                    : isSoon
                    ? "border-amber-400 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/40"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {isExp && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
                          <AlertOctagon className="h-3.5 w-3.5" />
                          <span>{t("expiredBadge")}</span>
                        </span>
                      )}
                      {isSoon && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>
                            {t("expiringSoonBadge")} ({item.daysRemaining} days)
                          </span>
                        </span>
                      )}
                      {item.expiryStatus === "SAFE" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{t("safeExpiryBadge")}</span>
                        </span>
                      )}
                      {item.disposed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          <Recycle className="h-3.5 w-3.5" />
                          <span>Safely Disposed</span>
                        </span>
                      )}
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                        style={{ backgroundColor: item.profile.avatarColor }}
                      >
                        {item.profile.name.split(" ")[0]}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold">
                      {item.customName}
                      {item.brandName ? ` (${item.brandName})` : ""}
                    </h3>
                    <p className="text-sm font-semibold text-[var(--text-secondary)]">
                      EXP:{" "}
                      <span className="text-[var(--text-primary)]">
                        {item.expiryMonthLabel || item.expiryFormatted}
                      </span>
                      {item.strength ? ` · ${item.strength}` : ""}
                      {item.batchNumber ? ` · Batch: ${item.batchNumber}` : ""}
                      {item.scannedSource ? " · OCR Scanned" : ""}
                    </p>
                    {item.notes && (
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {!item.disposed && (isExp || isSoon) && (
                      <button
                        type="button"
                        onClick={() => handleMarkDisposed(item.id, true)}
                        className="tap-target inline-flex h-11 items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-xs font-extrabold text-white hover:bg-teal-800"
                      >
                        <Recycle className="h-4 w-4" />
                        <span>{t("markDisposed")}</span>
                      </button>
                    )}
                    {item.disposed && (
                      <button
                        type="button"
                        onClick={() => handleMarkDisposed(item.id, false)}
                        className="h-10 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-bold"
                      >
                        Restore
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.customName}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-red-700 hover:bg-red-100 dark:border-red-900 dark:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Safe Disposal Instructions with Audio Readout */}
      <section className="card-elevated rounded-3xl border-teal-200 p-5 sm:p-6 dark:border-teal-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-teal-950 dark:text-teal-100">
            <Recycle className="h-5 w-5 text-teal-700 dark:text-teal-300" />
            <span>{t("safeDisposalTitle")}</span>
          </h2>
          <AudioReadButton
            text={`${t("safeDisposalTitle")}. ${disposalSteps.join(" ")}`}
            id="safe-disposal-audio"
            size="sm"
          />
        </div>
        <ol className="mt-4 space-y-2.5">
          {disposalSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm sm:text-base">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-extrabold text-teal-900 dark:bg-teal-950 dark:text-teal-200">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Add Cabinet Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">{t("addCabinetItem")}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Family Member *
                </label>
                <select
                  required
                  value={profileId}
                  onChange={(e) => setProfileId(e.target.value)}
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
                  Medicine Name *
                </label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Paracetamol 650 mg"
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-base"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold">Brand</label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Dolo-650"
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Strength
                  </label>
                  <input
                    type="text"
                    value={strength}
                    onChange={(e) => setStrength(e.target.value)}
                    placeholder="e.g. 650 mg"
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Batch No.
                  </label>
                  <input
                    type="text"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    placeholder="e.g. DL2504"
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Storage Note
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. First aid box in kitchen shelf"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-12 flex-1 rounded-xl border border-[var(--border-subtle)] text-sm font-bold"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-12 flex-1 rounded-xl bg-teal-700 text-sm font-extrabold text-white"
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
