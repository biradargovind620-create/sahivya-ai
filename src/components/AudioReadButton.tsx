"use client";

import React from "react";
import { Square, Volume2, VolumeX } from "lucide-react";
import { useSpeechSynthesis } from "@/lib/use-speech";
import { useApp } from "./AppProvider";

interface AudioReadButtonProps {
  text: string;
  id?: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function AudioReadButton({
  text,
  id = "read",
  label,
  size = "md",
  className = "",
}: AudioReadButtonProps) {
  const { lang, t, showToast } = useApp();
  const { speak, stop, isSpeaking, activeId, voiceSupported, fallbackUsed } =
    useSpeechSynthesis();

  const playingThis = isSpeaking && activeId === id;

  const sizeClass =
    size === "sm"
      ? "h-9 px-3 text-xs gap-1.5 rounded-xl"
      : size === "lg"
      ? "h-13 px-5 text-base gap-2.5 rounded-2xl"
      : "h-11 px-4 text-sm gap-2 rounded-xl";

  const handleClick = () => {
    if (!voiceSupported) {
      showToast(t("voiceUnavailableNote"), "info");
      return;
    }
    if (playingThis) {
      stop();
      return;
    }
    speak(text, lang, id);
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={playingThis}
        className={`tap-target inline-flex items-center justify-center font-bold transition ${sizeClass} ${
          playingThis
            ? "bg-amber-600 text-white shadow-sm hover:bg-amber-700"
            : voiceSupported
            ? "bg-teal-50 text-teal-900 border border-teal-200 hover:bg-teal-100 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-800 dark:hover:bg-teal-900/70"
            : "bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
        } ${className}`}
      >
        {playingThis ? (
          <>
            <Square className="h-4 w-4 fill-current" />
            <span>{t("stopAudio")}</span>
          </>
        ) : voiceSupported ? (
          <>
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>{label ?? t("listenAloud")}</span>
          </>
        ) : (
          <>
            <VolumeX className="h-4 w-4 shrink-0" />
            <span>Text Mode</span>
          </>
        )}
      </button>
      {playingThis && fallbackUsed && (
        <span className="text-[11px] text-amber-700 dark:text-amber-300">
          Using device fallback voice — clear text shown alongside.
        </span>
      )}
    </div>
  );
}
