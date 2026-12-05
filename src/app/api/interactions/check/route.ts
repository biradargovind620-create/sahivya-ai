import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { drugInteractions, medicines } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";
import { normalizeDrugName } from "@/lib/utils";

const checkSchema = z.object({
  medicines: z
    .array(z.string().trim().min(2).max(120))
    .min(2, "Please select at least 2 medicines to check interactions.")
    .max(10, "You can check up to 10 medicines at one time."),
  lang: z.string().optional().default("en"),
});

function canonicalGeneric(input: string, catalog: Array<typeof medicines.$inferSelect>): string {
  const norm = normalizeDrugName(input);
  // Check exact / brand map against our verified catalog
  for (const med of catalog) {
    const gFirst = normalizeDrugName(med.genericName);
    if (norm === gFirst || gFirst.startsWith(norm) || norm.startsWith(gFirst.split(" ")[0])) {
      if (gFirst.includes("montelukast")) return "montelukast + levocetirizine";
      if (gFirst.includes("oral rehydration")) return "oral rehydration salts";
      return gFirst.split(" ")[0];
    }
    for (const brand of med.brandNames) {
      const bNorm = normalizeDrugName(brand);
      if (bNorm.length >= 3 && (norm === bNorm || norm.includes(bNorm))) {
        if (gFirst.includes("montelukast")) return "montelukast + levocetirizine";
        if (gFirst.includes("oral rehydration")) return "oral rehydration salts";
        return gFirst.split(" ")[0];
      }
    }
  }
  // Known aliases
  if (norm.includes("acetaminophen") || norm.includes("dolo") || norm.includes("crocin") || norm.includes("calpol")) {
    return "paracetamol";
  }
  if (norm.includes("ecosprin")) return "aspirin";
  if (norm.includes("brufen")) return "ibuprofen";
  if (norm.includes("pan")) return "pantoprazole";
  if (norm.includes("omez")) return "omeprazole";
  if (norm.includes("thyronorm") || norm.includes("eltroxin")) return "levothyroxine";
  if (norm.includes("montair") || norm.includes("montek")) return "montelukast + levocetirizine";
  if (norm.includes("electral") || norm === "ors") return "oral rehydration salts";
  return norm;
}

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json();
    const parsed = checkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please select 2 or more medicines." },
        { status: 400 }
      );
    }

    const lang = parsed.data.lang || "en";
    const [catalog, allInteractions] = await Promise.all([
      db.select().from(medicines),
      db.select().from(drugInteractions),
    ]);

    const resolved = parsed.data.medicines.map((label) => ({
      input: label,
      canonical: canonicalGeneric(label, catalog),
      inVerifiedCatalog: catalog.some((m) => {
        const g = normalizeDrugName(m.genericName);
        const c = canonicalGeneric(label, catalog);
        return g.includes(c) || c.includes(g.split(" ")[0]);
      }),
    }));

    const knownGenericSet = new Set(
      allInteractions.flatMap((i) => [i.drugA, i.drugB])
    );

    const foundInteractions: Array<{
      id: string;
      pair: [string, string];
      canonicalPair: [string, string];
      severity: string;
      title: string;
      plainSummary: string;
      mechanism: string;
      recommendedAction: string;
      sourceName: string;
      sourceUrl: string;
      lastVerifiedDate: string;
    }> = [];

    const duplicateIngredients: Array<{ pair: [string, string]; ingredient: string }> = [];
    const noRecordPairs: Array<{
      pair: [string, string];
      reason: "no_record_in_local_set" | "medicine_not_in_verified_catalog";
    }> = [];

    const seenPairKeys = new Set<string>();

    for (let i = 0; i < resolved.length; i++) {
      for (let j = i + 1; j < resolved.length; j++) {
        const rA = resolved[i];
        const rB = resolved[j];

        if (rA.canonical === rB.canonical) {
          duplicateIngredients.push({
            pair: [rA.input, rB.input],
            ingredient: rA.canonical,
          });
          continue;
        }

        const [sortedA, sortedB] = [rA.canonical, rB.canonical].sort();
        const key = `${sortedA}::${sortedB}`;
        if (seenPairKeys.has(key)) continue;
        seenPairKeys.add(key);

        const match = allInteractions.find(
          (row) => row.drugA === sortedA && row.drugB === sortedB
        );

        if (match) {
          const t = match.translations?.[lang];
          foundInteractions.push({
            id: match.id,
            pair: [rA.input, rB.input],
            canonicalPair: [sortedA, sortedB],
            severity: match.severity,
            title: t?.title || match.title,
            plainSummary: t?.plainSummary || match.plainSummary,
            mechanism: match.mechanism,
            recommendedAction: t?.recommendedAction || match.recommendedAction,
            sourceName: match.sourceName,
            sourceUrl: match.sourceUrl,
            lastVerifiedDate: match.lastVerifiedDate,
          });
        } else {
          const bothKnown =
            rA.inVerifiedCatalog &&
            rB.inVerifiedCatalog &&
            (knownGenericSet.has(sortedA) || knownGenericSet.has(sortedB));
          noRecordPairs.push({
            pair: [rA.input, rB.input],
            reason: bothKnown
              ? "no_record_in_local_set"
              : "medicine_not_in_verified_catalog",
          });
        }
      }
    }

    const severityRank: Record<string, number> = {
      MAJOR: 0,
      MODERATE: 1,
      MINOR: 2,
    };
    foundInteractions.sort(
      (a, b) => (severityRank[a.severity] ?? 3) - (severityRank[b.severity] ?? 3)
    );

    const unverifiedInputs = resolved
      .filter((r) => !r.inVerifiedCatalog)
      .map((r) => r.input);

    return NextResponse.json({
      checkedMedicines: resolved,
      interactions: foundInteractions,
      duplicateIngredients,
      noRecordPairs,
      unverifiedInputs,
      evidenceComplete: false, // Honest medical safety: never claim 100% completeness without a clinician!
      safetyNotice:
        "No documented interaction in this reference tool does NOT guarantee a combination is safe for you. Personal factors like age, kidney/liver health, herbal remedies, and exact doses matter. Always verify with a qualified doctor or licensed pharmacist.",
      lastVerifiedDate: "2025-02-15",
    });
  } catch (err) {
    console.error("[POST /api/interactions/check]", err);
    return NextResponse.json(
      { error: "Unable to run interaction check right now." },
      { status: 500 }
    );
  }
}
