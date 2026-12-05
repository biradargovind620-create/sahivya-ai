import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser, toSafeUser } from "@/lib/auth";
import { isValidLanguageCode } from "@/lib/languages";

const prefSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(25).nullable().optional(),
  preferredLang: z.string().optional(),
  languageConfirmed: z.boolean().optional(),
  textScale: z.enum(["normal", "large", "xlarge"]).optional(),
  theme: z.enum(["light", "dark"]).optional(),
  highContrast: z.boolean().optional(),
  voiceAutoRead: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = prefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid preference value" },
        { status: 400 }
      );
    }

    const updates: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.fullName !== undefined) updates.fullName = parsed.data.fullName;
    if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone;
    if (parsed.data.preferredLang !== undefined) {
      if (!isValidLanguageCode(parsed.data.preferredLang)) {
        return NextResponse.json(
          { error: "Unsupported language code" },
          { status: 400 }
        );
      }
      updates.preferredLang = parsed.data.preferredLang;
    }
    if (parsed.data.languageConfirmed !== undefined)
      updates.languageConfirmed = parsed.data.languageConfirmed;
    if (parsed.data.textScale !== undefined) updates.textScale = parsed.data.textScale;
    if (parsed.data.theme !== undefined) updates.theme = parsed.data.theme;
    if (parsed.data.highContrast !== undefined)
      updates.highContrast = parsed.data.highContrast;
    if (parsed.data.voiceAutoRead !== undefined)
      updates.voiceAutoRead = parsed.data.voiceAutoRead;

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, user.id))
      .returning();

    return NextResponse.json({ user: toSafeUser(updated) });
  } catch (err) {
    console.error("[PATCH /api/user/preferences]", err);
    return NextResponse.json(
      { error: "Failed to save preferences" },
      { status: 500 }
    );
  }
}
