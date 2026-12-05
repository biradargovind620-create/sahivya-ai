import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { familyProfiles, reminders } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

const updateReminderSchema = z.object({
  profileId: z.string().min(1).optional(),
  medicineName: z.string().trim().min(2).max(120).optional(),
  userEnteredInstruction: z.string().trim().min(2).max(300).optional(),
  scheduleTimes: z
    .array(z.string().regex(/^\d{2}:\d{2}$/))
    .min(1)
    .max(6)
    .optional(),
  mealTiming: z
    .enum(["before_food", "after_food", "with_food", "anytime"])
    .optional(),
  daysOfWeek: z
    .array(z.enum(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]))
    .min(1)
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  doctorName: z.string().trim().max(80).nullable().optional(),
  isActive: z.boolean().optional(),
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
    const parsed = updateReminderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reminder update" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.profileId) {
      const prof = await db
        .select({ id: familyProfiles.id })
        .from(familyProfiles)
        .where(
          and(eq(familyProfiles.id, d.profileId), eq(familyProfiles.userId, user.id))
        )
        .limit(1);
      if (prof.length === 0) {
        return NextResponse.json({ error: "Invalid profile" }, { status: 404 });
      }
    }

    const updates: Partial<typeof reminders.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (d.profileId !== undefined) updates.profileId = d.profileId;
    if (d.medicineName !== undefined) updates.medicineName = d.medicineName;
    if (d.userEnteredInstruction !== undefined)
      updates.userEnteredInstruction = d.userEnteredInstruction;
    if (d.scheduleTimes !== undefined)
      updates.scheduleTimes = Array.from(new Set(d.scheduleTimes)).sort();
    if (d.mealTiming !== undefined) updates.mealTiming = d.mealTiming;
    if (d.daysOfWeek !== undefined) updates.daysOfWeek = d.daysOfWeek;
    if (d.endDate !== undefined) updates.endDate = d.endDate;
    if (d.doctorName !== undefined) updates.doctorName = d.doctorName;
    if (d.isActive !== undefined) updates.isActive = d.isActive;

    const [updated] = await db
      .update(reminders)
      .set(updates)
      .where(and(eq(reminders.id, id), eq(reminders.userId, user.id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Reminder not found" }, { status: 404 });
    }
    return NextResponse.json({ reminder: updated });
  } catch (err) {
    console.error("[PATCH /api/reminders/[id]]", err);
    return NextResponse.json({ error: "Failed to update reminder" }, { status: 500 });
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
      .delete(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, user.id)))
      .returning({ id: reminders.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Reminder not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[DELETE /api/reminders/[id]]", err);
    return NextResponse.json({ error: "Failed to delete reminder" }, { status: 500 });
  }
}
