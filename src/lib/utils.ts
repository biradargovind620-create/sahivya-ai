import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = mStr ?? "00";
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
}

export type ExpiryStatus = "EXPIRED" | "EXPIRING_SOON" | "SAFE" | "UNKNOWN";

export function evaluateExpiryDate(expiryIso: string | null | undefined): {
  status: ExpiryStatus;
  daysRemaining: number | null;
  formatted: string;
} {
  if (!expiryIso) {
    return { status: "UNKNOWN", daysRemaining: null, formatted: "Not entered" };
  }
  const parsed = new Date(`${expiryIso}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) {
    return { status: "UNKNOWN", daysRemaining: null, formatted: expiryIso };
  }
  const now = new Date();
  const diffMs = parsed.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const formatted = parsed.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });

  if (daysRemaining < 0) {
    return { status: "EXPIRED", daysRemaining, formatted };
  }
  if (daysRemaining <= 60) {
    return { status: "EXPIRING_SOON", daysRemaining, formatted };
  }
  return { status: "SAFE", daysRemaining, formatted };
}

export function getDayCode(date: Date = new Date()): string {
  const map = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  return map[date.getDay()] ?? "MON";
}

export function normalizeDrugName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\b\d+\s*(mg|mcg|g|ml|iu|%)\b/gi, "")
    .replace(/[^a-z\s+]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
