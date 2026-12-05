import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { familyProfiles, reminderLogs, reminders } from "@/db/schema";
import { and, asc, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getTodayIso } from "@/lib/utils";

export const dynamic = "force-dynamic";

const createReminderSchema = z.object({
  profileId: z.string().min(1, "Please select a family member"),
  medicineId: z.string().nullable().optional(),
  medicineName: z.string().trim().min(2, "Please enter the medicine name").max(120),
  userEnteredInstruction: z
    .string()
    .trim()
    .min(2, "Please enter your doctor's or prescription instruction")
    .max(300),
  scheduleTimes: z
    .array(z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"))
    .min(1, "Add at least one reminder time")
    .max(6),
  mealTiming: z
    .enum(["before_food", "after_food", "with_food", "anytime"])
    .default("after_food"),
  daysOfWeek: z
    .array(z.enum(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]))
    .min(1, "Select at least one day")
    .default(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  doctorName: z.string().trim().max(80).nullable().optional(),
});

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date") || getTodayIso();
    const profileFilter = searchParams.get("profileId");

    const [profiles, reminderRows, logRows] = await Promise.all([
      db
        .select({
          id: familyProfiles.id,
          name: familyProfiles.name,
          relationship: familyProfiles.relationship,
          avatarColor: familyProfiles.avatarColor,
          ageGroup: familyProfiles.ageGroup,
        })
        .from(familyProfiles)
        .where(eq(familyProfiles.userId, user.id))
        .orderBy(asc(familyProfiles.createdAt)),
      db
        .select()
        .from(reminders)
        .where(
          profileFilter && profileFilter !== "all"
            ? and(
                eq(reminders.userId, user.id),
                eq(reminders.profileId, profileFilter)
              )
            : eq(reminders.userId, user.id)
        )
        .orderBy(asc(reminders.createdAt)),
      db
        .select()
        .from(reminderLogs)
        .where(eq(reminderLogs.userId, user.id))
        .orderBy(desc(reminderLogs.loggedAt))
        .limit(100),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.id, p]));
    const dateLogs = logRows.filter((l) => l.scheduledDate === dateParam);

    const enriched = reminderRows.map((r) => ({
      ...r,
      profile: profileMap.get(r.profileId) ?? {
        id: r.profileId,
        name: "Family Member",
        relationship: "Member",
        avatarColor: "#0D6E6E",
        ageGroup: "adult",
      },
      logsForDate: dateLogs.filter((l) => l.reminderId === r.id),
    }));

    return NextResponse.json({
      date: dateParam,
      profiles,
      reminders: enriched,
      recentLogs: logRows.slice(0, 20),
    });
  } catch (err) {
    console.error("[GET /api/reminders]", err);
    return NextResponse.json(
      { error: "Unable to load medicine reminders." },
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
    const parsed = createReminderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reminder data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    // Verify profile belongs to user
    const prof = await db
      .select({ id: familyProfiles.id })
      .from(familyProfiles)
      .where(
        and(eq(familyProfiles.id, d.profileId), eq(familyProfiles.userId, user.id))
      )
      .limit(1);

    if (prof.length === 0) {
      return NextResponse.json(
        { error: "Selected family profile was not found." },
        { status: 404 }
      );
    }

    const uniqueSortedTimes = Array.from(new Set(d.scheduleTimes)).sort();

    const [created] = await db
      .insert(reminders)
      .values({
        id: `rem_${crypto.randomUUID()}`,
        userId: user.id,
        profileId: d.profileId,
        medicineId: d.medicineId || null,
        medicineName: d.medicineName,
        userEnteredInstruction: d.userEnteredInstruction,
        scheduleTimes: uniqueSortedTimes,
        mealTiming: d.mealTiming,
        daysOfWeek: d.daysOfWeek,
        startDate: d.startDate || getTodayIso(),
        endDate: d.endDate || null,
        doctorName: d.doctorName || null,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ reminder: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/reminders]", err);
    return NextResponse.json(
      { error: "Unable to save reminder." },
      { status: 500 }
    );
  }
}
