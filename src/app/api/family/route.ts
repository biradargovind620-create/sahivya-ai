import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { familyProfiles, reminders, savedMedicines } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { decryptSensitiveText, encryptSensitiveText } from "@/lib/crypto";

export const dynamic = "force-dynamic";

const createProfileSchema = z.object({
  name: z.string().trim().min(1, "Please enter a name").max(80),
  relationship: z.string().trim().min(1).max(40).default("Other"),
  age: z.number().int().min(0).max(125).nullable().optional(),
  ageGroup: z.enum(["child", "adult", "senior"]).default("adult"),
  isPregnantOrNursing: z.boolean().optional().default(false),
  avatarColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional()
    .default("#0D6E6E"),
  bloodGroup: z.string().trim().max(10).nullable().optional(),
  allergies: z.string().trim().max(500).optional().default(""),
  conditions: z.string().trim().max(500).optional().default(""),
  notes: z.string().trim().max(600).optional().default(""),
  caregiverConsent: z.boolean().refine((v) => v === true, {
    message: "Please confirm you have permission/consent to save this family member's medicine info.",
  }),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const [profiles, allReminders, allSaved] = await Promise.all([
      db
        .select()
        .from(familyProfiles)
        .where(eq(familyProfiles.userId, user.id))
        .orderBy(asc(familyProfiles.createdAt)),
      db
        .select({ profileId: reminders.profileId, isActive: reminders.isActive })
        .from(reminders)
        .where(eq(reminders.userId, user.id)),
      db
        .select({ profileId: savedMedicines.profileId, disposed: savedMedicines.disposed })
        .from(savedMedicines)
        .where(eq(savedMedicines.userId, user.id)),
    ]);

    const mapped = profiles.map((p) => ({
      id: p.id,
      name: p.name,
      relationship: p.relationship,
      age: p.age,
      ageGroup: p.ageGroup,
      isPregnantOrNursing: p.isPregnantOrNursing,
      avatarColor: p.avatarColor,
      bloodGroup: p.bloodGroup,
      allergies: decryptSensitiveText(p.allergiesEncrypted),
      conditions: decryptSensitiveText(p.conditionsEncrypted),
      notes: decryptSensitiveText(p.notesEncrypted),
      caregiverConsent: p.caregiverConsent,
      isEncryptedAtRest: true,
      activeRemindersCount: allReminders.filter(
        (r) => r.profileId === p.id && r.isActive
      ).length,
      savedMedicinesCount: allSaved.filter(
        (s) => s.profileId === p.id && !s.disposed
      ).length,
      createdAt: p.createdAt,
    }));

    return NextResponse.json({ profiles: mapped });
  } catch (err) {
    console.error("[GET /api/family]", err);
    return NextResponse.json(
      { error: "Unable to load family profiles." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const derivedAgeGroup =
      d.age !== null && d.age !== undefined
        ? d.age < 18
          ? "child"
          : d.age >= 60
          ? "senior"
          : "adult"
        : d.ageGroup;

    const [created] = await db
      .insert(familyProfiles)
      .values({
        id: `prof_${crypto.randomUUID()}`,
        userId: user.id,
        name: d.name,
        relationship: d.relationship,
        age: d.age ?? null,
        ageGroup: derivedAgeGroup,
        isPregnantOrNursing: d.isPregnantOrNursing,
        avatarColor: d.avatarColor,
        bloodGroup: d.bloodGroup || null,
        allergiesEncrypted: encryptSensitiveText(d.allergies),
        conditionsEncrypted: encryptSensitiveText(d.conditions),
        notesEncrypted: encryptSensitiveText(d.notes),
        caregiverConsent: d.caregiverConsent,
      })
      .returning();

    return NextResponse.json(
      {
        profile: {
          id: created.id,
          name: created.name,
          relationship: created.relationship,
          age: created.age,
          ageGroup: created.ageGroup,
          isPregnantOrNursing: created.isPregnantOrNursing,
          avatarColor: created.avatarColor,
          bloodGroup: created.bloodGroup,
          allergies: d.allergies,
          conditions: d.conditions,
          notes: d.notes,
          caregiverConsent: created.caregiverConsent,
          isEncryptedAtRest: true,
          activeRemindersCount: 0,
          savedMedicinesCount: 0,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/family]", err);
    return NextResponse.json(
      { error: "Unable to create family profile." },
      { status: 500 }
    );
  }
}
