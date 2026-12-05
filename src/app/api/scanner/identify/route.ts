import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { medicines, scanHistory } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import {
  extractExpiryFromOcrText,
  extractManufacturerFromOcrText,
  extractStrengthFromOcrText,
} from "@/lib/medical-safety";
import { evaluateExpiryDate } from "@/lib/utils";
import { localizeMedicine } from "@/lib/medicine-localize";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";

const identifySchema = z.object({
  extractedText: z.string().max(8000),
  ocrConfidence: z.number().min(0).max(100).optional().default(70),
  lang: z.string().optional().default("en"),
});

const confirmSchema = z.object({
  scanId: z.string().min(1),
  confirmed: z.boolean(),
});

function scoreTokenSimilarity(haystack: string, target: string): number {
  const cleanHay = haystack.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const cleanTarget = target.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim();
  if (!cleanTarget || cleanTarget.length < 3) return 0;
  if (cleanHay.includes(cleanTarget)) return 1;

  // Handle minor OCR character glitches like 0/O, 1/I/L via simple substring prefix/bigram overlap
  const norm = (s: string) =>
    s.replace(/0/g, "o").replace(/[1|]/g, "l").replace(/5/g, "s").replace(/\s+/g, "");
  const hNorm = norm(cleanHay);
  const tNorm = norm(cleanTarget);
  if (tNorm.length >= 4 && hNorm.includes(tNorm)) return 0.92;

  // Check trigram overlap against each word in haystack
  const words = cleanHay.split(/\s+/).filter((w) => w.length >= 4);
  const targetCore = tNorm.slice(0, 12);
  if (targetCore.length < 4) return 0;

  let best = 0;
  for (const w of words) {
    const wNorm = norm(w);
    const trigramsT = new Set<string>();
    for (let i = 0; i <= targetCore.length - 3; i++) {
      trigramsT.add(targetCore.slice(i, i + 3));
    }
    let hits = 0;
    for (const tri of trigramsT) {
      if (wNorm.includes(tri)) hits++;
    }
    const ratio = trigramsT.size > 0 ? hits / trigramsT.size : 0;
    if (ratio > best) best = ratio;
  }
  return best >= 0.6 ? best * 0.85 : 0;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ scans: [] });
    }
    const rows = await db
      .select()
      .from(scanHistory)
      .where(eq(scanHistory.userId, user.id))
      .orderBy(desc(scanHistory.createdAt))
      .limit(10);

    return NextResponse.json({ scans: rows });
  } catch (err) {
    console.error("[GET /api/scanner/identify]", err);
    return NextResponse.json({ scans: [] });
  }
}

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const user = await getCurrentUser();
    const body = await request.json();
    const parsed = identifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide scanned label text." },
        { status: 400 }
      );
    }

    const rawText = parsed.data.extractedText.trim();
    const ocrConfidence = Math.round(parsed.data.ocrConfidence);
    const lang = parsed.data.lang;

    const detectedExpiry = extractExpiryFromOcrText(rawText);
    const detectedStrength = extractStrengthFromOcrText(rawText);
    const detectedManufacturer = extractManufacturerFromOcrText(rawText);
    const expiryEvaluation = detectedExpiry
      ? evaluateExpiryDate(detectedExpiry.isoDate)
      : null;

    // Never guess when image produces almost no readable text!
    const alphaNumChars = rawText.replace(/[^a-zA-Z0-9]/g, "").length;
    if (alphaNumChars < 4) {
      const scanId = `scan_${crypto.randomUUID()}`;
      if (user) {
        await db.insert(scanHistory).values({
          id: scanId,
          userId: user.id,
          extractedText: rawText || "(no readable text)",
          confidence: 0,
          status: "UNCLEAR_RETAKE",
          userConfirmed: false,
        });
      }
      return NextResponse.json({
        scanId,
        status: "UNCLEAR_RETAKE",
        confidence: 0,
        detectedBrand: null,
        detectedStrength: null,
        detectedManufacturer: null,
        detectedExpiry,
        expiryEvaluation,
        candidates: [],
        message:
          "The photograph does not have enough clear printed text. MedCheck AI never guesses a medicine identity. Please take a brighter, sharper photo showing the front label.",
      });
    }

    const allMeds = await db.select().from(medicines);

    interface ScoredCandidate {
      med: (typeof allMeds)[number];
      score: number;
      matchedBrand: string | null;
      strengthMatched: boolean;
    }

    const scored: ScoredCandidate[] = [];

    for (const med of allMeds) {
      const genericPrimary = med.genericName.split("(")[0].trim();
      const genericScore = scoreTokenSimilarity(rawText, genericPrimary);

      let bestBrandScore = 0;
      let matchedBrand: string | null = null;
      for (const b of med.brandNames) {
        const bCore = b.split("(")[0].trim();
        const s = scoreTokenSimilarity(rawText, bCore);
        if (s > bestBrandScore) {
          bestBrandScore = s;
          if (s >= 0.55) matchedBrand = bCore;
        }
      }

      const strengthNum = med.strength.match(/\d+/)?.[0];
      const strengthMatched = Boolean(
        strengthNum && new RegExp(`\\b${strengthNum}\\b`).test(rawText)
      );

      let baseMatch = Math.max(genericScore, bestBrandScore);
      if (genericScore >= 0.7 && bestBrandScore >= 0.7) {
        baseMatch = Math.min(1, baseMatch + 0.08);
      }
      if (baseMatch >= 0.5 && strengthMatched) {
        baseMatch = Math.min(1, baseMatch + 0.08);
      }

      if (baseMatch >= 0.52) {
        const ocrFactor = Math.max(0.55, Math.min(1, (ocrConfidence + 25) / 100));
        const finalConfidence = Math.min(
          98,
          Math.max(25, Math.round(baseMatch * ocrFactor * 100))
        );
        scored.push({
          med,
          score: finalConfidence,
          matchedBrand,
          strengthMatched,
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const topCandidates = scored.slice(0, 3);
    const best = topCandidates[0] ?? null;

    let status: "PENDING_CONFIRMATION" | "UNCLEAR_RETAKE" | "UNVERIFIED" =
      "UNVERIFIED";
    let confidence = 0;

    if (best && best.score >= 55) {
      status = "PENDING_CONFIRMATION";
      confidence = best.score;
    } else if (ocrConfidence < 40) {
      status = "UNCLEAR_RETAKE";
      confidence = best?.score ?? Math.min(35, ocrConfidence);
    } else {
      status = "UNVERIFIED";
      confidence = best?.score ?? 20;
    }

    const scanId = `scan_${crypto.randomUUID()}`;
    if (user) {
      await db.insert(scanHistory).values({
        id: scanId,
        userId: user.id,
        extractedText: rawText,
        detectedName: best ? best.med.genericName : null,
        detectedStrength: detectedStrength ?? best?.med.strength ?? null,
        detectedBrand: best?.matchedBrand ?? null,
        detectedManufacturer,
        detectedExpiry: detectedExpiry?.isoDate ?? null,
        confidence,
        matchedMedicineId: best && best.score >= 55 ? best.med.id : null,
        userConfirmed: false,
        status,
      });
    }

    return NextResponse.json({
      scanId,
      status,
      confidence,
      ocrConfidence,
      extractedText: rawText,
      detectedBrand: best?.matchedBrand ?? null,
      detectedStrength: detectedStrength ?? null,
      detectedManufacturer,
      detectedExpiry,
      expiryEvaluation,
      candidates: topCandidates.map((c) => ({
        confidence: c.score,
        matchedBrand: c.matchedBrand,
        strengthMatched: c.strengthMatched,
        medicine: localizeMedicine(c.med, lang),
      })),
      requiresConfirmation: true,
      message:
        status === "PENDING_CONFIRMATION"
          ? "Possible match found. Please carefully compare the name, strength, and pack before confirming."
          : status === "UNCLEAR_RETAKE"
          ? "Image text confidence is too low. Please retake the photo in bright light."
          : "No confident verified match found in our catalog. Never guess — try another clearer photo, search manually, or ask a licensed pharmacist.",
    });
  } catch (err) {
    console.error("[POST /api/scanner/identify]", err);
    return NextResponse.json(
      { error: "Unable to analyze scan right now." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    if (user) {
      await db
        .update(scanHistory)
        .set({
          userConfirmed: parsed.data.confirmed,
          status: parsed.data.confirmed ? "CONFIRMED" : "UNVERIFIED",
        })
        .where(
          and(
            eq(scanHistory.id, parsed.data.scanId),
            eq(scanHistory.userId, user.id)
          )
        );
    }
    return NextResponse.json({ ok: true, confirmed: parsed.data.confirmed });
  } catch (err) {
    console.error("[PATCH /api/scanner/identify]", err);
    return NextResponse.json({ error: "Could not update scan" }, { status: 500 });
  }
}
