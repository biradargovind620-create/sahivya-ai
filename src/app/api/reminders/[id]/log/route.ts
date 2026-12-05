import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { reminderLogs, reminders } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getTodayIso } from "@/lib/utils";

const logSchema = z.object({
  scheduledDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  scheduledTime: z.string().regex(/^\d{2}:\d{2}$/),
  status: z.enum(["TAKEN", "MISSED", "SKIPPED"]),
  note: z.string().trim().max(250).nullable().optional(),
});

export async function POST(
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
    const parsed = logSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid log payload" },
        { status: 400 }
      );
    }

    const remRows = await db
      .select()
      .from(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, user.id)))
      .limit(1);

    if (remRows.length === 0) {
      return NextResponse.json({ error: "Reminder not found" }, { status: 404 });
    }

    const rem = remRows[0];
    const scheduledDate = parsed.data.scheduledDate || getTodayIso();

    const [logged] = await db
      .insert(reminderLogs)
      .values({
        id: `log_${crypto.randomUUID()}`,
        reminderId: rem.id,
        userId: user.id,
        profileId: rem.profileId,
        scheduledDate,
        scheduledTime: parsed.data.scheduledTime,
        status: parsed.data.status,
        note: parsed.data.note ?? null,
        loggedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [
          reminderLogs.reminderId,
          reminderLogs.scheduledDate,
          reminderLogs.scheduledTime,
        ],
        set: {
          status: parsed.data.status,
          note: parsed.data.note ?? null,
          loggedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ log: logged });
  } catch (err) {
    console.error("[POST /api/reminders/[id]/log]", err);
    return NextResponse.json(
      { error: "Unable to record reminder status." },
      { status: 500 }
    );
  }
}
