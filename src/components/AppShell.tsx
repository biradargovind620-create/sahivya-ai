"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlarmClock,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Camera,
  ChevronDown,
  GitCompareArrows,
  Globe,
  Home,
  LogIn,
  LogOut,
  Menu,
  MessageSquareHeart,
  Moon,
  PhoneCall,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { LanguagePickerModal } from "./LanguagePickerModal";
import { AuthModal } from "./AuthModal";

function BrandLogo({ compact = false }: { compact?: boolean }) {
  const { t } = useApp();
  return (
    <Link href="/" className="flex items-center gap-2.5 focus:outline-none">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm dark:bg-teal-400 dark:text-slate-950">
        <svg
          viewBox="0 0 28 28"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M14 2.5L4.5 6.5V13.3C4.5 19.4 8.55 24.9 14 26.5C19.45 24.9 23.5 19.4 23.5 13.3V6.5L14 2.5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 14.3L12.6 17.3L18.6 11.2"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="truncate text-lg font-extrabold leading-tight tracking-tight text-[var(--text-primary)]">
            {t("appName")}
          </div>
          <div className="truncate text-[11px] font-semibold text-teal-700 dark:text-teal-300">
            22 Indian Languages
          </div>
        </div>
      )}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    summary,
    langMeta,
    t,
    theme,
    setTheme,
    setShowLanguageModal,
    openAuthModal,
    signOut,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHome = pathname === "/";
  const expiryAlertCount =
    (summary?.expiredCount ?? 0) + (summary?.expiringSoonCount ?? 0);

  const coreNav = [
    { href: "/", label: t("home"), icon: Home },
    { href: "/scan", label: t("scanMedicine"), icon: Camera },
    { href: "/search", label: t("searchMedicine"), icon: Search },
    { href: "/ask", label: t("askAi"), icon: MessageSquareHeart },
    {
      href: "/reminders",
      label: t("medicineReminder"),
      icon: AlarmClock,
      badge: summary?.activeRemindersCount
        ? String(summary.activeRemindersCount)
        : undefined,
      badgeVariant: "teal" as const,
    },
  ];

  const moreNav = [
    {
      href: "/interactions",
      label: t("interactionChecker"),
      icon: GitCompareArrows,
    },
    {
      href: "/expiry",
      label: t("expiryChecker"),
      icon: CalendarClock,
      badge: expiryAlertCount > 0 ? String(expiryAlertCount) : undefined,
      badgeVariant:
        (summary?.expiredCount ?? 0) > 0
          ? ("danger" as const)
          : ("amber" as const),
    },
    {
      href: "/family",
      label: t("familyProfiles"),
      icon: Users,
      badge: summary?.familyCount ? String(summary.familyCount) : undefined,
      badgeVariant: "neutral" as const,
    },
    { href: "/safety", label: t("safetySources"), icon: ShieldCheck },
    { href: "/settings", label: t("settings"), icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      <div>
        <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          {t("coreTools")}
        </div>
        <nav className="space-y-1" aria-label="Main navigation">
          {coreNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`tap-target flex min-h-12 items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-teal-700 text-white shadow-xs dark:bg-teal-400 dark:text-slate-950"
                    : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                      active
                        ? "bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950"
                        : "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div>
        <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          {t("moreTools")}
        </div>
        <nav className="space-y-1" aria-label="Additional care tools">
          {moreNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`tap-target flex min-h-12 items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-teal-700 text-white shadow-xs dark:bg-teal-400 dark:text-slate-950"
                    : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                      active
                        ? "bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950"
                        : item.badgeVariant === "danger"
                        ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
                        : item.badgeVariant === "amber"
                        ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                        : "bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Emergency Card */}
      <div className="mt-auto rounded-2xl border border-red-200 bg-red-50/90 p-3.5 dark:border-red-900/70 dark:bg-red-950/40">
        <div className="flex items-center gap-2 text-xs font-extrabold text-red-800 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>India Emergency</span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-red-900/80 dark:text-red-200/80">
          Overdose, breathing trouble, chest pain, or severe allergy:
        </p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <a
            href="tel:108"
            className="flex h-9 items-center justify-center gap-1 rounded-xl bg-red-700 text-xs font-extrabold text-white hover:bg-red-800"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>108</span>
          </a>
          <a
            href="tel:112"
            className="flex h-9 items-center justify-center gap-1 rounded-xl border border-red-300 bg-white text-xs font-extrabold text-red-800 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>112</span>
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Compact persistent emergency top micro-bar */}
      <div className="border-b border-red-200/80 bg-red-50 px-3 py-1.5 text-center text-xs font-semibold text-red-900 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
          <span className="hidden sm:inline text-red-900/85 dark:text-red-200/85">
            {t("safetyNoticeShort")}
          </span>
          <a
            href="tel:108"
            className="inline-flex items-center gap-1 font-extrabold text-red-700 underline decoration-red-400 underline-offset-2 hover:text-red-900 dark:text-red-300"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>{t("emergencyCall")}</span>
          </a>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Desktop Persistent Sidebar */}
        <aside className="hidden w-[276px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:flex">
          <div className="flex h-18 items-center border-b border-[var(--border-subtle)] px-5">
            <BrandLogo />
          </div>
          {renderNavLinks()}
          <div className="border-t border-[var(--border-subtle)] p-3.5">
            {user ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface-soft)] p-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white dark:bg-teal-400 dark:text-slate-950">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {user.fullName}
                    </div>
                    <div className="truncate text-[11px] text-[var(--text-secondary)]">
                      {user.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  title={t("signOut")}
                  aria-label={t("signOut")}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950/60"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="tap-target flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-teal-700 bg-teal-50/70 px-4 text-sm font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200"
              >
                <LogIn className="h-4 w-4" />
                <span>
                  {t("signIn")} / {t("tryDemo")}
                </span>
              </button>
            )}
          </div>
        </aside>

        {/* Mobile Slide-out Drawer */}
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative z-10 flex w-[84vw] max-w-xs flex-col bg-[var(--bg-surface)] shadow-2xl">
              <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavLinks(() => setDrawerOpen(false))}
              <div className="border-t border-[var(--border-subtle)] p-3">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      signOut();
                    }}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 text-sm font-bold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>
                      {t("signOut")} ({user.fullName})
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openAuthModal("login");
                    }}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-bold text-white"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{t("signIn")} / Demo</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 backdrop-blur-md sm:h-18 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {!isHome ? (
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="tap-target inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span>{t("back")}</span>
                </button>
              ) : (
                <div className="lg:hidden">
                  <BrandLogo compact={false} />
                </div>
              )}

              {isHome && (
                <div className="hidden lg:block">
                  <p className="text-sm font-semibold text-[var(--text-secondary)]">
                    {langMeta.sampleGreeting}
                    {user ? `, ${user.fullName.split(" ")[0]}` : ""} ·{" "}
                    <span className="text-teal-700 dark:text-teal-300">
                      {t("tagline")}
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {/* Single-tap 22-Language Selector Pill */}
              <button
                type="button"
                onClick={() => setShowLanguageModal(true)}
                data-testid="language-switcher-btn"
                className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-teal-200 bg-teal-50/90 px-3.5 text-sm font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-700 dark:bg-teal-950/70 dark:text-teal-200"
              >
                <Globe className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-300" />
                <span className="max-w-[96px] truncate sm:max-w-[140px]">
                  {langMeta.nativeName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </button>

              {/* Light / Dark quick switch */}
              <button
                type="button"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                aria-label={
                  theme === "light"
                    ? "Switch to dark mode"
                    : "Switch to light mode"
                }
                className="tap-target flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]"
              >
                {theme === "light" ? (
                  <Moon className="h-4.5 w-4.5" />
                ) : (
                  <Sun className="h-4.5 w-4.5 text-amber-300" />
                )}
              </button>

              {/* Auth Chip */}
              {!user ? (
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="tap-target hidden h-11 items-center gap-1.5 rounded-full bg-teal-700 px-4 text-sm font-bold text-white hover:bg-teal-800 sm:inline-flex dark:bg-teal-400 dark:text-slate-950"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{t("signIn")}</span>
                </button>
              ) : (
                <Link
                  href="/family"
                  className="tap-target inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 pr-3.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)] lg:hidden"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-700 text-xs font-extrabold text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline">
                    {user.fullName.split(" ")[0]}
                  </span>
                </Link>
              )}
            </div>
          </header>

          {/* Main scrollable page canvas */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:pb-12">
            {children}
          </main>
        </div>
      </div>

      {/* Android-first Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {coreNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center transition ${
                  active
                    ? "bg-teal-50 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${active ? "stroke-[2.5]" : "stroke-[2]"}`}
                />
                <span className="max-w-full truncate text-[10px] font-bold leading-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <LanguagePickerModal />
      <AuthModal />
    </div>
  );
}
