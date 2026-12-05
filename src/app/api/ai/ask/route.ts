import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { aiConversations } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { generateGroundedAiReply } from "@/lib/ai-assistant";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";

export const dynamic = "force-dynamic";

const askSchema = z.object({
  question: z.string().trim().min(1, "Please type or speak your question.").max(1200),
  lang: z.string().optional().default("en"),
});

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ messages: [], authenticated: false });
    }
    const rows = await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.userId, user.id))
      .orderBy(asc(aiConversations.createdAt))
      .limit(60);

    return NextResponse.json({ messages: rows, authenticated: true });
  } catch (err) {
    console.error("[GET /api/ai/ask]", err);
    return NextResponse.json({ messages: [], authenticated: false });
  }
}

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const user = await getCurrentUser();
    const body = await request.json();
    const parsed = askSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please enter a question." },
        { status: 400 }
      );
    }

    const { question, lang } = parsed.data;
    const reply = await generateGroundedAiReply(question, lang);

    const userMsgId = `msg_${crypto.randomUUID()}`;
    const aiMsgId = `msg_${crypto.randomUUID()}`;
    const now = new Date();
    const aiTime = new Date(now.getTime() + 50);

    const userMessage = {
      id: userMsgId,
      role: "user" as const,
      content: question,
      languageCode: lang,
      isEmergency: reply.isEmergency,
      isAiGenerated: false,
      referencedMedicineSlug: null,
      verifiedSourceLabel: null,
      createdAt: now,
    };

    const assistantMessage = {
      id: aiMsgId,
      role: "assistant" as const,
      content: reply.content,
      languageCode: lang,
      isEmergency: reply.isEmergency,
      isAiGenerated: reply.isAiGenerated,
      referencedMedicineSlug: reply.referencedMedicineSlug,
      verifiedSourceLabel: reply.verifiedSourceLabel,
      createdAt: aiTime,
    };

    if (user) {
      await db.insert(aiConversations).values([
        { ...userMessage, userId: user.id },
        { ...assistantMessage, userId: user.id },
      ]);
    }

    return NextResponse.json({
      userMessage,
      assistantMessage,
      engineMode: reply.engineMode,
      emergencyReason: reply.emergencyReason ?? null,
    });
  } catch (err) {
    console.error("[POST /api/ai/ask]", err);
    return NextResponse.json(
      { error: "Unable to answer right now. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: true });
    }
    await db
      .delete(aiConversations)
      .where(eq(aiConversations.userId, user.id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/ai/ask]", err);
    return NextResponse.json({ error: "Could not clear chat" }, { status: 500 });
  }
}
