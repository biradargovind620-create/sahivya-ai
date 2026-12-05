import type { medicines, MedicineTranslation } from "@/db/schema";
import { getLanguageMeta } from "./languages";

export type MedicineRow = typeof medicines.$inferSelect;

export interface LocalizedMedicine {
  id: string;
  slug: string;
  genericName: string;
  englishGenericName: string;
  brandNames: string[];
  strength: string;
  dosageForm: string;
  manufacturerExample: string;
  drugClass: string;
  prescriptionStatus: string;
  janAushadhiAvailable: boolean;
  isEssentialMedicine: boolean;
  iconType: string;
  whatIsIt: string;
  usedFor: string[];
  howItWorks: string;
  precautions: string[];
  sideEffectsCommon: string[];
  sideEffectsSerious: string[];
  interactionsSummary: string[];
  storageInstructions: string;
  expiryGuidance: string;
  whenToSeeDoctor: string[];
  childWarning: string;
  pregnancyWarning: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  translationCoverage: "native_verified" | "partial_native" | "english_reference";
  translationNote: string | null;
}

export function localizeMedicine(
  med: MedicineRow,
  langCode: string
): LocalizedMedicine {
  const code = langCode || "en";
  const t: Partial<MedicineTranslation> =
    (med.translations && med.translations[code]) || {};
  const meta = getLanguageMeta(code);

  const translatedFieldCount = Object.values(t).filter((v) =>
    Array.isArray(v) ? v.length > 0 : Boolean(v)
  ).length;

  let translationCoverage: LocalizedMedicine["translationCoverage"] =
    "english_reference";
  let translationNote: string | null = null;

  if (code === "en") {
    translationCoverage = "native_verified";
  } else if (translatedFieldCount >= 8) {
    translationCoverage = "native_verified";
  } else if (translatedFieldCount > 0) {
    translationCoverage = "partial_native";
    translationNote = `Key sections are translated into ${meta.nativeName} (${meta.englishName}). Remaining clinical details are shown in simple verified English to avoid inaccurate auto-translation.`;
  } else {
    translationCoverage = "english_reference";
    translationNote = `All menus, headers, and safety labels are shown in ${meta.nativeName} (${meta.englishName}). Detailed medical facts are kept in simple verified English so no critical warning is mistranslated.`;
  }

  return {
    id: med.id,
    slug: med.slug,
    genericName: t.genericName || med.genericName,
    englishGenericName: med.genericName,
    brandNames: med.brandNames,
    strength: med.strength,
    dosageForm: t.dosageForm || med.dosageForm,
    manufacturerExample: med.manufacturerExample,
    drugClass: t.drugClass || med.drugClass,
    prescriptionStatus: med.prescriptionStatus,
    janAushadhiAvailable: med.janAushadhiAvailable,
    isEssentialMedicine: med.isEssentialMedicine,
    iconType: med.iconType,
    whatIsIt: t.whatIsIt || med.whatIsIt,
    usedFor: t.usedFor && t.usedFor.length > 0 ? t.usedFor : med.usedFor,
    howItWorks: t.howItWorks || med.howItWorks,
    precautions:
      t.precautions && t.precautions.length > 0 ? t.precautions : med.precautions,
    sideEffectsCommon:
      t.sideEffectsCommon && t.sideEffectsCommon.length > 0
        ? t.sideEffectsCommon
        : med.sideEffectsCommon,
    sideEffectsSerious:
      t.sideEffectsSerious && t.sideEffectsSerious.length > 0
        ? t.sideEffectsSerious
        : med.sideEffectsSerious,
    interactionsSummary:
      t.interactionsSummary && t.interactionsSummary.length > 0
        ? t.interactionsSummary
        : med.interactionsSummary,
    storageInstructions: t.storageInstructions || med.storageInstructions,
    expiryGuidance: t.expiryGuidance || med.expiryGuidance,
    whenToSeeDoctor:
      t.whenToSeeDoctor && t.whenToSeeDoctor.length > 0
        ? t.whenToSeeDoctor
        : med.whenToSeeDoctor,
    childWarning: t.childWarning || med.childWarning,
    pregnancyWarning: t.pregnancyWarning || med.pregnancyWarning,
    sourceName: med.sourceName,
    sourceUrl: med.sourceUrl,
    lastVerifiedDate: med.lastVerifiedDate,
    translationCoverage,
    translationNote,
  };
}
