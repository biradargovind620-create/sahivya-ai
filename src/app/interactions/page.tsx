"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertOctagon,
  AlertTriangle,
  ExternalLink,
  GitCompareArrows,
  HelpCircle,
  Info,
  Plus,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AudioReadButton } from "@/components/AudioReadButton";

interface FoundInteraction {
  id: string;
  pair: [string, string];
  canonicalPair: [string, string];
  severity: "MAJOR" | "MODERATE" | "MINOR";
  title: string;
  plainSummary: string;
  mechanism: string;
  recommendedAction: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
}

interface CheckResult {
  interactions: FoundInteraction[];
  duplicateIngredients: Array<{ pair: [string, string]; ingredient: string }>;
  noRecordPairs: Array<{
    pair: [string, string];
    reason: "no_record_in_local_set" | "medicine_not_in_verified_catalog";
  }>;
  unverifiedInputs: string[];
  safetyNotice: string;
  lastVerifiedDate: string;
}

const CATALOG_QUICK_PICKS = [
  "Paracetamol (Dolo-650)",
  "Ibuprofen (Brufen)",
  "Aspirin 75 (Ecosprin)",
  "Clopidogrel",
  "Omeprazole (Omez)",
  "Pantoprazole (Pan-40)",
  "Metformin",
  "Amlodipine",
  "Losartan",
  "Atorvastatin",
  "Azithromycin",
  "Amoxicillin",
  "Cetirizine",
  "Montelukast + Levocetirizine (Montair LC)",
  "Levothyroxine (Thyronorm)",
  "ORS",
];

const EXAMPLE_PAIRS = [
  {
    label: "Clopidogrel + Omeprazole (Major)",
    meds: ["Clopidogrel", "Omeprazole (Omez)"],
  },
  {
    label: "Aspirin + Ibuprofen (Major)",
    meds: ["Aspirin 75 (Ecosprin)", "Ibuprofen (Brufen)"],
  },
  {
    label: "Cetirizine + Montair LC (Duplicate)",
    meds: ["Cetirizine", "Montelukast + Levocetirizine (Montair LC)"],
  },
  {
    label: "Losartan + Ibuprofen (Moderate)",
    meds: ["Losartan", "Ibuprofen (Brufen)"],
  },
];

function InteractionCheckerInner() {
  const searchParams = useSearchParams();
  const { lang, t, showToast } = useApp();

  const [selected, setSelected] = useState<string[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  useEffect(() => {
    const pre = searchParams.get("med");
    if (pre && !selected.includes(pre)) {
      setSelected([pre]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const addMedicine = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (selected.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      showToast("Already added to list.", "info");
      return;
    }
    if (selected.length >= 10) {
      showToast("You can check up to 10 medicines at once.", "warning");
      return;
    }
    setSelected((prev) => [...prev, clean]);
    setInputVal("");
    setResult(null);
  };

  const removeMedicine = (name: string) => {
    setSelected((prev) => prev.filter((item) => item !== name));
    setResult(null);
  };

  const runCheck = async (medsList: string[] = selected) => {
    if (medsList.length < 2) {
      showToast("Please add at least 2 medicines to check.", "warning");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/interactions/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicines: medsList, lang }),
      });
      const data = (await res.json()) as CheckResult & { error?: string };
      if (!res.ok) {
        showToast(data.error || "Could not check interactions.", "error");
        return;
      }
      setResult(data);
    } catch {
      showToast("Network error while checking interactions.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePreset = (meds: string[]) => {
    setSelected(meds);
    runCheck(meds);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Verified Clinical Interactions · Honest Completeness Notice</span>
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {t("interactionChecker")}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Add 2 or more medicines (including OTC painkillers or acidity strips)
          to check documented interactions.
        </p>
      </div>

      {/* Persistent Honesty Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-sm font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
        <p>{t("interactionIncompleteBanner")}</p>
      </div>

      {/* Builder Card */}
      <section className="card-elevated rounded-3xl p-5 sm:p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addMedicine(inputVal);
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            list="verified-med-options"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Type medicine or brand (e.g. Ecosprin, Brufen, Omez)..."
            className="h-14 flex-1 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-base focus:border-teal-600 focus:outline-none"
          />
          <datalist id="verified-med-options">
            {CATALOG_QUICK_PICKS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          <button
            type="submit"
            disabled={!inputVal.trim()}
            className="tap-target inline-flex h-14 items-center justify-center gap-1.5 rounded-2xl border-2 border-teal-700 bg-teal-50 px-5 text-sm font-extrabold text-teal-900 hover:bg-teal-100 disabled:opacity-50 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200"
          >
            <Plus className="h-5 w-5" />
            <span>Add</span>
          </button>
        </form>

        {/* Selected Chips */}
        <div className="mt-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Selected Medicines ({selected.length})
          </div>
          {selected.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
              No medicines added yet. Type a name above or tap quick picks below.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {selected.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-2 rounded-full border border-teal-300 bg-teal-50 py-2 pl-4 pr-2 text-sm font-bold text-teal-950 dark:border-teal-700 dark:bg-teal-950/70 dark:text-teal-100"
                >
                  <span>{name}</span>
                  <button
                    type="button"
                    onClick={() => removeMedicine(name)}
                    aria-label={`Remove ${name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-200/70 text-teal-900 hover:bg-red-200 hover:text-red-800 dark:bg-teal-800 dark:text-teal-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Check Action Button */}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading || selected.length < 2}
            onClick={() => runCheck()}
            className="tap-target inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-teal-700 px-7 text-base font-extrabold text-white shadow-xs hover:bg-teal-800 disabled:opacity-50 dark:bg-teal-400 dark:text-slate-950"
          >
            <GitCompareArrows className="h-5 w-5" />
            <span>{loading ? t("loading") : t("checkInteractionsBtn")}</span>
          </button>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelected([]);
                setResult(null);
              }}
              className="h-14 rounded-2xl border border-[var(--border-subtle)] px-5 text-sm font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Quick-Pick Verified Medicines */}
        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Quick Tap Common Medicines
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CATALOG_QUICK_PICKS.map((m) => {
              const added = selected.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => (added ? removeMedicine(m) : addMedicine(m))}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    added
                      ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950"
                      : "bg-[var(--bg-surface-soft)] text-[var(--text-primary)] hover:bg-teal-100 dark:hover:bg-teal-950"
                  }`}
                >
                  {added ? "✓ " : "+ "}
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        {/* Example Demo Pairs */}
        <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" />
            <span>Try Example Checks</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLE_PAIRS.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => handlePreset(ex.meds)}
                className="rounded-xl border border-teal-200 bg-teal-50/60 px-3 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      {result && (
        <section aria-live="polite" className="space-y-4">
          {/* Duplicate Ingredient Alerts */}
          {result.duplicateIngredients.map((dup, i) => (
            <div
              key={i}
              className="rounded-3xl border-2 border-red-400 bg-red-50 p-5 text-red-950 dark:border-red-800 dark:bg-red-950/50 dark:text-red-100"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold uppercase text-red-800 dark:text-red-300">
                <AlertOctagon className="h-5 w-5" />
                <span>Duplicate Medicine Warning!</span>
              </div>
              <h3 className="mt-1 text-lg font-extrabold">
                {dup.pair[0]} + {dup.pair[1]} contain the SAME active ingredient (
                {dup.ingredient})
              </h3>
              <p className="mt-1 text-sm">
                Taking two brands of the same medicine can accidentally double
                your dose and cause serious harm. Verify immediately with a
                pharmacist or doctor before taking both.
              </p>
            </div>
          ))}

          {/* Found Verified Interactions */}
          {result.interactions.map((item) => {
            const isMajor = item.severity === "MAJOR";
            const isMod = item.severity === "MODERATE";
            return (
              <article
                key={item.id}
                className={`rounded-3xl border-2 p-5 shadow-xs sm:p-6 ${
                  isMajor
                    ? "border-red-400 bg-red-50/90 dark:border-red-800 dark:bg-red-950/40"
                    : isMod
                    ? "border-amber-400 bg-amber-50/90 dark:border-amber-800 dark:bg-amber-950/40"
                    : "border-blue-300 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/30"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                        isMajor
                          ? "bg-red-700 text-white"
                          : isMod
                          ? "bg-amber-700 text-white"
                          : "bg-blue-700 text-white"
                      }`}
                    >
                      {isMajor ? (
                        <AlertOctagon className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isMajor
                          ? t("majorSeverity")
                          : isMod
                          ? t("moderateSeverity")
                          : t("minorSeverity")}
                      </span>
                    </span>
                    <div className="mt-2 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                      {item.pair[0]} ↔ {item.pair[1]}
                    </div>
                    <h2 className="mt-0.5 text-xl font-extrabold text-[var(--text-primary)]">
                      {item.title}
                    </h2>
                  </div>
                  <AudioReadButton
                    text={`${item.severity} warning between ${item.pair[0]} and ${item.pair[1]}. ${item.title}. ${item.plainSummary}. What to do: ${item.recommendedAction}`}
                    id={`int-${item.id}`}
                    size="sm"
                  />
                </div>

                <p className="mt-3 text-base text-[var(--text-primary)]">
                  {item.plainSummary}
                </p>

                <div className="mt-3 rounded-2xl bg-[var(--bg-surface)] p-4 text-sm">
                  <div className="font-extrabold text-teal-900 dark:text-teal-200">
                    What you should do:
                  </div>
                  <p className="mt-1 text-[var(--text-primary)]">
                    {item.recommendedAction}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    <span>
                      {t("sourceLabel")}: {item.sourceName}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span>Verified: {item.lastVerifiedDate}</span>
                </div>
              </article>
            );
          })}

          {/* Incomplete Evidence / No Local Record Pairs — NEVER CLAIMS SAFE */}
          {result.noRecordPairs.length > 0 && (
            <div className="card-elevated rounded-3xl p-5 sm:p-6">
              <div className="flex items-center gap-2 text-base font-extrabold text-[var(--text-primary)]">
                <HelpCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <span>
                  Pairs Without a Recorded Interaction Here (Incomplete Evidence)
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                No documented interaction was found in our current curated
                database for the pair(s) below.{" "}
                <strong className="text-[var(--text-primary)]">
                  This does NOT prove the combination is safe for you.
                </strong>{" "}
                Always confirm with a doctor or licensed pharmacist.
              </p>
              <ul className="mt-3 space-y-2">
                {result.noRecordPairs.map((pair, idx) => (
                  <li
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-bold">
                      {pair.pair[0]} ↔ {pair.pair[1]}
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                      {pair.reason === "medicine_not_in_verified_catalog"
                        ? "Not in local database — ask pharmacist"
                        : "No local record — verify with doctor"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function InteractionCheckerPage() {
  return (
    <Suspense
      fallback={
        <div className="card-elevated h-64 animate-pulse rounded-3xl p-6" />
      }
    >
      <InteractionCheckerInner />
    </Suspense>
  );
}
