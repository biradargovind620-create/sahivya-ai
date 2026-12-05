import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { familyProfiles, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSession, hashPassword, toSafeUser } from "@/lib/auth";
import { isValidLanguageCode } from "@/lib/languages";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(150),
  phone: z.string().trim().max(25).optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(128),
  preferredLang: z.string().optional().default("en"),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: "Please accept the privacy & medical safety consent to create an account.",
  }),
});

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid registration details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, emailNormalized))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const lang = isValidLanguageCode(parsed.data.preferredLang)
      ? parsed.data.preferredLang
      : "en";
    const userId = `usr_${crypto.randomUUID()}`;
    const passwordHash = await hashPassword(parsed.data.password);

    const [created] = await db
      .insert(users)
      .values({
        id: userId,
        fullName: parsed.data.fullName,
        email: emailNormalized,
        phone: parsed.data.phone || null,
        passwordHash,
        preferredLang: lang,
        languageConfirmed: true,
        textScale: "large",
        theme: "light",
        highContrast: false,
        voiceAutoRead: false,
        consentAccepted: true,
        consentAcceptedAt: new Date(),
        role: "USER",
      })
      .returning();

    // Create default Self family profile so user can immediately save medicines & reminders
    await db.insert(familyProfiles).values({
      id: `prof_${crypto.randomUUID()}`,
      userId: created.id,
      name: created.fullName,
      relationship: "Self",
      ageGroup: "adult",
      avatarColor: "#0D6E6E",
      caregiverConsent: true,
    });

    await createSession(created.id);

    return NextResponse.json({ user: toSafeUser(created) }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/auth/register]", err);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
