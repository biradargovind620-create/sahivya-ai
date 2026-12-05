"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getLanguageMeta,
  getUiDictionary,
  isValidLanguageCode,
  type LanguageCode,
  type LanguageMeta,
  type UiTranslationKey,
} from "@/lib/languages";

export interface ClientUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  preferredLang: string;
  languageConfirmed: boolean;
  textScale: string;
  theme: string;
  highContrast: boolean;
  voiceAutoRead: boolean;
  consentAccepted: boolean;
  role: string;
}

export interface UserSummary {
  familyCount: number;
  activeRemindersCount: number;
  cabinetCount: number;
  expiredCount: number;
  expiringSoonCount: number;
}

export type TextScale = "normal" | "large" | "xlarge";
export type ThemeMode = "light" | "dark";

interface ToastItem {
  id: string;
  message: string;
  variant: "success" | "info" | "error" | "warning";
}

interface AppContextValue {
  user: ClientUser | null;
  summary: UserSummary | null;
  authLoading: boolean;
  lang: LanguageCode;
  langMeta: LanguageMeta;
  t: (key: UiTranslationKey) => string;
  theme: ThemeMode;
  textScale: TextScale;
  highContrast: boolean;
  voiceAutoRead: boolean;
  setLanguage: (code: LanguageCode, confirmFirstLaunch?: boolean) => Promise<void>;
  setTheme: (mode: ThemeMode) => Promise<void>;
  setTextScale: (scale: TextScale) => Promise<void>;
  setHighContrast: (enabled: boolean) => Promise<void>;
  setVoiceAutoRead: (enabled: boolean) => Promise<void>;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
  signInDemo: () => Promise<boolean>;
  showLanguageModal: boolean;
  setShowLanguageModal: (open: boolean) => void;
  isFirstLaunchPicker: boolean;
  showAuthModal: boolean;
  authModalTab: "login" | "register";
  openAuthModal: (tab?: "login" | "register") => void;
  closeAuthModal: () => void;
  showToast: (
    message: string,
    variant?: "success" | "info" | "error" | "warning"
  ) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LS_LANG = "medcheck_lang";
const LS_LANG_CONFIRMED = "medcheck_lang_confirmed";
const LS_THEME = "medcheck_theme";
const LS_SCALE = "medcheck_text_scale";
const LS_CONTRAST = "medcheck_high_contrast";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [summary, setSummary] = useState<UserSummary | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [lang, setLangState] = useState<LanguageCode>("en");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [textScale, setTextScaleState] = useState<TextScale>("large");
  const [highContrast, setHighContrastState] = useState(false);
  const [voiceAutoRead, setVoiceAutoReadState] = useState(false);

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [isFirstLaunchPicker, setIsFirstLaunchPicker] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "register">("login");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (
      message: string,
      variant: "success" | "info" | "error" | "warning" = "info"
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  // Sync HTML attributes whenever language, theme, textScale, or contrast changes
  useEffect(() => {
    const html = document.documentElement;
    const meta = getLanguageMeta(lang);
    html.lang = meta.code;
    html.dir = meta.dir;
    html.dataset.textScale = textScale;
    html.dataset.contrast = highContrast ? "high" : "normal";
    if (theme === "dark") {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [lang, theme, textScale, highContrast]);

  // Restore local preferences on mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LS_LANG);
      if (savedLang && isValidLanguageCode(savedLang)) {
        setLangState(savedLang);
      }
      const savedTheme = localStorage.getItem(LS_THEME);
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
      }
      const savedScale = localStorage.getItem(LS_SCALE);
      if (
        savedScale === "normal" ||
        savedScale === "large" ||
        savedScale === "xlarge"
      ) {
        setTextScaleState(savedScale);
      }
      const savedContrast = localStorage.getItem(LS_CONTRAST);
      if (savedContrast === "true") {
        setHighContrastState(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setSummary(null);
        return;
      }
      const data = (await res.json()) as {
        user: ClientUser | null;
        summary: UserSummary | null;
      };
      setUser(data.user);
      setSummary(data.summary);

      if (data.user) {
        if (isValidLanguageCode(data.user.preferredLang)) {
          setLangState(data.user.preferredLang);
          try {
            localStorage.setItem(LS_LANG, data.user.preferredLang);
            if (data.user.languageConfirmed) {
              localStorage.setItem(LS_LANG_CONFIRMED, "true");
            }
          } catch {
            // ignore
          }
        }
        if (data.user.theme === "dark" || data.user.theme === "light") {
          setThemeState(data.user.theme);
        }
        if (
          data.user.textScale === "normal" ||
          data.user.textScale === "large" ||
          data.user.textScale === "xlarge"
        ) {
          setTextScaleState(data.user.textScale);
        }
        setHighContrastState(Boolean(data.user.highContrast));
        setVoiceAutoReadState(Boolean(data.user.voiceAutoRead));
      } else {
        // Check if first launch language choice was made
        try {
          const confirmed = localStorage.getItem(LS_LANG_CONFIRMED);
          if (!confirmed) {
            setIsFirstLaunchPicker(true);
          }
        } catch {
          // ignore
        }
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const persistPref = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!user) return;
      try {
        const res = await fetch("/api/user/preferences", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { user: ClientUser };
          setUser(data.user);
        }
      } catch {
        // keep optimistic local update
      }
    },
    [user]
  );

  const setLanguage = useCallback(
    async (code: LanguageCode, confirmFirstLaunch = true) => {
      setLangState(code);
      try {
        localStorage.setItem(LS_LANG, code);
        if (confirmFirstLaunch) {
          localStorage.setItem(LS_LANG_CONFIRMED, "true");
        }
      } catch {
        // ignore
      }
      setIsFirstLaunchPicker(false);
      await persistPref({
        preferredLang: code,
        languageConfirmed: true,
      });
      const meta = getLanguageMeta(code);
      showToast(`${meta.nativeName} (${meta.englishName})`, "success");
    },
    [persistPref, showToast]
  );

  const setTheme = useCallback(
    async (mode: ThemeMode) => {
      setThemeState(mode);
      try {
        localStorage.setItem(LS_THEME, mode);
      } catch {
        // ignore
      }
      await persistPref({ theme: mode });
    },
    [persistPref]
  );

  const setTextScale = useCallback(
    async (scale: TextScale) => {
      setTextScaleState(scale);
      try {
        localStorage.setItem(LS_SCALE, scale);
      } catch {
        // ignore
      }
      await persistPref({ textScale: scale });
    },
    [persistPref]
  );

  const setHighContrast = useCallback(
    async (enabled: boolean) => {
      setHighContrastState(enabled);
      try {
        localStorage.setItem(LS_CONTRAST, String(enabled));
      } catch {
        // ignore
      }
      await persistPref({ highContrast: enabled });
    },
    [persistPref]
  );

  const setVoiceAutoRead = useCallback(
    async (enabled: boolean) => {
      setVoiceAutoReadState(enabled);
      await persistPref({ voiceAutoRead: enabled });
    },
    [persistPref]
  );

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setSummary(null);
    showToast("Signed out safely.", "info");
  }, [showToast]);

  const signInDemo = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        showToast("Could not open demo family account.", "error");
        return false;
      }
      await refreshUser();
      setShowAuthModal(false);
      showToast("Signed in as Asha Sharma (Demo Family)", "success");
      return true;
    } catch {
      showToast("Network error while signing in.", "error");
      return false;
    }
  }, [refreshUser, showToast]);

  const openAuthModal = useCallback((tab: "login" | "register" = "login") => {
    setAuthModalTab(tab);
    setShowAuthModal(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setShowAuthModal(false);
  }, []);

  const langMeta = useMemo(() => getLanguageMeta(lang), [lang]);
  const dict = useMemo(() => getUiDictionary(lang), [lang]);
  const t = useCallback((key: UiTranslationKey) => dict[key] ?? key, [dict]);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      summary,
      authLoading,
      lang,
      langMeta,
      t,
      theme,
      textScale,
      highContrast,
      voiceAutoRead,
      setLanguage,
      setTheme,
      setTextScale,
      setHighContrast,
      setVoiceAutoRead,
      refreshUser,
      signOut,
      signInDemo,
      showLanguageModal,
      setShowLanguageModal,
      isFirstLaunchPicker,
      showAuthModal,
      authModalTab,
      openAuthModal,
      closeAuthModal,
      showToast,
    }),
    [
      user,
      summary,
      authLoading,
      lang,
      langMeta,
      t,
      theme,
      textScale,
      highContrast,
      voiceAutoRead,
      setLanguage,
      setTheme,
      setTextScale,
      setHighContrast,
      setVoiceAutoRead,
      refreshUser,
      signOut,
      signInDemo,
      showLanguageModal,
      isFirstLaunchPicker,
      showAuthModal,
      authModalTab,
      openAuthModal,
      closeAuthModal,
      showToast,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {/* Accessible live toast notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-24 left-1/2 z-[100] flex w-[92vw] max-w-md -translate-x-1/2 flex-col gap-2 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl border ${
              toast.variant === "success"
                ? "bg-emerald-900 text-white border-emerald-700"
                : toast.variant === "error"
                ? "bg-red-800 text-white border-red-600"
                : toast.variant === "warning"
                ? "bg-amber-800 text-white border-amber-600"
                : "bg-slate-900 text-white border-slate-700"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
