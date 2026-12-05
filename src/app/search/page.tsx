"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ExternalLink,
  Globe,
  Mic,
  MicOff,
  Pill,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useSpeechRecognition } from "@/lib/use-speech";
import type { LocalizedMedicine } from "@/lib/medicine-localize";

interface ExternalFdaSummary {
  brandName: string;
  genericName: string;
  manufacturer: string;
  purpose: string;
  warnings: string;
  sourceName: string;
  sourceUrl: string;
  lastUpdated: string;
}

const POPULAR_SEARCHES = [
  "Dolo-650",
  "Paracetamol",
  "Pan-40",
  "ORS",
  "Metformin",
  "Amlodipine",
  "Cetirizine",
  "Amoxicillin",
  "Vitamin D3",
];

export default function SearchMedicinePage() {
  const { lang, t } = useApp();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "otc" | "rx" | "essential">("all");
  const [results, setResults] = useState<LocalizedMedicine[]>([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [fdaResults, setFdaResults] = useState<ExternalFdaSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingFda, setLoadingFda] = useState(false);
  const [fdaSearched, setFdaSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { startListening, stopListening, isListening, sttSupported, sttError } =
    useSpeechRecognition();

  const fetchCatalog = useCallback(
    async (q: string, f: string, language: string) => {
      setLoading(true);
      setError(null);
      setFdaResults([]);
      setFdaSearched(false);
      try {
        const params = new URLSearchParams({
          q,
          filter: f,
          lang: language,
        });
        const res = await fetch(`/api/medicines?${params.toString()}`);
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as {
          medicines: LocalizedMedicine[];
          catalogTotal: number;
        };
        setResults(data.medicines);
        setCatalogTotal(data.catalogTotal);
      } catch {
        setError("Could not load medicine catalog. Please check your connection.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog(query, filter, lang);
    }, 180);
    return () => clearTimeout(timer);
  }, [query, filter, lang, fetchCatalog]);

  const handleOpenFdaLookup = async () => {
    if (query.trim().length < 3) return;
    setLoadingFda(true);
    setFdaSearched(true);
    try {
      const params = new URLSearchParams({
        q: query.trim(),
        filter: "all",
        lang,
        openfda: "1",
      });
      const res = await fetch(`/api/medicines?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          externalFdaResults?: ExternalFdaSummary[];
        };
        setFdaResults(data.externalFdaResults ?? []);
      }
    } catch {
      setFdaResults([]);
    } finally {
      setLoadingFda(false);
    }
  };

  const handleVoiceSearch = () => {
    if (isListening) {
      stopListening();
      return;
    }
    startListening(lang, (transcript) => {
      setQuery(transcript);
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <BadgeCheck className="h-3.5 w-3.5" />
            <span>{t("verifiedInfoBadge")} · NLEM India / CDSCO / WHO</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("searchMedicine")}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t("searchMedicineSub")} — {catalogTotal || 18} verified common Indian
            medicines cached for fast low-data access.
          </p>
        </div>
        <Link
          href="/scan"
          className="tap-target inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-4 text-sm font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
        >
          <span>Prefer camera? {t("scanMedicine")}</span>
        </Link>
      </div>

      {/* Large Search Bar + Voice Button */}
      <div className="card-elevated rounded-3xl p-4 sm:p-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label="Search medicine by name or brand"
              className="h-14 w-full rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-12 pr-11 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-teal-600 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label={isListening ? t("listening") : t("speakNow")}
            className={`tap-target flex h-14 shrink-0 items-center gap-2 rounded-2xl px-4 text-sm font-bold transition sm:px-5 ${
              isListening
                ? "animate-pulse bg-red-600 text-white"
                : sttSupported
                ? "bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-5 w-5" />
                <span className="hidden sm:inline">{t("listening")}</span>
              </>
            ) : (
              <>
                <Mic className="h-5 w-5" />
                <span className="hidden sm:inline">{t("speakNow")}</span>
              </>
            )}
          </button>
        </div>

        {sttError && (
          <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-300">
            {sttError}
          </p>
        )}

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: t("allFilter") },
              { id: "otc", label: t("otcFilter") },
              { id: "rx", label: t("rxFilter") },
              { id: "essential", label: t("essentialFilter") },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`tap-target h-10 rounded-full border px-4 text-xs font-bold transition sm:text-sm ${
                filter === f.id
                  ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Popular quick chips */}
        {!query && (
          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <span className="shrink-0 text-xs font-semibold text-[var(--text-secondary)]">
              Common:
            </span>
            {POPULAR_SEARCHES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="shrink-0 rounded-xl bg-[var(--bg-surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-teal-100 hover:text-teal-900 dark:hover:bg-teal-950 dark:hover:text-teal-200"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results State */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="card-elevated h-44 animate-pulse rounded-3xl p-5"
            >
              <div className="h-5 w-2/3 rounded-lg bg-[var(--bg-surface-soft)]" />
              <div className="mt-3 h-4 w-1/2 rounded-lg bg-[var(--bg-surface-soft)]" />
              <div className="mt-5 h-12 w-full rounded-xl bg-[var(--bg-surface-soft)]" />
            </div>
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {results.map((med) => {
            const isOtc = med.prescriptionStatus === "OTC";
            const isH1 = med.prescriptionStatus === "RX_SCHEDULE_H1";
            return (
              <Link
                key={med.id}
                href={`/medicines/${med.slug}`}
                className="tap-target card-elevated group flex flex-col justify-between rounded-3xl p-5 transition hover:border-teal-600 dark:hover:border-teal-400"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                        isOtc
                          ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : isH1
                          ? "bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/70 dark:text-red-200 dark:border-red-800"
                          : "bg-amber-50 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200"
                      }`}
                    >
                      {isOtc
                        ? t("otcBadge")
                        : isH1
                        ? t("rxH1")
                        : t("rxOnly")}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-surface-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--text-primary)]">
                      {med.strength}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                      <Pill className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-extrabold leading-snug text-[var(--text-primary)] group-hover:text-teal-800 dark:group-hover:text-teal-300">
                        {med.genericName}
                      </h2>
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                        {med.drugClass}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {med.whatIsIt}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {med.brandNames.slice(0, 3).map((b) => (
                      <span
                        key={b}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)]"
                      >
                        {b}
                      </span>
                    ))}
                    {med.janAushadhiAvailable && (
                      <span className="rounded-lg bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        Jan Aushadhi
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                  <span>
                    {t("lastVerifiedLabel")}: {med.lastVerifiedDate}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-teal-800 dark:text-teal-300">
                    <span>10-point guide</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="card-elevated rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="mt-3 text-xl font-extrabold text-[var(--text-primary)]">
            {t("noResultsTitle")}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            {t("noResultsSub")} We never show guessed or fake medicine cards.
          </p>

          {query.trim().length >= 3 && (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleOpenFdaLookup}
                disabled={loadingFda}
                className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-700 px-5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                <Globe className="h-4 w-4" />
                <span>
                  {loadingFda
                    ? "Checking official openFDA..."
                    : `Search free U.S. openFDA API for "${query.trim()}"`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="tap-target inline-flex h-12 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] px-5 text-sm font-bold"
              >
                Show all verified Indian medicines
              </button>
            </div>
          )}
        </div>
      )}

      {/* Optional live openFDA external public lookup button when user searched something specific */}
      {query.trim().length >= 3 && results.length > 0 && !fdaSearched && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <span>
              Want to also cross-check public U.S. FDA official drug labels
              (free API, requires internet)?
            </span>
          </div>
          <button
            type="button"
            onClick={handleOpenFdaLookup}
            disabled={loadingFda}
            className="h-10 rounded-xl border border-blue-200 bg-blue-50 px-4 text-xs font-bold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200"
          >
            {loadingFda ? "Checking..." : "Check openFDA Label"}
          </button>
        </div>
      )}

      {/* Render live openFDA public results if returned */}
      {fdaSearched && !loadingFda && (
        <section className="space-y-3 rounded-3xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900 dark:bg-blue-950/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-blue-950 dark:text-blue-100">
              Live External Lookup: U.S. openFDA Official Drug Labeling API
            </h3>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              Free Public API · External
            </span>
          </div>
          <p className="text-xs text-blue-900/80 dark:text-blue-200/80">
            Note: U.S. product strengths and brand names may differ from Indian
            CDSCO labels. Always confirm with an Indian pharmacist or doctor.
          </p>
          {fdaResults.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              No matching public U.S. openFDA label returned (or external internet
              access is restricted in this network). Try searching the generic
              ingredient printed on your strip or ask a licensed pharmacist.
            </p>
          ) : (
            <div className="space-y-3">
              {fdaResults.map((item, idx) => (
                <div
                  key={`${item.brandName}-${idx}`}
                  className="rounded-2xl border border-blue-200 bg-[var(--bg-surface)] p-4 dark:border-blue-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-[var(--text-primary)]">
                      {item.genericName} ({item.brandName})
                    </div>
                    <span className="text-xs text-[var(--text-secondary)]">
                      Updated: {item.lastUpdated}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Labeler: {item.manufacturer}
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-primary)]">
                    <strong>Label Purpose:</strong> {item.purpose}
                    {item.purpose.length >= 320 ? "..." : ""}
                  </p>
                  <p className="mt-1.5 text-xs text-amber-800 dark:text-amber-200">
                    <strong>Warnings excerpt:</strong> {item.warnings}
                    {item.warnings.length >= 320 ? "..." : ""}
                  </p>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-700 underline dark:text-blue-300"
                  >
                    <span>{item.sourceName}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
