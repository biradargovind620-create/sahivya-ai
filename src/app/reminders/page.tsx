"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlarmClock,
  BellRing,
  Check,
  Clock,
  Edit3,
  Info,
  Plus,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AuthGateCard } from "@/components/AuthGateCard";
import { formatTime12h, getDayCode, getTodayIso } from "@/lib/utils";

interface ProfileBrief {
  id: string;
  name: string;
  relationship: string;
  avatarColor: string;
  ageGroup: string;
}

interface ReminderLog {
  id: string;
  reminderId: string;
  scheduledDate: string;
  scheduledTime: string;
  status: "TAKEN" | "MISSED" | "SKIPPED";
  loggedAt: string;
  note: string | null;
}

interface ReminderItem {
  id: string;
  profileId: string;
  medicineId: string | null;
  medicineName: string;
  userEnteredInstruction: string;
  scheduleTimes: string[];
  mealTiming: "before_food" | "after_food" | "with_food" | "anytime";
  daysOfWeek: string[];
  startDate: string;
  endDate: string | null;
  doctorName: string | null;
  isActive: boolean;
  profile: ProfileBrief;
  logsForDate: ReminderLog[];
}

const ALL_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

function RemindersInner() {
  const searchParams = useSearchParams();
  const { user, authLoading, t, showToast, refreshUser } = useApp();

  const [selectedDate, setSelectedDate] = useState(getTodayIso());
  const [profileFilter, setProfileFilter] = useState("all");
  const [profiles, setProfiles] = useState<ProfileBrief[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formProfileId, setFormProfileId] = useState("");
  const [formMedName, setFormMedName] = useState("");
  const [formMedId, setFormMedId] = useState<string | null>(null);
  const [formInstruction, setFormInstruction] = useState("");
  const [formTimes, setFormTimes] = useState<string[]>(["08:00"]);
  const [formMeal, setFormMeal] = useState<
    "before_food" | "after_food" | "with_food" | "anytime"
  >("after_food");
  const [formDays, setFormDays] = useState<string[]>([...ALL_DAYS]);
  const [formDoctor, setFormDoctor] = useState("");
  const [formEndDate, setFormEndDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({ date: selectedDate });
      if (profileFilter !== "all") params.set("profileId", profileFilter);
      const res = await fetch(`/api/reminders?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          profiles: ProfileBrief[];
          reminders: ReminderItem[];
        };
        setProfiles(data.profiles);
        setReminders(data.reminders);
        if (data.profiles[0] && !formProfileId) {
          setFormProfileId(data.profiles[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user, selectedDate, profileFilter, formProfileId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open pre-filled modal if redirected from Medicine Detail
  useEffect(() => {
    const addParam = searchParams.get("add");
    const medIdParam = searchParams.get("medicineId");
    if (addParam && user && profiles.length > 0) {
      setEditingId(null);
      setFormMedName(addParam);
      setFormMedId(medIdParam);
      setFormInstruction("");
      setFormProfileId(profiles[0].id);
      setModalOpen(true);
    }
  }, [searchParams, user, profiles]);

  const activeDayCode = useMemo(() => {
    const parsed = new Date(`${selectedDate}T12:00:00`);
    return Number.isNaN(parsed.getTime()) ? getDayCode() : getDayCode(parsed);
  }, [selectedDate]);

  // Flatten reminders into scheduled time slots for selected date
  const slots = useMemo(() => {
    const list: Array<{
      reminder: ReminderItem;
      time: string;
      status: "TAKEN" | "MISSED" | "SKIPPED" | "PENDING";
      isScheduledToday: boolean;
    }> = [];

    for (const rem of reminders) {
      if (!rem.isActive) continue;
      const isScheduledToday = rem.daysOfWeek.includes(activeDayCode);
      for (const time of rem.scheduleTimes) {
        const log = rem.logsForDate.find((l) => l.scheduledTime === time);
        list.push({
          reminder: rem,
          time,
          status: log ? log.status : "PENDING",
          isScheduledToday,
        });
      }
    }
    return list.sort((a, b) => a.time.localeCompare(b.time));
  }, [reminders, activeDayCode]);

  const todaySlots = slots.filter((s) => s.isScheduledToday);
  const stats = useMemo(
    () => ({
      taken: todaySlots.filter((s) => s.status === "TAKEN").length,
      missed: todaySlots.filter((s) => s.status === "MISSED").length,
      pending: todaySlots.filter((s) => s.status === "PENDING").length,
    }),
    [todaySlots]
  );

  // Optimistic TAKEN / MISSED status logging
  const handleLogStatus = async (
    reminderId: string,
    scheduledTime: string,
    status: "TAKEN" | "MISSED"
  ) => {
    const prev = reminders;
    setReminders((curr) =>
      curr.map((rem) => {
        if (rem.id !== reminderId) return rem;
        const others = rem.logsForDate.filter(
          (l) => l.scheduledTime !== scheduledTime
        );
        return {
          ...rem,
          logsForDate: [
            ...others,
            {
              id: `opt-${Date.now()}`,
              reminderId,
              scheduledDate: selectedDate,
              scheduledTime,
              status,
              loggedAt: new Date().toISOString(),
              note: null,
            },
          ],
        };
      })
    );

    try {
      const res = await fetch(`/api/reminders/${reminderId}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduledDate: selectedDate,
          scheduledTime,
          status,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      showToast(
        status === "TAKEN"
          ? `Marked ${t("taken")} ✓`
          : `Marked ${t("missed")} — never double up doses without asking your doctor.`,
        status === "TAKEN" ? "success" : "warning"
      );
    } catch {
      setReminders(prev);
      showToast("Could not update status. Please retry.", "error");
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormProfileId(profiles[0]?.id ?? "");
    setFormMedName("");
    setFormMedId(null);
    setFormInstruction("");
    setFormTimes(["08:00"]);
    setFormMeal("after_food");
    setFormDays([...ALL_DAYS]);
    setFormDoctor("");
    setFormEndDate("");
    setModalOpen(true);
  };

  const openEditModal = (rem: ReminderItem) => {
    setEditingId(rem.id);
    setFormProfileId(rem.profileId);
    setFormMedName(rem.medicineName);
    setFormMedId(rem.medicineId);
    setFormInstruction(rem.userEnteredInstruction);
    setFormTimes(rem.scheduleTimes.length ? [...rem.scheduleTimes] : ["08:00"]);
    setFormMeal(rem.mealTiming);
    setFormDays([...rem.daysOfWeek]);
    setFormDoctor(rem.doctorName ?? "");
    setFormEndDate(rem.endDate ?? "");
    setModalOpen(true);
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProfileId || !formMedName.trim() || !formInstruction.trim()) return;
    setSaving(true);
    try {
      const payload = {
        profileId: formProfileId,
        medicineId: formMedId,
        medicineName: formMedName.trim(),
        userEnteredInstruction: formInstruction.trim(),
        scheduleTimes: formTimes.filter(Boolean),
        mealTiming: formMeal,
        daysOfWeek: formDays,
        doctorName: formDoctor.trim() || null,
        endDate: formEndDate || null,
      };
      const url = editingId ? `/api/reminders/${editingId}` : "/api/reminders";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        showToast(d.error || "Could not save reminder.", "error");
        return;
      }
      setModalOpen(false);
      showToast(editingId ? "Reminder updated!" : "Reminder added!", "success");
      await loadData();
      await refreshUser();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const prev = reminders;
    setReminders((r) => r.filter((item) => item.id !== id));
    setConfirmDeleteId(null);
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      showToast("Reminder deleted.", "info");
      await refreshUser();
    } catch {
      setReminders(prev);
      showToast("Could not delete reminder.", "error");
    }
  };

  const requestBrowserNotification = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast("Browser notifications are unavailable on this device.", "info");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification("MedCheck AI Reminder Alerts Enabled", {
        body: "Always verify your medicine strip before taking your scheduled reminder.",
      });
      showToast("Test reminder alert sent!", "success");
    } else {
      showToast("Notification permission was not granted.", "warning");
    }
  };

  const mealLabel = (meal: string) => {
    if (meal === "before_food") return t("beforeFood");
    if (meal === "after_food") return t("afterFood");
    if (meal === "with_food") return t("withFood");
    return t("anytime");
  };

  if (authLoading) {
    return (
      <div className="space-y-4">
        <div className="card-elevated h-36 animate-pulse rounded-3xl p-6" />
        <div className="card-elevated h-48 animate-pulse rounded-3xl p-6" />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGateCard
        title={t("medicineReminder")}
        description="Sign in or open the Demo Family workspace to set daily medicine reminders, track taken & missed doses, and manage schedules for senior parents or children."
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("medicineReminder")}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track daily schedules across your family with 1-tap Taken / Missed
            logging.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={requestBrowserNotification}
            className="tap-target inline-flex h-12 items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-bold hover:bg-[var(--bg-surface-soft)]"
          >
            <BellRing className="h-4 w-4 text-amber-600" />
            <span>Test Alert</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-700 px-5 text-sm font-extrabold text-white shadow-xs hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
          >
            <Plus className="h-5 w-5" />
            <span>{t("addReminder")}</span>
          </button>
        </div>
      </div>

      {/* Strict Non-Prescribing Safety Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-xs font-medium text-amber-950 sm:text-sm dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
        <p>{t("reminderDisclaimer")}</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-center dark:border-emerald-900 dark:bg-emerald-950/40">
          <div className="text-2xl font-extrabold text-emerald-800 sm:text-3xl dark:text-emerald-300">
            {stats.taken}
          </div>
          <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {t("taken")}
          </div>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-center dark:border-amber-900 dark:bg-amber-950/40">
          <div className="text-2xl font-extrabold text-amber-800 sm:text-3xl dark:text-amber-300">
            {stats.pending}
          </div>
          <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
            {t("pending")}
          </div>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-center dark:border-red-900 dark:bg-red-950/40">
          <div className="text-2xl font-extrabold text-red-800 sm:text-3xl dark:text-red-300">
            {stats.missed}
          </div>
          <div className="text-xs font-bold text-red-900 dark:text-red-200">
            {t("missed")}
          </div>
        </div>
      </div>

      {/* Date Picker & Family Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setProfileFilter("all")}
            className={`h-10 shrink-0 rounded-full border px-4 text-xs font-bold ${
              profileFilter === "all"
                ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            All Family
          </button>
          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProfileFilter(p.id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-bold ${
                profileFilter === p.id
                  ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: p.avatarColor }}
              />
              <span>{p.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          aria-label="Select date for reminder log"
          className="h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-bold"
        />
      </div>

      {/* Scheduled Dose Cards for Selected Date */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">
          Schedule for {selectedDate} ({activeDayCode})
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="card-elevated h-32 animate-pulse rounded-3xl p-5"
              />
            ))}
          </div>
        ) : todaySlots.length === 0 ? (
          <div className="card-elevated rounded-3xl p-8 text-center">
            <AlarmClock className="mx-auto h-10 w-10 text-teal-700/60" />
            <h3 className="mt-2 text-lg font-extrabold">
              No reminders scheduled for {activeDayCode}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Tap &quot;{t("addReminder")}&quot; to enter a medicine schedule from
              your doctor&apos;s prescription.
            </p>
          </div>
        ) : (
          todaySlots.map((slot) => {
            const { reminder, time, status } = slot;
            return (
              <article
                key={`${reminder.id}-${time}`}
                className={`card-elevated rounded-3xl p-4 transition sm:p-5 ${
                  status === "TAKEN"
                    ? "border-emerald-300 bg-emerald-50/35 dark:border-emerald-900 dark:bg-emerald-950/20"
                    : status === "MISSED"
                    ? "border-red-300 bg-red-50/35 dark:border-red-900 dark:bg-red-950/20"
                    : ""
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-15 min-w-[78px] shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--bg-surface-soft)] px-2 text-center">
                      <Clock className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" />
                      <span className="mt-0.5 text-sm font-extrabold text-[var(--text-primary)]">
                        {formatTime12h(time)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                          style={{
                            backgroundColor: reminder.profile.avatarColor,
                          }}
                        >
                          {reminder.profile.name.split(" ")[0]} (
                          {reminder.profile.relationship})
                        </span>
                        <span className="rounded-full bg-[var(--bg-surface-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                          {mealLabel(reminder.mealTiming)}
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold text-[var(--text-primary)]">
                        {reminder.medicineName}
                      </h3>
                      <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                        {reminder.userEnteredInstruction}
                      </p>
                      {reminder.doctorName && (
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          Prescribed by: {reminder.doctorName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Large Senior-Friendly Taken / Missed Buttons */}
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLogStatus(reminder.id, time, "TAKEN")}
                      className={`tap-target inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold sm:flex-none ${
                        status === "TAKEN"
                          ? "bg-emerald-700 text-white shadow-xs"
                          : "border-2 border-emerald-600 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-200"
                      }`}
                    >
                      <Check className="h-4.5 w-4.5 stroke-[2.8]" />
                      <span>{t("taken")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleLogStatus(reminder.id, time, "MISSED")
                      }
                      className={`tap-target inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl px-3.5 text-sm font-bold sm:flex-none ${
                        status === "MISSED"
                          ? "bg-red-700 text-white shadow-xs"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-red-400 hover:text-red-700"
                      }`}
                    >
                      <XCircle className="h-4.5 w-4.5" />
                      <span>{t("missed")}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* All Saved Reminders (Edit / Delete management) */}
      {reminders.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">
            All Saved Reminder Schedules ({reminders.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="card-elevated flex flex-col justify-between rounded-2xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: rem.profile.avatarColor }}
                    >
                      {rem.profile.name}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      {rem.daysOfWeek.length === 7
                        ? "Every day"
                        : rem.daysOfWeek.join(", ")}
                    </span>
                  </div>
                  <h3 className="mt-2 font-extrabold">{rem.medicineName}</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {rem.scheduleTimes.map(formatTime12h).join(" · ")} ·{" "}
                    {mealLabel(rem.mealTiming)}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-primary)]">
                    {rem.userEnteredInstruction}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(rem)}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-bold hover:bg-[var(--bg-surface-soft)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{t("edit")}</span>
                  </button>
                  {confirmDeleteId === rem.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(rem.id)}
                        className="h-9 rounded-xl bg-red-700 px-3 text-xs font-bold text-white"
                      >
                        Confirm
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
                      onClick={() => setConfirmDeleteId(rem.id)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-red-200 px-3 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t("delete")}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add / Edit Reminder Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">
                {editingId ? "Edit Reminder" : t("addReminder")}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
              {t("reminderDisclaimer")}
            </p>

            <form onSubmit={handleSaveReminder} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Family Member *
                </label>
                <select
                  required
                  value={formProfileId}
                  onChange={(e) => setFormProfileId(e.target.value)}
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
                  value={formMedName}
                  onChange={(e) => setFormMedName(e.target.value)}
                  placeholder="e.g. Amlong 5 mg (Amlodipine)"
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-base"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold">
                  Your Doctor&apos;s / Prescription Instruction *
                </label>
                <input
                  type="text"
                  required
                  value={formInstruction}
                  onChange={(e) => setFormInstruction(e.target.value)}
                  placeholder="e.g. Per prescription slip: after breakfast with water"
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-base"
                />
              </div>

              {/* Times */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-sm font-bold">Reminder Times *</label>
                  {formTimes.length < 4 && (
                    <button
                      type="button"
                      onClick={() => setFormTimes((tList) => [...tList, "20:00"])}
                      className="text-xs font-bold text-teal-700 underline dark:text-teal-300"
                    >
                      + Add time
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {formTimes.map((timeVal, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <input
                        type="time"
                        required
                        value={timeVal}
                        onChange={(e) =>
                          setFormTimes((prev) =>
                            prev.map((v, i) => (i === idx ? e.target.value : v))
                          )
                        }
                        className="h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-bold"
                      />
                      {formTimes.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormTimes((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Meal timing */}
              <div>
                <label className="mb-1 block text-sm font-bold">
                  Meal Timing
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "before_food", label: t("beforeFood") },
                      { id: "after_food", label: t("afterFood") },
                      { id: "with_food", label: t("withFood") },
                      { id: "anytime", label: t("anytime") },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setFormMeal(m.id)}
                      className={`h-11 rounded-xl border text-xs font-bold ${
                        formMeal === m.id
                          ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Days of Week */}
              <div>
                <label className="mb-1 block text-sm font-bold">Days *</label>
                <div className="grid grid-cols-7 gap-1">
                  {ALL_DAYS.map((day) => {
                    const active = formDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setFormDays((prev) =>
                            active
                              ? prev.length > 1
                                ? prev.filter((d) => d !== day)
                                : prev
                              : [...prev, day]
                          )
                        }
                        className={`h-10 rounded-lg border text-[11px] font-extrabold ${
                          active
                            ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {day.slice(0, 2)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Doctor Name (optional)
                  </label>
                  <input
                    type="text"
                    value={formDoctor}
                    onChange={(e) => setFormDoctor(e.target.value)}
                    placeholder="e.g. Dr. Sharma"
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    End Date (optional)
                  </label>
                  <input
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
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
                  className="h-12 flex-1 rounded-xl bg-teal-700 text-sm font-extrabold text-white hover:bg-teal-800 disabled:opacity-60"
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

export default function RemindersPage() {
  return (
    <Suspense
      fallback={
        <div className="card-elevated h-64 animate-pulse rounded-3xl p-6" />
      }
    >
      <RemindersInner />
    </Suspense>
  );
}
