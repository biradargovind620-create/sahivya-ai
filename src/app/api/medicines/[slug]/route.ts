import { NextResponse } from "next/server";
import { db } from "@/db";
import { medicines } from "@/db/schema";
import { eq } from "drizzle-orm";
import { localizeMedicine } from "@/lib/medicine-localize";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await ensureDatabaseSeeded();
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const lang = (searchParams.get("lang") ?? "en").toLowerCase();

    const rows = await db
      .select()
      .from(medicines)
      .where(eq(medicines.slug, slug))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Medicine not found in verified catalog." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      medicine: localizeMedicine(rows[0], lang),
    });
  } catch (err) {
    console.error("[GET /api/medicines/[slug]]", err);
    return NextResponse.json(
      { error: "Failed to load medicine details." },
      { status: 500 }
    );
  }
}
