import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import { generateOpaqueToken, hashToken } from "./crypto";

export const SESSION_COOKIE_NAME = "medcheck_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const BCRYPT_ROUNDS = 12;

export interface SafeUser {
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
  createdAt: Date;
}

export function toSafeUser(user: typeof users.$inferSelect): SafeUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    preferredLang: user.preferredLang,
    languageConfirmed: user.languageConfirmed,
    textScale: user.textScale,
    theme: user.theme,
    highContrast: user.highContrast,
    voiceAutoRead: user.voiceAutoRead,
    consentAccepted: user.consentAccepted,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

async function isHttpsRequest(): Promise<boolean> {
  if (process.env.FORCE_SECURE_COOKIES === "true") return true;
  try {
    const hdrs = await headers();
    const proto = hdrs.get("x-forwarded-proto");
    return proto === "https";
  } catch {
    return false;
  }
}

export async function createSession(userId: string): Promise<string> {
  const token = generateOpaqueToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(sessions).values({
    id: tokenHash,
    userId,
    expiresAt,
  });

  const cookieStore = await cookies();
  const secure = await isHttpsRequest();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    await db.delete(sessions).where(eq(sessions.id, tokenHash));
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const tokenHash = hashToken(token);
    const now = new Date();

    const rows = await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.id, tokenHash), gt(sessions.expiresAt, now)))
      .limit(1);

    if (rows.length === 0) return null;
    return toSafeUser(rows[0].user);
  } catch {
    return null;
  }
}
