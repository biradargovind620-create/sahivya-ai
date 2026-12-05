"use client";

import React from "react";
import {
  AlertOctagon,
  BadgeCheck,
  Cpu,
  Database,
  ExternalLink,
  Lock,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AudioReadButton } from "@/components/AudioReadButton";

const SAFETY_PRINCIPLES = [
  "MedCheck AI is strictly a medicine education & information app — NOT a doctor, pharmacy, or diagnostic tool.",
  "It NEVER diagnoses diseases, NEVER prescribes medicines, and NEVER invents personal dosage instructions.",
  "It NEVER recommends starting, stopping, or changing any prescribed treatment.",
  "If a photographed medicine label is blurry or low-confidence, the scanner refuses to guess and asks for a clearer photo.",
  "Every scanned medicine requires explicit human confirmation against the physical strip before details are displayed.",
  "Interaction checks NEVER claim a combination is 100% safe — missing entries always trigger an incomplete-evidence reminder to ask a doctor or pharmacist.",
  "Verified reference facts are clearly labeled separately from AI-assisted simplified explanations.",
  "For children, pregnancy, breastfeeding, allergies, or serious conditions, users are directed to a qualified healthcare professional.",
  "Sensitive family health notes (allergies, conditions, caregiver notes) are encrypted with AES-256-GCM and stored only with explicit user consent.",
];

const DATA_SOURCES = [
  {
    name: "NLEM India 2022 (National List of Essential Medicines)",
    org: "Ministry of Health & Family Welfare, Government of India",
    url: "https://cdsco.gov.in/",
  },
  {
    name: "CDSCO (Central Drugs Standard Control Organization)",
    org: "Indian Schedule H / H1 regulatory labeling standards",
    url: "https://cdsco.gov.in/",
  },
  {
    name: "PMBJP Jan Aushadhi Kendra Generic Index",
    org: "Pharmaceuticals & Medical Devices Bureau of India",
    url: "https://janaushadhi.gov.in/",
  },
  {
    name: "WHO Model Lists of Essential Medicines & AWaRe Book",
    org: "World Health Organization",
    url: "https://www.who.int/groups/expert-committee-on-selection-and-use-of-essential-medicines",
  },
  {
    name: "MedlinePlus Drug Information",
    org: "U.S. National Library of Medicine (Public Educational Resource)",
    url: "https://medlineplus.gov/druginformation.html",
  },
  {
    name: "U.S. openFDA Official Drug Labeling API (Optional Live Lookup)",
    org: "Free public government API — zero API key or paid fee required",
    url: "https://open.fda.gov/apis/drug/label/",
  },
];

export default function SafetyPage() {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Medical Safety — Highest Priority</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("safetySources")} &amp; Transparency
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            How MedCheck AI protects patients, verifies information, keeps data
            private, and stays free with open-source technology.
          </p>
        </div>
        <AudioReadButton
          text={`MedCheck AI Medical Safety Charter. ${SAFETY_PRINCIPLES.slice(0, 5).join(" ")}`}
          id="safety-charter-audio"
          size="md"
        />
      </div>

      {/* Emergency Helplines India */}
      <section className="rounded-3xl border-2 border-red-400 bg-red-50 p-5 text-red-950 sm:p-6 dark:border-red-800 dark:bg-red-950/50 dark:text-red-50">
        <div className="flex items-center gap-2 text-lg font-extrabold text-red-800 dark:text-red-300">
          <AlertOctagon className="h-6 w-6" />
          <span>India Emergency Helplines (24×7)</span>
        </div>
        <p className="mt-1 text-sm">
          For possible overdose, severe allergic reaction (swelling of face or
          throat), breathing trouble, chest pain, poisoning, or unconsciousness —{" "}
          <strong>NEVER wait to chat with AI</strong>. Call immediately:
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <a
            href="tel:108"
            className="flex items-center justify-between rounded-2xl bg-red-700 px-4 py-3.5 text-white hover:bg-red-800"
          >
            <div>
              <div className="text-xl font-extrabold">108</div>
              <div className="text-xs opacity-90">Medical Ambulance</div>
            </div>
            <PhoneCall className="h-5 w-5" />
          </a>
          <a
            href="tel:112"
            className="flex items-center justify-between rounded-2xl border-2 border-red-700 bg-white px-4 py-3.5 text-red-900 hover:bg-red-100 dark:bg-red-950 dark:text-red-100"
          >
            <div>
              <div className="text-xl font-extrabold">112</div>
              <div className="text-xs opacity-80">National Emergency</div>
            </div>
            <PhoneCall className="h-5 w-5" />
          </a>
          <a
            href="tel:14416"
            className="flex items-center justify-between rounded-2xl border-2 border-red-300 bg-white px-4 py-3.5 text-red-900 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-100"
          >
            <div>
              <div className="text-xl font-extrabold">14416</div>
              <div className="text-xs opacity-80">Tele-MANAS Crisis</div>
            </div>
            <PhoneCall className="h-5 w-5" />
          </a>
        </div>
      </section>

      {/* Core Safety Rules */}
      <section className="card-elevated rounded-3xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <BadgeCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
          <span>Our Non-Negotiable Safety Commitments</span>
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm sm:text-base">
          {SAFETY_PRINCIPLES.map((rule, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                ✓
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Verified Sources */}
      <section className="card-elevated rounded-3xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Database className="h-5 w-5 text-blue-700 dark:text-blue-300" />
          <span>Verified Public Reference Sources</span>
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Last curated catalog verification: <strong>2025-02-15</strong>. An
          offline/local catalog can never guarantee real-time regulatory label
          updates — always inspect the physical medicine strip and consult a
          licensed pharmacist.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DATA_SOURCES.map((src) => (
            <a
              key={src.name}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition hover:border-teal-500"
            >
              <div>
                <div className="font-extrabold text-[var(--text-primary)]">
                  {src.name}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {src.org}
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300">
                <span>Visit official source</span>
                <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Free & Open-Source Technology + Cost Honesty */}
      <section className="card-elevated rounded-3xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Cpu className="h-5 w-5 text-indigo-700 dark:text-indigo-300" />
          <span>Technology, Privacy &amp; Honest API Limitations</span>
        </h2>
        <div className="mt-3 space-y-3 text-sm text-[var(--text-secondary)]">
          <p>
            <strong className="text-[var(--text-primary)]">
              100% Free &amp; Open-Source Default:
            </strong>{" "}
            Built with Next.js, PostgreSQL, Drizzle ORM,{" "}
            <strong>Tesseract.js</strong> (free on-device camera OCR),{" "}
            <strong>Web Speech API</strong> (free browser STT/TTS), Noto Indic
            web fonts for all 22 scheduled Indian languages, and public{" "}
            <strong>U.S. openFDA</strong> API fallback.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">
              Optional Paid LLM / Translation Enhancement:
            </strong>{" "}
            Currently running our deterministic, zero-cost grounded knowledge
            assistant without any paid external API fees. Full verified human
            translations are included for all 22 UI scripts and core medicines;
            remaining clinical paragraphs display simple verified English to
            avoid inaccurate machine-translation risks. Administrators may
            optionally attach an{" "}
            <code className="rounded bg-[var(--bg-surface-soft)] px-1.5 py-0.5 text-xs">
              OPENAI_API_KEY
            </code>{" "}
            or Indian Bhashini translation API for broader multilingual phrasing.
          </p>
          <p className="flex items-start gap-2 rounded-2xl bg-[var(--bg-canvas)] p-3.5 text-xs">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <span>
              <strong>Data Security:</strong> Passwords are hashed using bcrypt
              (12 rounds). Session cookies use opaque CSPRNG tokens hashed with
              SHA-256 (`HttpOnly`, `SameSite=Lax`). Family allergies, chronic
              conditions, and caregiver notes are encrypted at rest using
              AES-256-GCM.
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
