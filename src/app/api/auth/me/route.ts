import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { familyProfiles, reminders, savedMedicines } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { evaluateExpiryDate } from "@/lib/utils";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null, summary: null });
    }

    const [profiles, activeReminders, cabinet] = await Promise.all([
      db
        .select({ id: familyProfiles.id })
        .from(familyProfiles)
        .where(eq(familyProfiles.userId, user.id)),
      db
        .select({ id: reminders.id })
        .from(reminders)
        .where(and(eq(reminders.userId, user.id), eq(reminders.isActive, true))),
      db
        .select({ expiryDate: savedMedicines.expiryDate, disposed: savedMedicines.disposed })
        .from(savedMedicines)
        .where(eq(savedMedicines.userId, user.id)),
    ]);

    let expiredCount = 0;
    let expiringSoonCount = 0;
    for (const item of cabinet) {
      if (item.disposed) continue;
      const ev = evaluateExpiryDate(item.expiryDate);
      if (ev.status === "EXPIRED") expiredCount++;
      else if (ev.status === "EXPIRING_SOON") expiringSoonCount++;
    }

    return NextResponse.json({
      user,
      summary: {
        familyCount: profiles.length,
        activeRemindersCount: activeReminders.length,
        cabinetCount: cabinet.filter((c) => !c.disposed).length,
        expiredCount,
        expiringSoonCount,
      },
    });
  } catch (err) {
    console.error("[GET /api/auth/me]", err);
    return NextResponse.json({ user: null, summary: null });
  }
}
