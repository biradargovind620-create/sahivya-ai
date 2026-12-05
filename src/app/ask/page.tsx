"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowRight,
  BadgeCheck,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { useSpeechRecognition } from "@/lib/use-speech";
import { AudioReadButton } from "@/components/AudioReadButton";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  languageCode: string;
  isEmergency: boolean;
  isAiGenerated: boolean;
  referencedMedicineSlug: string | null;
  verifiedSourceLabel: string | null;
  createdAt?: string;
}

const STARTER_PROMPTS = [
  "What is the difference between generic and brand names?",
  "What does the red line or Rx mean on a strip?",
  "Tell me about Dolo-650 / Paracetamol in simple words",
  "What does SR or Gastro-resistant mean?",
  "What are the side effects of Cetirizine?",
  "How should I dispose of expired medicines?",
];

// Safe inline markdown formatter (bold + italic + line breaks, no innerHTML!)
function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed sm:text-base">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;
        if (line.trim() === "---") {
          return (
            <hr
              key={idx}
              className="my-2 border-[var(--border-subtle)] opacity-70"
            />
          );
        }
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
        return (
          <p key={idx}>
            {parts.map((part, pIdx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={pIdx} className="font-extrabold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("*") && part.endsWith("*")) {
                return (
                  <em key={pIdx} className="italic">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              if (part.startsWith("`") && part.endsWith("`")) {
                return (
                  <code
                    key={pIdx}
                    className="rounded bg-black/10 px-1 py-0.5 font-mono text-xs dark:bg-white/15"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function AskAiPage() {
  const { user, lang, langMeta, t, showToast } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(0);

  const { startListening, stopListening, isListening, sttSupported, sttError } =
    useSpeechRecognition();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const r = await fetch("/api/ai/ask");
        const data = (await r.json()) as { messages?: ChatMessage[] };
        if (active) setMessages(data.messages ?? []);
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendQuestion = async (textToSend: string) => {
    const cleaned = textToSend.trim();
    if (!cleaned || sending) return;
    setInput("");
    setSending(true);

    seqRef.current += 1;
    const optimisticId = `temp-${seqRef.current}`;
    setMessages((prev) => [
      ...prev,
      {
        id: optimisticId,
        role: "user",
        content: cleaned,
        languageCode: lang,
        isEmergency: false,
        isAiGenerated: false,
        referencedMedicineSlug: null,
        verifiedSourceLabel: null,
      },
    ]);

    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleaned, lang }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as {
        userMessage: ChatMessage;
        assistantMessage: ChatMessage;
      };
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticId),
        data.userMessage,
        data.assistantMessage,
      ]);
    } catch {
      showToast("Could not get a response. Please try again.", "error");
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    await fetch("/api/ai/ask", { method: "DELETE" }).catch(() => {});
    setMessages([]);
    showToast("Chat history cleared.", "info");
  };

  const handleMic = () => {
    if (isListening) {
      stopListening();
      return;
    }
    startListening(lang, (transcript) => {
      setInput(transcript);
    });
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      {/* Header Card */}
      <section className="card-elevated flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3.5">
          <img
            src="/images/ai-companion.png"
            alt="MedCheck AI Companion"
            className="h-14 w-14 shrink-0 rounded-2xl border border-[var(--border-subtle)] object-cover"
          />
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h1 className="text-xl font-extrabold sm:text-2xl">
                {t("askAi")}
              </h1>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">
                {langMeta.nativeName}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              Friendly medicine label explainer — never diagnoses, never
              prescribes doses. Grounded in verified sources.
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClearChat}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-bold text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t("clearChat")}</span>
          </button>
        )}
      </section>

      {/* Emergency notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-2.5 text-xs font-semibold text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
        <span>{t("emergencyUrgent")}</span>
        <div className="flex gap-2">
          <a
            href="tel:108"
            className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1 font-extrabold text-white"
          >
            <PhoneCall className="h-3 w-3" /> 108
          </a>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1 font-extrabold text-red-800"
          >
            <PhoneCall className="h-3 w-3" /> 112
          </a>
        </div>
      </div>

      {/* Chat Conversation Stream */}
      <div className="card-elevated flex min-h-[380px] flex-col gap-4 rounded-3xl p-4 sm:p-6">
        {loading ? (
          <div className="space-y-3 py-8">
            <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-[var(--bg-surface-soft)]" />
            <div className="ml-auto h-12 w-1/2 animate-pulse rounded-2xl bg-teal-100/60 dark:bg-teal-950/50" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Voice &amp; Text · Free Open-Source Mode</span>
            </div>
            <h2 className="mt-3 text-xl font-extrabold">
              {langMeta.sampleGreeting}! Ask me about any medicine label.
            </h2>
            <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
              Tap one of the simple questions below, press the microphone to
              speak, or type in your own words.
            </p>
            <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  className="tap-target rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-left text-sm font-semibold text-[var(--text-primary)] hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              if (isUser) {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-3xl rounded-br-md bg-teal-700 px-4 py-3 text-sm font-medium text-white shadow-xs sm:text-base dark:bg-teal-500 dark:text-slate-950">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex justify-start">
                  <div
                    className={`w-full max-w-[92%] rounded-3xl rounded-bl-md border p-4 shadow-xs sm:p-5 ${
                      msg.isEmergency
                        ? "border-2 border-red-500 bg-red-50 text-red-950 dark:border-red-600 dark:bg-red-950/70 dark:text-red-50"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                    }`}
                  >
                    {/* Label separating AI explanation vs Emergency protocol vs Verified data */}
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      {msg.isEmergency ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-700 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                          <AlertOctagon className="h-3.5 w-3.5" />
                          <span>URGENT EMERGENCY ALERT</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">
                          <Sparkles className="h-3 w-3" />
                          <span>{t("aiExplanationBadge")}</span>
                        </span>
                      )}
                      <AudioReadButton
                        text={msg.content}
                        id={`chat-${msg.id}`}
                        size="sm"
                      />
                    </div>

                    <FormattedText text={msg.content} />

                    {msg.isEmergency && (
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <a
                          href="tel:108"
                          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-red-700 px-5 text-sm font-extrabold text-white hover:bg-red-800"
                        >
                          <PhoneCall className="h-4.5 w-4.5" />
                          <span>Call 108 (Ambulance)</span>
                        </a>
                        <a
                          href="tel:112"
                          className="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-red-700 bg-white px-5 text-sm font-extrabold text-red-800 hover:bg-red-100"
                        >
                          <PhoneCall className="h-4.5 w-4.5" />
                          <span>Call 112 (Emergency)</span>
                        </a>
                      </div>
                    )}

                    {msg.referencedMedicineSlug && (
                      <div className="mt-3">
                        <Link
                          href={`/medicines/${msg.referencedMedicineSlug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950"
                        >
                          <BadgeCheck className="h-4 w-4" />
                          <span>Open Verified 10-Section Medicine Card</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}

                    {msg.verifiedSourceLabel && (
                      <div className="mt-3 border-t border-[var(--border-subtle)] pt-2 text-[11px] font-medium text-[var(--text-secondary)]">
                        <strong>{t("sourceLabel")}:</strong>{" "}
                        {msg.verifiedSourceLabel}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-3xl rounded-bl-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)]">
                  Checking verified references...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}

        {/* Quick suggestions strip when conversation already has messages */}
        {messages.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto border-t border-[var(--border-subtle)] pt-3 no-scrollbar">
            {STARTER_PROMPTS.slice(0, 4).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendQuestion(p)}
                className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-soft)]"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex gap-2 border-t border-[var(--border-subtle)] pt-3"
        >
          <button
            type="button"
            onClick={handleMic}
            aria-label={isListening ? t("listening") : t("speakNow")}
            className={`tap-target flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition ${
              isListening
                ? "animate-pulse bg-red-600 text-white"
                : sttSupported
                ? "bg-indigo-100 text-indigo-900 hover:bg-indigo-200 dark:bg-indigo-950 dark:text-indigo-200"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
            }`}
          >
            {isListening ? (
              <MicOff className="h-6 w-6" />
            ) : (
              <Mic className="h-6 w-6" />
            )}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("askPlaceholder")}
            aria-label="Ask MedCheck AI a medicine question"
            className="h-14 flex-1 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-indigo-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="tap-target flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-indigo-700 px-5 text-sm font-extrabold text-white hover:bg-indigo-800 disabled:opacity-50 dark:bg-indigo-400 dark:text-slate-950"
          >
            <Send className="h-4.5 w-4.5" />
            <span className="hidden sm:inline">{t("send")}</span>
          </button>
        </form>

        {sttError && (
          <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
            {sttError}
          </p>
        )}
        {!sttSupported && (
          <p className="text-[11px] text-[var(--text-secondary)]">
            {t("voiceUnavailableNote")}
          </p>
        )}
      </div>
    </div>
  );
}
