import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { familyProfiles, savedMedicines } from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { evaluateExpiryDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const createSavedSchema = z.object({
  profileId: z.string().min(1, "Please select a family member"),
  medicineId: z.string().nullable().optional(),
  customName: z.string().trim().min(2, "Please enter the medicine name").max(120),
  brandName: z.string().trim().max(100).nullable().optional(),
  strength: z.string().trim().max(50).nullable().optional(),
  expiryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  expiryMonthLabel: z.string().trim().max(20).nullable().optional(),
  batchNumber: z.string().trim().max(40).nullable().optional(),
  scannedSource: z.boolean().optional().default(false),
  scanConfidence: z.number().int().min(0).max(100).nullable().optional(),
  notes: z.string().trim().max(300).nullable().optional(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const [profiles, items] = await Promise.all([
      db
        .select({
          id: familyProfiles.id,
          name: familyProfiles.name,
          relationship: familyProfiles.relationship,
          avatarColor: familyProfiles.avatarColor,
        })
        .from(familyProfiles)
        .where(eq(familyProfiles.userId, user.id))
        .orderBy(asc(familyProfiles.createdAt)),
      db
        .select()
        .from(savedMedicines)
        .where(eq(savedMedicines.userId, user.id))
        .orderBy(asc(savedMedicines.expiryDate)),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.id, p]));
    const enriched = items.map((item) => {
      const evaluation = evaluateExpiryDate(item.expiryDate);
      return {
        ...item,
        expiryStatus: item.disposed ? "DISPOSED" : evaluation.status,
        daysRemaining: evaluation.daysRemaining,
        expiryFormatted: evaluation.formatted,
        profile: profileMap.get(item.profileId) ?? {
          id: item.profileId,
          name: "Family",
          relationship: "Member",
          avatarColor: "#0D6E6E",
        },
      };
    });

    const stats = {
      expired: enriched.filter((i) => i.expiryStatus === "EXPIRED").length,
      expiringSoon: enriched.filter((i) => i.expiryStatus === "EXPIRING_SOON").length,
      safe: enriched.filter((i) => i.expiryStatus === "SAFE").length,
      disposed: enriched.filter((i) => i.disposed).length,
    };

    return NextResponse.json({ items: enriched, profiles, stats });
  } catch (err) {
    console.error("[GET /api/expiry]", err);
    return NextResponse.json(
      { error: "Unable to load family medicine cabinet." },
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
    const parsed = createSavedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid medicine data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const prof = await db
      .select({ id: familyProfiles.id })
      .from(familyProfiles)
      .where(
        and(eq(familyProfiles.id, d.profileId), eq(familyProfiles.userId, user.id))
      )
      .limit(1);

    if (prof.length === 0) {
      return NextResponse.json(
        { error: "Family profile not found." },
        { status: 404 }
      );
    }

    const monthLabel =
      d.expiryMonthLabel ||
      (d.expiryDate ? `${d.expiryDate.slice(5, 7)}/${d.expiryDate.slice(0, 4)}` : null);

    const [created] = await db
      .insert(savedMedicines)
      .values({
        id: `sav_${crypto.randomUUID()}`,
        userId: user.id,
        profileId: d.profileId,
        medicineId: d.medicineId || null,
        customName: d.customName,
        brandName: d.brandName || null,
        strength: d.strength || null,
        expiryDate: d.expiryDate || null,
        expiryMonthLabel: monthLabel,
        batchNumber: d.batchNumber || null,
        scannedSource: d.scannedSource,
        scanConfidence: d.scanConfidence ?? null,
        notes: d.notes || null,
        disposed: false,
      })
      .returning();

    const evaluation = evaluateExpiryDate(created.expiryDate);
    return NextResponse.json(
      {
        item: {
          ...created,
          expiryStatus: evaluation.status,
          daysRemaining: evaluation.daysRemaining,
          expiryFormatted: evaluation.formatted,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/expiry]", err);
    return NextResponse.json(
      { error: "Unable to save medicine to cabinet." },
      { status: 500 }
    );
  }
}
