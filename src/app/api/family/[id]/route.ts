import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { familyProfiles } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { decryptSensitiveText, encryptSensitiveText } from "@/lib/crypto";

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  relationship: z.string().trim().min(1).max(40).optional(),
  age: z.number().int().min(0).max(125).nullable().optional(),
  ageGroup: z.enum(["child", "adult", "senior"]).optional(),
  isPregnantOrNursing: z.boolean().optional(),
  avatarColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  bloodGroup: z.string().trim().max(10).nullable().optional(),
  allergies: z.string().trim().max(500).optional(),
  conditions: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(600).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid data" },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(familyProfiles)
      .where(and(eq(familyProfiles.id, id), eq(familyProfiles.userId, user.id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const d = parsed.data;
    const updates: Partial<typeof familyProfiles.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (d.name !== undefined) updates.name = d.name;
    if (d.relationship !== undefined) updates.relationship = d.relationship;
    if (d.age !== undefined) updates.age = d.age;
    if (d.ageGroup !== undefined) updates.ageGroup = d.ageGroup;
    if (d.isPregnantOrNursing !== undefined)
      updates.isPregnantOrNursing = d.isPregnantOrNursing;
    if (d.avatarColor !== undefined) updates.avatarColor = d.avatarColor;
    if (d.bloodGroup !== undefined) updates.bloodGroup = d.bloodGroup;
    if (d.allergies !== undefined)
      updates.allergiesEncrypted = encryptSensitiveText(d.allergies);
    if (d.conditions !== undefined)
      updates.conditionsEncrypted = encryptSensitiveText(d.conditions);
    if (d.notes !== undefined)
      updates.notesEncrypted = encryptSensitiveText(d.notes);

    const [updated] = await db
      .update(familyProfiles)
      .set(updates)
      .where(and(eq(familyProfiles.id, id), eq(familyProfiles.userId, user.id)))
      .returning();

    return NextResponse.json({
      profile: {
        id: updated.id,
        name: updated.name,
        relationship: updated.relationship,
        age: updated.age,
        ageGroup: updated.ageGroup,
        isPregnantOrNursing: updated.isPregnantOrNursing,
        avatarColor: updated.avatarColor,
        bloodGroup: updated.bloodGroup,
        allergies: decryptSensitiveText(updated.allergiesEncrypted),
        conditions: decryptSensitiveText(updated.conditionsEncrypted),
        notes: decryptSensitiveText(updated.notesEncrypted),
        caregiverConsent: updated.caregiverConsent,
        isEncryptedAtRest: true,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/family/[id]]", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const { id } = await context.params;

    const deleted = await db
      .delete(familyProfiles)
      .where(and(eq(familyProfiles.id, id), eq(familyProfiles.userId, user.id)))
      .returning({ id: familyProfiles.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[DELETE /api/family/[id]]", err);
    return NextResponse.json({ error: "Failed to delete profile" }, { status: 500 });
  }
}
