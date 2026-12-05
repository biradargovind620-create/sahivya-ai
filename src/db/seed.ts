import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  users,
  familyProfiles,
  medicines,
  drugInteractions,
  savedMedicines,
  reminders,
  reminderLogs,
  scanHistory,
  aiConversations,
} from "./schema";
import { VERIFIED_MEDICINES } from "./seed-medicines";
import { VERIFIED_INTERACTIONS } from "./seed-interactions";
import { encryptSensitiveText } from "../lib/crypto";
import { eq } from "drizzle-orm";

function isoDateOffset(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function monthLabelFromIso(iso: string): string {
  const [y, m] = iso.split("-");
  return `${m}/${y}`;
}

export async function runSeed() {
  console.log("[MedCheck AI Seed] Seeding verified Indian medicines...");
  for (const med of VERIFIED_MEDICINES) {
    await db
      .insert(medicines)
      .values({
        id: med.id,
        slug: med.slug,
        genericName: med.genericName,
        brandNames: med.brandNames,
        strength: med.strength,
        dosageForm: med.dosageForm,
        manufacturerExample: med.manufacturerExample,
        drugClass: med.drugClass,
        prescriptionStatus: med.prescriptionStatus,
        janAushadhiAvailable: med.janAushadhiAvailable,
        isEssentialMedicine: med.isEssentialMedicine,
        iconType: med.iconType,
        whatIsIt: med.whatIsIt,
        usedFor: med.usedFor,
        howItWorks: med.howItWorks,
        precautions: med.precautions,
        sideEffectsCommon: med.sideEffectsCommon,
        sideEffectsSerious: med.sideEffectsSerious,
        interactionsSummary: med.interactionsSummary,
        storageInstructions: med.storageInstructions,
        expiryGuidance: med.expiryGuidance,
        whenToSeeDoctor: med.whenToSeeDoctor,
        childWarning: med.childWarning,
        pregnancyWarning: med.pregnancyWarning,
        sourceName: med.sourceName,
        sourceUrl: med.sourceUrl,
        lastVerifiedDate: med.lastVerifiedDate,
        translations: med.translations,
        searchKeywords: med.searchKeywords.toLowerCase(),
      })
      .onConflictDoUpdate({
        target: medicines.slug,
        set: {
          genericName: med.genericName,
          brandNames: med.brandNames,
          strength: med.strength,
          dosageForm: med.dosageForm,
          manufacturerExample: med.manufacturerExample,
          drugClass: med.drugClass,
          prescriptionStatus: med.prescriptionStatus,
          janAushadhiAvailable: med.janAushadhiAvailable,
          isEssentialMedicine: med.isEssentialMedicine,
          whatIsIt: med.whatIsIt,
          usedFor: med.usedFor,
          howItWorks: med.howItWorks,
          precautions: med.precautions,
          sideEffectsCommon: med.sideEffectsCommon,
          sideEffectsSerious: med.sideEffectsSerious,
          interactionsSummary: med.interactionsSummary,
          storageInstructions: med.storageInstructions,
          expiryGuidance: med.expiryGuidance,
          whenToSeeDoctor: med.whenToSeeDoctor,
          childWarning: med.childWarning,
          pregnancyWarning: med.pregnancyWarning,
          sourceName: med.sourceName,
          sourceUrl: med.sourceUrl,
          lastVerifiedDate: med.lastVerifiedDate,
          translations: med.translations,
          searchKeywords: med.searchKeywords.toLowerCase(),
        },
      });
  }
  console.log(`[MedCheck AI Seed] Upserted ${VERIFIED_MEDICINES.length} verified medicines.`);

  console.log("[MedCheck AI Seed] Seeding verified drug interactions...");
  for (const item of VERIFIED_INTERACTIONS) {
    const [a, b] = [item.drugA.toLowerCase(), item.drugB.toLowerCase()].sort();
    await db
      .insert(drugInteractions)
      .values({
        id: item.id,
        drugA: a,
        drugB: b,
        severity: item.severity,
        title: item.title,
        plainSummary: item.plainSummary,
        mechanism: item.mechanism,
        recommendedAction: item.recommendedAction,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl,
        lastVerifiedDate: item.lastVerifiedDate,
        translations: item.translations,
      })
      .onConflictDoUpdate({
        target: [drugInteractions.drugA, drugInteractions.drugB],
        set: {
          severity: item.severity,
          title: item.title,
          plainSummary: item.plainSummary,
          mechanism: item.mechanism,
          recommendedAction: item.recommendedAction,
          sourceName: item.sourceName,
          sourceUrl: item.sourceUrl,
          lastVerifiedDate: item.lastVerifiedDate,
          translations: item.translations,
        },
      });
  }
  console.log(`[MedCheck AI Seed] Upserted ${VERIFIED_INTERACTIONS.length} verified interactions.`);

  // Demo family account
  const demoUserId = "user-demo-asha-sharma";
  const demoEmail = "asha.sharma@medcheck.in";
  const existingDemo = await db
    .select()
    .from(users)
    .where(eq(users.email, demoEmail))
    .limit(1);

  if (existingDemo.length === 0) {
    console.log("[MedCheck AI Seed] Creating seeded demo family account (Asha Sharma)...");
    const passwordHash = await bcrypt.hash("MedCheck@2025", 12);

    await db.insert(users).values({
      id: demoUserId,
      fullName: "Asha Sharma",
      email: demoEmail,
      phone: "+91 98450 11223",
      passwordHash,
      preferredLang: "en",
      languageConfirmed: true,
      textScale: "large",
      theme: "light",
      highContrast: false,
      voiceAutoRead: false,
      consentAccepted: true,
      consentAcceptedAt: new Date(),
      role: "USER",
    });

    // Family Profiles (AES-256-GCM encrypted sensitive notes)
    const profiles = [
      {
        id: "prof-asha-self",
        userId: demoUserId,
        name: "Asha Sharma",
        relationship: "Self",
        age: 42,
        ageGroup: "adult",
        isPregnantOrNursing: false,
        avatarColor: "#0D6E6E",
        bloodGroup: "B+",
        allergiesEncrypted: encryptSensitiveText("None known"),
        conditionsEncrypted: encryptSensitiveText("Mild hypothyroidism (regular TSH monitoring)"),
        notesEncrypted: encryptSensitiveText("Primary family caregiver. Doctor: Dr. Meera Nair (Bengaluru)."),
        caregiverConsent: true,
      },
      {
        id: "prof-ramesh-father",
        userId: demoUserId,
        name: "Ramesh Sharma",
        relationship: "Father",
        age: 71,
        ageGroup: "senior",
        isPregnantOrNursing: false,
        avatarColor: "#1D5FA7",
        bloodGroup: "O+",
        allergiesEncrypted: encryptSensitiveText("Penicillin allergy (mild skin rash in 2018)"),
        conditionsEncrypted: encryptSensitiveText("Type 2 Diabetes, High Blood Pressure, High Cholesterol"),
        notesEncrypted: encryptSensitiveText("Prefers Hindi audio readout and extra-large text."),
        caregiverConsent: true,
      },
      {
        id: "prof-kavita-mother",
        userId: demoUserId,
        name: "Kavita Sharma",
        relationship: "Mother",
        age: 66,
        ageGroup: "senior",
        isPregnantOrNursing: false,
        avatarColor: "#6D28D9",
        bloodGroup: "A+",
        allergiesEncrypted: encryptSensitiveText("Dust allergy, mild sensitivity to NSAID painkillers"),
        conditionsEncrypted: encryptSensitiveText("Acidity / GERD, Mild Vitamin D deficiency"),
        notesEncrypted: encryptSensitiveText("Remind to check BP every Sunday morning."),
        caregiverConsent: true,
      },
      {
        id: "prof-aarav-child",
        userId: demoUserId,
        name: "Aarav Sharma",
        relationship: "Child",
        age: 9,
        ageGroup: "child",
        isPregnantOrNursing: false,
        avatarColor: "#B45309",
        bloodGroup: "B+",
        allergiesEncrypted: encryptSensitiveText("Seasonal pollen allergy"),
        conditionsEncrypted: encryptSensitiveText("Mild childhood asthma — carries prescribed inhaler"),
        notesEncrypted: encryptSensitiveText("Always verify pediatric medicines with Dr. Kulkarni."),
        caregiverConsent: true,
      },
    ];

    for (const p of profiles) {
      await db.insert(familyProfiles).values(p).onConflictDoNothing();
    }

    // Saved Medicines / Expiry Cabinet
    const expiringSoonIso = isoDateOffset(22);
    const expiringSafe1 = "2027-08-31";
    const expiringSafe2 = "2027-03-31";
    const expiringSafe3 = "2026-11-30";
    const expiredIso = "2024-01-31";

    const cabinetItems = [
      {
        id: "sav-dolo-home",
        userId: demoUserId,
        profileId: "prof-asha-self",
        medicineId: "med-paracetamol-650",
        customName: "Paracetamol 650 mg",
        brandName: "Dolo-650",
        strength: "650 mg",
        expiryDate: expiringSafe1,
        expiryMonthLabel: "08/2027",
        batchNumber: "DL2408A",
        scannedSource: true,
        scanConfidence: 94,
        notes: "Adult home first-aid box (NOT for Aarav).",
        disposed: false,
      },
      {
        id: "sav-cetirizine-expired",
        userId: demoUserId,
        profileId: "prof-kavita-mother",
        medicineId: "med-cetirizine-10",
        customName: "Cetirizine 10 mg",
        brandName: "Okacet",
        strength: "10 mg",
        expiryDate: expiredIso,
        expiryMonthLabel: "01/2024",
        batchNumber: "OK2211C",
        scannedSource: true,
        scanConfidence: 89,
        notes: "Found in old travel pouch — needs safe disposal!",
        disposed: false,
      },
      {
        id: "sav-pan40-soon",
        userId: demoUserId,
        profileId: "prof-kavita-mother",
        medicineId: "med-pantoprazole-40",
        customName: "Pantoprazole 40 mg",
        brandName: "Pan-40",
        strength: "40 mg",
        expiryDate: expiringSoonIso,
        expiryMonthLabel: monthLabelFromIso(expiringSoonIso),
        batchNumber: "PN2305K",
        scannedSource: false,
        scanConfidence: null,
        notes: "Expiring soon — ask pharmacist during next refill.",
        disposed: false,
      },
      {
        id: "sav-metformin-dad",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        medicineId: "med-metformin-500",
        customName: "Metformin 500 mg",
        brandName: "Glycomet 500",
        strength: "500 mg",
        expiryDate: expiringSafe2,
        expiryMonthLabel: "03/2027",
        batchNumber: "GL2501M",
        scannedSource: false,
        scanConfidence: null,
        notes: "Refilled at Jan Aushadhi / local pharmacy.",
        disposed: false,
      },
      {
        id: "sav-amlodipine-dad",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        medicineId: "med-amlodipine-5",
        customName: "Amlodipine 5 mg",
        brandName: "Amlong 5",
        strength: "5 mg",
        expiryDate: expiringSafe3,
        expiryMonthLabel: "11/2026",
        batchNumber: "AM2409R",
        scannedSource: false,
        scanConfidence: null,
        notes: "Morning BP strip.",
        disposed: false,
      },
      {
        id: "sav-asthalin-aarav",
        userId: demoUserId,
        profileId: "prof-aarav-child",
        medicineId: "med-salbutamol-100",
        customName: "Salbutamol Inhaler",
        brandName: "Asthalin 100 mcg",
        strength: "100 mcg / puff",
        expiryDate: "2027-06-30",
        expiryMonthLabel: "06/2027",
        batchNumber: "AS2502P",
        scannedSource: false,
        scanConfidence: null,
        notes: "Keep with spacer inside school emergency pouch.",
        disposed: false,
      },
    ];

    for (const item of cabinetItems) {
      await db.insert(savedMedicines).values(item).onConflictDoNothing();
    }

    // Active Medicine Reminders (strictly user/prescription instructions)
    const allDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const todayIso = isoDateOffset(0);
    const yesterdayIso = isoDateOffset(-1);

    const seedReminders = [
      {
        id: "rem-asha-thyro",
        userId: demoUserId,
        profileId: "prof-asha-self",
        medicineId: "med-levothyroxine-50",
        medicineName: "Thyronorm 50 mcg (Levothyroxine)",
        userEnteredInstruction: "Per Dr. Meera Nair's prescription: take with plain water before morning tea",
        scheduleTimes: ["07:00"],
        mealTiming: "before_food",
        daysOfWeek: allDays,
        startDate: isoDateOffset(-30),
        endDate: null,
        doctorName: "Dr. Meera Nair",
        isActive: true,
      },
      {
        id: "rem-ramesh-amlodipine",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        medicineId: "med-amlodipine-5",
        medicineName: "Amlong 5 mg (Amlodipine)",
        userEnteredInstruction: "Per prescription slip dated 10 Jan: morning blood pressure tablet after breakfast",
        scheduleTimes: ["08:30"],
        mealTiming: "after_food",
        daysOfWeek: allDays,
        startDate: isoDateOffset(-60),
        endDate: null,
        doctorName: "Dr. R. Deshmukh",
        isActive: true,
      },
      {
        id: "rem-ramesh-metformin",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        medicineId: "med-metformin-500",
        medicineName: "Glycomet 500 mg (Metformin)",
        userEnteredInstruction: "Per prescription slip: morning and night after meals (check blood sugar weekly)",
        scheduleTimes: ["09:00", "21:00"],
        mealTiming: "after_food",
        daysOfWeek: allDays,
        startDate: isoDateOffset(-60),
        endDate: null,
        doctorName: "Dr. R. Deshmukh",
        isActive: true,
      },
      {
        id: "rem-ramesh-atorva",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        medicineId: "med-atorvastatin-10",
        medicineName: "Atorva 10 mg (Atorvastatin)",
        userEnteredInstruction: "Per prescription slip: night-time cholesterol tablet after dinner",
        scheduleTimes: ["21:30"],
        mealTiming: "after_food",
        daysOfWeek: allDays,
        startDate: isoDateOffset(-45),
        endDate: null,
        doctorName: "Dr. R. Deshmukh",
        isActive: true,
      },
      {
        id: "rem-kavita-pan40",
        userId: demoUserId,
        profileId: "prof-kavita-mother",
        medicineId: "med-pantoprazole-40",
        medicineName: "Pan-40 (Pantoprazole 40 mg)",
        userEnteredInstruction: "Per Dr. Nair: swallow whole before breakfast (review at next visit)",
        scheduleTimes: ["07:30"],
        mealTiming: "before_food",
        daysOfWeek: allDays,
        startDate: isoDateOffset(-10),
        endDate: isoDateOffset(20),
        doctorName: "Dr. Meera Nair",
        isActive: true,
      },
      {
        id: "rem-kavita-vitd",
        userId: demoUserId,
        profileId: "prof-kavita-mother",
        medicineId: "med-vitamin-d3-60k",
        medicineName: "Uprise-D3 60,000 IU (Weekly)",
        userEnteredInstruction: "Per prescription: ONCE A WEEK only (Sundays after lunch with milk)",
        scheduleTimes: ["13:30"],
        mealTiming: "after_food",
        daysOfWeek: ["SUN"],
        startDate: isoDateOffset(-21),
        endDate: isoDateOffset(35),
        doctorName: "Dr. Meera Nair",
        isActive: true,
      },
    ];

    for (const r of seedReminders) {
      await db.insert(reminders).values(r).onConflictDoNothing();
    }

    // Reminder Logs for Today & Yesterday
    const logs = [
      {
        id: "log-1",
        reminderId: "rem-asha-thyro",
        userId: demoUserId,
        profileId: "prof-asha-self",
        scheduledDate: todayIso,
        scheduledTime: "07:00",
        status: "TAKEN",
        note: "Taken before tea",
      },
      {
        id: "log-2",
        reminderId: "rem-kavita-pan40",
        userId: demoUserId,
        profileId: "prof-kavita-mother",
        scheduledDate: todayIso,
        scheduledTime: "07:30",
        status: "TAKEN",
        note: null,
      },
      {
        id: "log-3",
        reminderId: "rem-ramesh-amlodipine",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        scheduledDate: todayIso,
        scheduledTime: "08:30",
        status: "TAKEN",
        note: "BP checked: 128/80",
      },
      {
        id: "log-4",
        reminderId: "rem-ramesh-metformin",
        userId: demoUserId,
        profileId: "prof-ramesh-father",
        scheduledDate: yesterdayIso,
        scheduledTime: "21:00",
        status: "MISSED",
        note: "Fell asleep early — will follow normal schedule, never double up without doctor advice",
      },
      {
        id: "log-5",
        reminderId: "rem-asha-thyro",
        userId: demoUserId,
        profileId: "prof-asha-self",
        scheduledDate: yesterdayIso,
        scheduledTime: "07:00",
        status: "TAKEN",
        note: null,
      },
    ];

    for (const l of logs) {
      await db.insert(reminderLogs).values(l).onConflictDoNothing();
    }

    // Scan History
    await db
      .insert(scanHistory)
      .values([
        {
          id: "scan-demo-1",
          userId: demoUserId,
          extractedText: "DOLO 650 Paracetamol Tablets IP 650 mg Micro Labs EXP 08/2027",
          detectedName: "Paracetamol (Acetaminophen)",
          detectedStrength: "650 mg",
          detectedBrand: "Dolo-650",
          detectedManufacturer: "Micro Labs",
          detectedExpiry: "2027-08-31",
          confidence: 94,
          matchedMedicineId: "med-paracetamol-650",
          userConfirmed: true,
          status: "CONFIRMED",
        },
        {
          id: "scan-demo-2",
          userId: demoUserId,
          extractedText: "CETIRIZINE 10 mg Tablets IP Okacet Cipla EXP 01/2024",
          detectedName: "Cetirizine Hydrochloride",
          detectedStrength: "10 mg",
          detectedBrand: "Okacet",
          detectedManufacturer: "Cipla",
          detectedExpiry: "2024-01-31",
          confidence: 89,
          matchedMedicineId: "med-cetirizine-10",
          userConfirmed: true,
          status: "CONFIRMED",
        },
      ])
      .onConflictDoNothing();

    // Seeded friendly AI conversation messages
    await db
      .insert(aiConversations)
      .values([
        {
          id: "msg-demo-1",
          userId: demoUserId,
          languageCode: "en",
          role: "user",
          content: "What is the difference between a generic medicine and a brand name?",
          isEmergency: false,
          isAiGenerated: false,
        },
        {
          id: "msg-demo-2",
          userId: demoUserId,
          languageCode: "en",
          role: "assistant",
          content:
            "Great question! A **generic name** is the actual medicine ingredient inside the tablet — for example, **Paracetamol**. A **brand name** is the company's label name printed in big letters — such as *Dolo-650*, *Calpol*, or *Crocin*.\n\n**In simple words:** Just like clean drinking water sold under different bottle brands, approved generic medicines (such as at **PMBJP Jan Aushadhi Kendras**) contain the same active ingredient and strength as branded strips, often at a lower price.\n\n**Important safety tip:** Always check the generic ingredient and strength (mg/mcg) with a qualified pharmacist before switching — especially for thyroid (Levothyroxine), heart, or seizure medicines.",
          isEmergency: false,
          isAiGenerated: true,
          verifiedSourceLabel: "CDSCO / PMBJP Jan Aushadhi Education Guide",
        },
      ])
      .onConflictDoNothing();

    console.log("[MedCheck AI Seed] Demo family data seeded cleanly!");
  } else {
    console.log("[MedCheck AI Seed] Demo user already exists — preserving user edits.");
  }
}

// Execute when run directly via `npx tsx src/db/seed.ts`
const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"));

if (isDirectRun) {
  runSeed()
    .then(() => {
      console.log("[MedCheck AI Seed] Complete.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("[MedCheck AI Seed] Error:", err);
      process.exit(1);
    });
}
