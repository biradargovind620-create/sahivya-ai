import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { savedMedicines } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { evaluateExpiryDate } from "@/lib/utils";

const updateSchema = z.object({
  customName: z.string().trim().min(2).max(120).optional(),
  brandName: z.string().trim().max(100).nullable().optional(),
  strength: z.string().trim().max(50).nullable().optional(),
  expiryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  batchNumber: z.string().trim().max(40).nullable().optional(),
  notes: z.string().trim().max(300).nullable().optional(),
  disposed: z.boolean().optional(),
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
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updates: Partial<typeof savedMedicines.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (d.customName !== undefined) updates.customName = d.customName;
    if (d.brandName !== undefined) updates.brandName = d.brandName;
    if (d.strength !== undefined) updates.strength = d.strength;
    if (d.expiryDate !== undefined) {
      updates.expiryDate = d.expiryDate;
      updates.expiryMonthLabel = d.expiryDate
        ? `${d.expiryDate.slice(5, 7)}/${d.expiryDate.slice(0, 4)}`
        : null;
    }
    if (d.batchNumber !== undefined) updates.batchNumber = d.batchNumber;
    if (d.notes !== undefined) updates.notes = d.notes;
    if (d.disposed !== undefined) updates.disposed = d.disposed;

    const [updated] = await db
      .update(savedMedicines)
      .set(updates)
      .where(and(eq(savedMedicines.id, id), eq(savedMedicines.userId, user.id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const ev = evaluateExpiryDate(updated.expiryDate);
    return NextResponse.json({
      item: {
        ...updated,
        expiryStatus: updated.disposed ? "DISPOSED" : ev.status,
        daysRemaining: ev.daysRemaining,
        expiryFormatted: ev.formatted,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/expiry/[id]]", err);
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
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
      .delete(savedMedicines)
      .where(and(eq(savedMedicines.id, id), eq(savedMedicines.userId, user.id)))
      .returning({ id: savedMedicines.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[DELETE /api/expiry/[id]]", err);
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}
