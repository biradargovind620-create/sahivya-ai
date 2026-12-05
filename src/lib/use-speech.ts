"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getLanguageMeta } from "./languages";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [fallbackUsed, setFallbackUsed] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setVoiceSupported(true);
      // Warm up voices list on Chromium/Android WebView
      window.speechSynthesis.getVoices();
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveId(null);
  }, []);

  const speak = useCallback(
    (text: string, langCode: string, id = "default") => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVoiceSupported(false);
        return false;
      }

      if (isSpeaking && activeId === id) {
        stop();
        return true;
      }

      window.speechSynthesis.cancel();
      const cleaned = text
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .replace(/`/g, "")
        .replace(/🚨/g, "Urgent alert. ")
        .replace(/•/g, ". ")
        .trim();

      const meta = getLanguageMeta(langCode);
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.rate = 0.92; // gentle pace for senior citizens
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      let selectedVoice: SpeechSynthesisVoice | undefined;
      let isExact = false;

      if (voices.length > 0) {
        for (let i = 0; i < meta.fallbackSpeechLocales.length; i++) {
          const loc = meta.fallbackSpeechLocales[i].toLowerCase();
          const prefix = loc.split("-")[0];
          const found =
            voices.find((v) => v.lang.toLowerCase() === loc) ||
            voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ||
            voices.find((v) => v.lang.toLowerCase() === prefix);
          if (found) {
            selectedVoice = found;
            isExact = i === 0;
            break;
          }
        }
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
        setFallbackUsed(!isExact);
      } else {
        utterance.lang = meta.speechLocale;
        setFallbackUsed(meta.code !== "en");
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setActiveId(id);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setActiveId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveId(null);
      };

      window.speechSynthesis.speak(utterance);
      return true;
    },
    [activeId, isSpeaking, stop]
  );

  return { speak, stop, isSpeaking, activeId, voiceSupported, fallbackUsed };
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [sttSupported, setSttSupported] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      setSttSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    }
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (langCode: string, onTranscript: (text: string) => void) => {
      setSttError(null);
      if (typeof window === "undefined") return;
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!Ctor) {
        setSttError(
          "Voice input is not supported in this browser. Please type your question instead."
        );
        return;
      }

      try {
        const rec = new Ctor();
        const meta = getLanguageMeta(langCode);
        rec.lang = meta.speechLocale;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.continuous = false;

        rec.onresult = (event) => {
          let full = "";
          for (let i = 0; i < event.results.length; i++) {
            full += event.results[i][0]?.transcript ?? "";
          }
          if (full.trim()) {
            onTranscript(full.trim());
          }
        };

        rec.onerror = (ev) => {
          setIsListening(false);
          if (ev.error === "not-allowed") {
            setSttError(
              "Microphone permission was blocked. Please allow microphone access or type below."
            );
          } else if (ev.error === "no-speech") {
            setSttError("No speech detected. Tap the microphone and speak clearly.");
          } else {
            setSttError(
              "Voice input had trouble with this language on your browser. You can always type cleanly below."
            );
          }
        };

        rec.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = rec;
        setIsListening(true);
        rec.start();
      } catch {
        setIsListening(false);
        setSttError("Could not start microphone. Please use the text box below.");
      }
    },
    []
  );

  return { startListening, stopListening, isListening, sttSupported, sttError };
}
