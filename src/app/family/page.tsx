"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  AlertTriangle,
  Baby,
  CalendarClock,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AuthGateCard } from "@/components/AuthGateCard";

interface FamilyProfile {
  id: string;
  name: string;
  relationship: string;
  age: number | null;
  ageGroup: "child" | "adult" | "senior";
  isPregnantOrNursing: boolean;
  avatarColor: string;
  bloodGroup: string | null;
  allergies: string;
  conditions: string;
  notes: string;
  caregiverConsent: boolean;
  isEncryptedAtRest: boolean;
  activeRemindersCount: number;
  savedMedicinesCount: number;
}

const AVATAR_COLORS = [
  "#0D6E6E",
  "#1D5FA7",
  "#6D28D9",
  "#B45309",
  "#BE185D",
  "#15803D",
];

const RELATIONSHIPS = [
  "Self",
  "Mother",
  "Father",
  "Spouse",
  "Child",
  "Grandmother",
  "Grandfather",
  "Sibling",
  "Other",
];

export default function FamilyProfilesPage() {
  const { user, authLoading, t, showToast, refreshUser } = useApp();
  const [profiles, setProfiles] = useState<FamilyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [hideSensitive, setHideSensitive] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("Mother");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [avatarColor, setAvatarColor] = useState("#0D6E6E");
  const [isPregnant, setIsPregnant] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [conditions, setConditions] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/family", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { profiles: FamilyProfile[] };
        setProfiles(data.profiles);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setRelationship("Mother");
    setAge("");
    setBloodGroup("");
    setAvatarColor(AVATAR_COLORS[profiles.length % AVATAR_COLORS.length]);
    setIsPregnant(false);
    setAllergies("");
    setConditions("");
    setNotes("");
    setConsent(false);
    setModalOpen(true);
  };

  const openEdit = (p: FamilyProfile) => {
    setEditingId(p.id);
    setName(p.name);
    setRelationship(p.relationship);
    setAge(p.age !== null ? String(p.age) : "");
    setBloodGroup(p.bloodGroup ?? "");
    setAvatarColor(p.avatarColor);
    setIsPregnant(p.isPregnantOrNursing);
    setAllergies(p.allergies);
    setConditions(p.conditions);
    setNotes(p.notes);
    setConsent(true);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const numAge = age.trim() === "" ? null : parseInt(age, 10);
      const ageGroup =
        numAge !== null && !Number.isNaN(numAge)
          ? numAge < 18
            ? "child"
            : numAge >= 60
            ? "senior"
            : "adult"
          : "adult";

      const payload = {
        name: name.trim(),
        relationship,
        age: numAge !== null && !Number.isNaN(numAge) ? numAge : null,
        ageGroup,
        bloodGroup: bloodGroup.trim() || null,
        avatarColor,
        isPregnantOrNursing: isPregnant,
        allergies: allergies.trim(),
        conditions: conditions.trim(),
        notes: notes.trim(),
        ...(editingId ? {} : { caregiverConsent: consent }),
      };

      const res = await fetch(
        editingId ? `/api/family/${editingId}` : "/api/family",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        showToast(d.error || "Could not save family profile.", "error");
        return;
      }
      setModalOpen(false);
      showToast(
        editingId
          ? "Profile updated & encrypted!"
          : "Family member added safely!",
        "success"
      );
      await loadProfiles();
      await refreshUser();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const prev = profiles;
    setProfiles((curr) => curr.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    const res = await fetch(`/api/family/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Family profile deleted.", "info");
      await refreshUser();
    } else {
      setProfiles(prev);
      showToast("Could not delete profile.", "error");
    }
  };

  if (authLoading) {
    return <div className="card-elevated h-48 animate-pulse rounded-3xl p-6" />;
  }

  if (!user) {
    return (
      <AuthGateCard
        title={t("familyProfiles")}
        description="Create separate profiles for parents, children, and elders with AES-256-GCM encrypted allergies & health conditions. Save medicine information only with permission."
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <Lock className="h-3.5 w-3.5" />
            <span>AES-256-GCM Encrypted Health Vault</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("familyProfiles")}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t("encryptedNote")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setHideSensitive((v) => !v)}
            className="tap-target inline-flex h-12 items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-bold hover:bg-[var(--bg-surface-soft)]"
          >
            {hideSensitive ? (
              <>
                <Eye className="h-4 w-4" />
                <span>Show Details</span>
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4" />
                <span>Privacy Mask</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-700 px-5 text-sm font-extrabold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
          >
            <Plus className="h-5 w-5" />
            <span>{t("addFamilyMember")}</span>
          </button>
        </div>
      </div>

      {/* Profiles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="card-elevated h-56 animate-pulse rounded-3xl p-6"
            />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="card-elevated rounded-3xl p-8 text-center">
          <h2 className="text-lg font-extrabold">No family profiles yet</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Add a profile for yourself, senior parents, or children.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {profiles.map((p) => (
            <article
              key={p.id}
              className="card-elevated flex flex-col justify-between rounded-3xl p-5 sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-xs"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                        {p.name}
                      </h2>
                      <p className="text-sm font-semibold text-[var(--text-secondary)]">
                        {p.relationship}
                        {p.age !== null ? ` · ${p.age} yrs` : ""}
                        {p.bloodGroup ? ` · ${p.bloodGroup}` : ""}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                      p.ageGroup === "child"
                        ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                        : p.ageGroup === "senior"
                        ? "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200"
                        : "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200"
                    }`}
                  >
                    {p.ageGroup === "child"
                      ? "Child (Parental Care)"
                      : p.ageGroup === "senior"
                      ? "Senior 60+"
                      : "Adult"}
                  </span>
                </div>

                {p.isPregnantOrNursing && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-purple-100 px-3 py-1.5 text-xs font-bold text-purple-900 dark:bg-purple-950 dark:text-purple-200">
                    <Baby className="h-4 w-4" />
                    <span>
                      Pregnant / Nursing — always consult obstetrician before any
                      medicine
                    </span>
                  </div>
                )}

                {/* Encrypted sensitive info box */}
                <div className="mt-4 space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
                      <AlertTriangle className="h-3 w-3" />
                      <span>Known Allergies (Encrypted)</span>
                    </div>
                    <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
                      {hideSensitive
                        ? "••••••••••••"
                        : p.allergies || "None recorded"}
                    </p>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Health Conditions (Encrypted)
                    </div>
                    <p className="mt-0.5 text-[var(--text-primary)]">
                      {hideSensitive
                        ? "••••••••••••••••"
                        : p.conditions || "None recorded"}
                    </p>
                  </div>
                  {p.notes && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        Caregiver Notes
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {hideSensitive ? "••••••••••••" : p.notes}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                  <Link
                    href="/reminders"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-200"
                  >
                    <AlarmClock className="h-3.5 w-3.5" />
                    <span>{p.activeRemindersCount} active reminders</span>
                  </Link>
                  <Link
                    href="/expiry"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 text-teal-900 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-200"
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>{p.savedMedicinesCount} saved medicines</span>
                  </Link>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Consent logged</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-bold hover:bg-[var(--bg-surface-soft)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{t("edit")}</span>
                  </button>
                  {profiles.length > 1 &&
                    (confirmDeleteId === p.id ? (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="h-9 rounded-xl bg-red-700 px-3 text-xs font-bold text-white"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-9 rounded-xl border border-[var(--border-subtle)] px-2 text-xs font-bold"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-red-200 px-3 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">
                {editingId ? "Edit Family Profile" : t("addFamilyMember")}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-bold">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sunita Devi"
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-base"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-bold">
                    Relationship *
                  </label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  >
                    {RELATIONSHIPS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Age</label>
                  <input
                    type="number"
                    min={0}
                    max={125}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="68"
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Blood Group
                  </label>
                  <input
                    type="text"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    placeholder="e.g. O+"
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Badge Color
                  </label>
                  <div className="flex h-11 items-center gap-2">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAvatarColor(c)}
                        aria-label={`Color ${c}`}
                        className={`h-7 w-7 rounded-full transition ${
                          avatarColor === c
                            ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white"
                            : ""
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={isPregnant}
                  onChange={(e) => setIsPregnant(e.target.checked)}
                  className="h-4.5 w-4.5 accent-teal-700"
                />
                <span>Currently pregnant or breastfeeding</span>
              </label>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Allergies (Encrypted at rest 🔒)
                </label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="e.g. Penicillin allergy, Sulfa drugs, Peanuts"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Ongoing Health Conditions (Encrypted at rest 🔒)
                </label>
                <input
                  type="text"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. High Blood Pressure, Diabetes, Asthma"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Caregiver Notes (Encrypted at rest 🔒)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Doctor phone number, prefers Hindi audio"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
              </div>

              {!editingId && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs dark:border-teal-800 dark:bg-teal-950/40">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-teal-700"
                  />
                  <span>
                    I confirm I have this family member&apos;s permission (or am
                    their parent/authorized caregiver) to store their medicine
                    profile securely in MedCheck AI.
                  </span>
                </label>
              )}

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
                  className="h-12 flex-1 rounded-xl bg-teal-700 text-sm font-extrabold text-white disabled:opacity-60"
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
