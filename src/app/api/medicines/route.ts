import { NextResponse } from "next/server";
import { db } from "@/db";
import { medicines } from "@/db/schema";
import { localizeMedicine } from "@/lib/medicine-localize";
import { ensureDatabaseSeeded } from "@/db/ensure-seeded";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

interface ExternalFdaSummary {
  brandName: string;
  genericName: string;
  manufacturer: string;
  purpose: string;
  warnings: string;
  sourceName: string;
  sourceUrl: string;
  lastUpdated: string;
}

async function fetchOpenFdaFallback(query: string): Promise<ExternalFdaSummary[]> {
  const safe = query.replace(/[^a-zA-Z0-9\s-]/g, "").trim();
  if (safe.length < 3) return [];
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.fda.gov/drug/label.json?search=(openfda.generic_name:"${encodeURIComponent(
      safe
    )}"+openfda.brand_name:"${encodeURIComponent(safe)}")&limit=3`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        openfda?: {
          brand_name?: string[];
          generic_name?: string[];
          manufacturer_name?: string[];
        };
        indications_and_usage?: string[];
        purpose?: string[];
        warnings?: string[];
        effective_time?: string;
      }>;
    };
    return (data.results ?? []).map((r) => ({
      brandName: r.openfda?.brand_name?.[0] ?? safe,
      genericName: r.openfda?.generic_name?.[0] ?? "See official label",
      manufacturer: r.openfda?.manufacturer_name?.[0] ?? "U.S. Label Holder",
      purpose: (
        r.purpose?.[0] ||
        r.indications_and_usage?.[0] ||
        "Refer to full official drug label or ask a pharmacist."
      ).slice(0, 320),
      warnings: (
        r.warnings?.[0] || "Check with a qualified doctor or pharmacist before use."
      ).slice(0, 320),
      sourceName: "U.S. openFDA Official Drug Labeling API (Free Public Dataset)",
      sourceUrl: "https://open.fda.gov/apis/drug/label/",
      lastUpdated: r.effective_time
        ? `${r.effective_time.slice(0, 4)}-${r.effective_time.slice(4, 6)}-${r.effective_time.slice(6, 8)}`
        : "Public FDA label",
    }));
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const filter = (searchParams.get("filter") ?? "all").toLowerCase();
    const lang = (searchParams.get("lang") ?? "en").toLowerCase();
    const includeExternal = searchParams.get("openfda") === "1";

    const allRows = await db
      .select()
      .from(medicines)
      .orderBy(asc(medicines.genericName));

    let filtered = allRows;

    if (filter === "otc") {
      filtered = filtered.filter((m) => m.prescriptionStatus === "OTC");
    } else if (filter === "rx") {
      filtered = filtered.filter((m) => m.prescriptionStatus !== "OTC");
    } else if (filter === "essential") {
      filtered = filtered.filter((m) => m.isEssentialMedicine);
    }

    if (q) {
      const terms = q.split(/\s+/).filter(Boolean);
      filtered = filtered.filter((m) => {
        const haystack = [
          m.genericName,
          m.strength,
          m.drugClass,
          m.dosageForm,
          m.manufacturerExample,
          ...m.brandNames,
          m.searchKeywords,
        ]
          .join(" ")
          .toLowerCase();
        return terms.every((term) => haystack.includes(term));
      });
    }

    const localized = filtered.map((m) => localizeMedicine(m, lang));

    let externalFdaResults: ExternalFdaSummary[] = [];
    if (includeExternal && q.length >= 3) {
      externalFdaResults = await fetchOpenFdaFallback(q);
    }

    return NextResponse.json({
      medicines: localized,
      total: localized.length,
      catalogTotal: allRows.length,
      externalFdaResults,
      disclaimer:
        "Reference catalog verified from NLEM India 2022 / CDSCO / WHO / MedlinePlus. Periodic local cache — always verify with the physical strip and a qualified pharmacist.",
    });
  } catch (err) {
    console.error("[GET /api/medicines]", err);
    return NextResponse.json(
      { error: "Unable to load verified medicine catalog." },
      { status: 500 }
    );
  }
}
