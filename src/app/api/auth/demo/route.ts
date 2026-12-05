import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSession, toSafeUser } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";

export async function POST() {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, "asha.sharma@medcheck.in"))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Demo family account is not initialized." },
        { status: 404 }
      );
    }

    await createSession(rows[0].id);
    return NextResponse.json({ user: toSafeUser(rows[0]) });
  } catch (err) {
    console.error("[POST /api/auth/demo]", err);
    return NextResponse.json(
      { error: "Could not start demo session." },
      { status: 500 }
    );
  }
}
