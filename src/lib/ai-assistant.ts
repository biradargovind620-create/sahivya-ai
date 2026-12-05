import { db } from "@/db";
import { medicines } from "@/db/schema";
import { getLanguageMeta } from "./languages";
import {
  detectMedicalEmergency,
  isPrescriptionOrDosageRequest,
} from "./medical-safety";
import { localizeMedicine } from "./medicine-localize";

export interface AiReplyResult {
  content: string;
  isEmergency: boolean;
  isAiGenerated: boolean;
  referencedMedicineSlug: string | null;
  verifiedSourceLabel: string;
  engineMode: "verified-local-opensource" | "llm-assisted-grounded";
  emergencyReason?: string;
}

interface GlossaryEntry {
  patterns: RegExp;
  source: string;
  en: string;
  hi?: string;
  kn?: string;
  ta?: string;
  te?: string;
  mr?: string;
  ur?: string;
}

const MEDICAL_GLOSSARY: GlossaryEntry[] = [
  {
    patterns: /\b(generic|brand|jan aushadhi|pmbjp|same salt|जेनेरिक|ब्रांड|जन औषधि|ಜೆನೆರಿಕ್|ஜெனரிக்)\b/i,
    source: "CDSCO / PMBJP Jan Aushadhi Education Guide",
    en: "A **generic name** is the real medicine ingredient inside the tablet (for example, **Paracetamol** or **Metformin**). A **brand name** is the company's label printed in big letters (like *Dolo-650* or *Glycomet*).\n\nApproved generic medicines contain the **same active ingredient and strength** as branded packs, often at a lower cost (including at **PMBJP Jan Aushadhi Kendras**).\n\n**Safety tip:** Always confirm the exact ingredient and strength (`mg` vs `mcg`) with your pharmacist before switching — especially for thyroid, heart, blood-thinner, or seizure medicines.",
    hi: "**जेनेरिक नाम** दवा के अंदर मौजूद असली तत्व (सॉल्ट) का नाम होता है — जैसे **पैरासिटामोल**। **ब्रांड नाम** कंपनी का व्यापारिक नाम है — जैसे *Dolo-650* या *Calpol*।\n\nमान्यता प्राप्त जेनेरिक दवाओं (जैसे **जन औषधि केंद्र**) में वही सक्रिय दवा और वही ताकत होती है, लेकिन कीमत अक्सर कम होती है।\n\n**सुरक्षा सलाह:** दवा बदलने से पहले फार्मासिस्ट से असली नाम और मात्रा (`mg`/`mcg`) ज़रूर मिला लें — खासकर थायरॉइड, दिल या मिर्गी की दवाओं में।",
    kn: "**ಜೆನೆರಿಕ್ ಹೆಸರು** ಎಂದರೆ ಮಾತ್ರೆಯ ಒಳಗಿರುವ ನಿಜವಾದ ಔಷಧೀಯ ಅಂಶ (ಉದಾ: **ಪ್ಯಾರಸಿಟಮಾಲ್**). **ಬ್ರಾಂಡ್ ಹೆಸರು** ಕಂಪನಿಯು ಇಡುವ ಹೆಸರು (ಉದಾ: *Dolo-650*).\n\nಅಧಿಕೃತ ಜೆನೆರಿಕ್ ಔಷಧಿಗಳು (**ಜನ ಔಷಧಿ ಕೇಂದ್ರ**) ಅದೇ ಶಕ್ತಿಯನ್ನು ಹೊಂದಿದ್ದು ಸಾಮಾನ್ಯವಾಗಿ ಕಡಿಮೆ ಬೆಲೆಗೆ ಸಿಗುತ್ತವೆ. ಬದಲಾಯಿಸುವ ಮೊದಲು ಫಾರ್ಮಸಿಸ್ಟ್ ಜೊತೆ ಪರಿಶೀಲಿಸಿ.",
  },
  {
    patterns: /\b(red line|schedule h|schedule h1|rx|prescription only|लाल पट्टी|शेड्यूल|पर्ची)\b/i,
    source: "CDSCO Drugs & Cosmetics Rules (India)",
    en: "In India, **Rx** and the **vertical red line** on a medicine strip mean it is a **Schedule H or H1 prescription medicine**.\n\n• **Do NOT** buy or take red-line medicines without a qualified doctor's prescription.\n• **Schedule H1** (mostly stronger antibiotics and controlled medicines) carries a bold red warning box because misusing antibiotics creates dangerous drug resistance.\n• Never share leftover prescription strips with friends or family.",
    hi: "भारत में दवा के पत्ते पर **Rx** या **लाल खड़ी पट्टी (Red Line)** का मतलब है कि यह **डॉक्टर की पर्ची वाली दवा (Schedule H / H1)** है।\n\n• इसे डॉक्टर की पर्ची के बिना न खरीदें और न खाएं।\n• **Schedule H1** पर लाल चेतावनी बॉक्स होता है (खासकर मजबूत एंटीबायोटिक के लिए)।\n• बची हुई पर्ची वाली दवा कभी दूसरों को न दें।",
  },
  {
    patterns: /\b(\bip\b|indian pharmacopoeia|\bbp\b|\busp\b|i\.p\.)\b/i,
    source: "Indian Pharmacopoeia Commission (IPC)",
    en: "When you see **IP** after a medicine name (for example, *Paracetamol Tablets IP*), it stands for **Indian Pharmacopoeia**. It means the tablet is manufactured to meet India's official government quality, purity, and strength standards set by the Indian Pharmacopoeia Commission.",
    hi: "दवा के नाम के बाद **IP** (जैसे *Paracetamol IP*) का मतलब **इंडियन फार्माकोपिया** है। इसका अर्थ है कि दवा भारत सरकार के आधिकारिक गुणवत्ता, शुद्धता और मानक के अनुसार बनाई गई है।",
  },
  {
    patterns: /\b(\bsr\b|\bxr\b|\bcr\b|\ber\b|\bdr\b|sustained release|extended release|gastro.?resistant|enteric|crush|chew|तोड़|चबा)\b/i,
    source: "MedlinePlus / Pharmaceutical Labeling Basics",
    en: "Letters like **SR** (Sustained Release), **XR/ER** (Extended Release), **CR** (Controlled Release), or **Gastro-resistant / Enteric Coated** mean the tablet has a special design to release medicine slowly or pass safely through stomach acid.\n\n**Very important:** Generally do **NOT** crush, break, or chew these tablets unless your doctor or pharmacist specifically confirms it is safe to do so.",
    hi: "दवा पर **SR / XR / ER / CR** या **Gastro-resistant** लिखा होने का मतलब है कि गोली को धीरे-धीरे असर करने या पेट के एसिड से बचने के लिए खास कोटिंग के साथ बनाया गया है।\n\n**ध्यान दें:** ऐसी गोलियों को बिना डॉक्टर या फार्मासिस्ट से पूछे **तोड़ें, पीसें या चबाएं नहीं**।",
  },
  {
    patterns: /\b(\bmg\b.*\bmcg\b|\bmcg\b|microgram|milligram|strength|ताकत)\b/i,
    source: "WHO Safe Medication Labels Guide",
    en: "**mg** means *milligram* and **mcg** (or `µg`) means *microgram*. **1 mg = 1,000 mcg!**\n\nFor example, thyroid tablets like Levothyroxine are measured in **mcg** (tiny doses like `50 mcg`), while Paracetamol is measured in **mg** (`650 mg`). Always read the exact unit on the strip carefully.",
    hi: "**mg** का मतलब *मिलीग्राम* और **mcg** का मतलब *माइक्रोग्राम* होता है। **1 mg = 1,000 mcg** होता है!\n\nथायरॉइड की दवा `mcg` (बहुत छोटी मात्रा) में होती है और पैरासिटामोल `mg` में। हमेशा पत्ते पर लिखी संख्या और इकाई ध्यान से पढ़ें।",
  },
  {
    patterns: /\b(antibiotic|viral|cold|flu|resistance|एंटीबायोटिक|जुकाम)\b/i,
    source: "WHO AWaRe Antibiotic Guide / ICMR",
    en: "**Antibiotics** (such as Amoxicillin or Azithromycin) only fight **bacterial** infections. They do **NOT** cure viral colds, runny noses, or ordinary viral flu.\n\nTaking antibiotics unnecessarily causes **antibiotic resistance**, making future infections harder to treat. Always let a doctor examine you before taking an antibiotic.",
    hi: "**एंटीबायोटिक** (जैसे एमोक्सिसिलिन या एज़िथ्रोमाइसिन) केवल **बैक्टीरिया** से होने वाले संक्रमण पर काम करते हैं। ये सामान्य **वायरल** सर्दी-जुकाम में काम नहीं करते।\n\nबेवजह एंटीबायोटिक लेने से शरीर में दवा का असर कम होने लगता है (रेज़िस्टेंस)। हमेशा डॉक्टर की जांच के बाद ही लें।",
  },
  {
    patterns: /\b(exp|expiry|expired|mfg|dispose|throw away|एक्सपायरी|तारीख|फेंक)\b/i,
    source: "CDSCO / FDA Safe Medicine Disposal Guidance",
    en: "**MFG** is the manufacturing date; **EXP** is the last safe date the manufacturer guarantees full quality (for example, `08/2027` usually means valid through the end of August 2027).\n\n• **Never** take an expired medicine.\n• **Never** flush tablets down the toilet or sink.\n• Mix expired tablets (un-crushed) with used tea leaves or wet soil in a sealed bag and place in dry trash away from children/animals — or return to a pharmacy take-back bin.",
    hi: "**MFG** बनाने की तारीख है और **EXP** अंतिम सुरक्षित तारीख है (जैसे `08/2027` का मतलब अगस्त 2027 के अंत तक)।\n\n• एक्सपायर्ड दवा कभी न खाएं।\n• इसे टॉयलेट या नाली में न बहाएं।\n• गोलियों को चायपत्ती या मिट्टी में मिलाकर बंद थैली में बच्चों से दूर कूड़ेदान में फेंकें या मेडिकल स्टोर के वापसी बॉक्स में दें।",
  },
  {
    patterns: /\b(side effect|allergy|allergic|difference|दुष्प्रभाव|एलर्जी)\b/i,
    source: "MedlinePlus Patient Safety Education",
    en: "A **mild side effect** is a known, manageable effect like mild sleepiness from Cetirizine or slight gas from Metformin.\n\nAn **allergic reaction** is your immune system overreacting — signs include itchy hives/rash, swollen lips/eyes/tongue, wheezing, or difficulty breathing. **Swelling of throat/face or trouble breathing is a MEDICAL EMERGENCY — call 108 or 112 right away.**",
    hi: "**आम दुष्प्रभाव** हल्का और ज्ञात असर होता है (जैसे एलर्जी की दवा से हल्की नींद आना)।\n\n**एलर्जी रिएक्शन** शरीर की तेज़ प्रतिक्रिया है — जैसे शरीर पर अचानक दाने/खुजली, होंठ/चेहरे/जीभ में सूजन या सांस फूलना। **चेहरे/गले में सूजन या सांस की दिक्कत आपातकाल है — तुरंत 108 या 112 पर कॉल करें।**",
  },
  {
    patterns: /\b(otc|over the counter|बिना पर्ची)\b/i,
    source: "CDSCO Consumer Medicine Basics",
    en: "**OTC (Over-the-Counter)** means everyday medicines commonly sold without a doctor's prescription (like WHO-formula ORS or basic Paracetamol). **Important:** Even OTC medicines can cause harm if taken incorrectly, doubled up, given to young children in adult strength, or taken alongside conflicting conditions.",
    hi: "**OTC** का मतलब है वे आम दवाएं जो बिना पर्ची के मिल सकती हैं (जैसे ORS या सामान्य पैरासिटामोल)। लेकिन ध्यान रहे — गलत मात्रा या अन्य दवा के साथ लेने पर OTC दवाएं भी नुकसान कर सकती हैं।",
  },
];

const EMERGENCY_MESSAGES: Record<string, string> = {
  en: "🚨 **URGENT MEDICAL EMERGENCY WARNING**\n\nYour message mentions a potentially life-threatening situation. **Do NOT wait to chat with an app or AI.**\n\n• **Call 108 (Ambulance — India)** or **112 (National Emergency Number)** immediately.\n• Or go straight to the nearest hospital emergency room.\n• If a medicine or substance was swallowed, bring the strip/bottle with you to show the emergency doctor.\n• For mental health crisis support in India: **Tele-MANAS 14416** (24×7 free multilingual helpline).",
  hi: "🚨 **अत्यंत ज़रूरी मेडिकल इमरजेंसी चेतावनी**\n\nआपके संदेश में गंभीर या जानलेवा स्थिति का संकेत है। **कृपया ऐप या AI से चैट करने में समय न गंवाएं।**\n\n• तुरंत **108 (एम्बुलेंस)** या **112 (राष्ट्रीय आपातकालीन नंबर)** पर कॉल करें।\n• या तुरंत नज़दीकी अस्पताल की इमरजेंसी में जाएं।\n• यदि कोई दवा ज़्यादा खा ली गई है, तो उसका पत्ता या बोतल डॉक्टर को दिखाने के लिए साथ ले जाएं।\n• मानसिक स्वास्थ्य सहायता (24×7): **Tele-MANAS 14416**।",
  kn: "🚨 **ತುರ್ತು ವೈದ್ಯಕೀಯ ಎಚ್ಚರಿಕೆ**\n\nನಿಮ್ಮ ಸಂದೇಶದಲ್ಲಿ ಗಂಭೀರ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯ ಸೂಚನೆ ಇದೆ. **AI ಜೊತೆ ಚಾಟ್ ಮಾಡಲು ಕಾಯಬೇಡಿ.**\n\n• ತಕ್ಷಣ **108 (ಆಂಬ್ಯುಲೆನ್ಸ್)** ಅಥವಾ **112** ಗೆ ಕರೆ ಮಾಡಿ.\n• ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಯ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ತಕ್ಷಣ ತೆರಳಿ.\n• ತೆಗೆದುಕೊಂಡ ಔಷಧಿಯ ಪ್ಯಾಕ್ ಅಥವಾ ಬಾಟಲಿಯನ್ನು ವೈದ್ಯರಿಗೆ ತೋರಿಸಲು ಜೊತೆಗೆ ಕೊಂಡೊಯ್ಯಿರಿ.",
};

const REFUSAL_MESSAGES: Record<string, string> = {
  en: "I'm a friendly **medicine information assistant**, not a doctor. For your safety, I **cannot** diagnose health conditions, prescribe medicines, calculate your personal dose, or advise you to start, stop, or change a treatment.\n\n**What I CAN help with right now:**\n• Explaining what a verified medicine is generally used for\n• Reading label terms (*Rx, IP, SR, generic vs brand*)\n• Explaining precautions, common side effects, and safe storage\n• Checking documented drug interactions in our reference list\n\nPlease speak with a **qualified doctor or licensed pharmacist** for personal dosing or treatment decisions. *(For children, pregnancy, or allergies, always ask a doctor directly.)*",
  hi: "मैं केवल **दवा की जानकारी देने वाला सहायक** हूँ, डॉक्टर नहीं। आपकी सुरक्षा के लिए मैं बीमारी की पहचान (diagnosis), दवा लिखना, आपकी खुराक तय करना या दवा बंद/शुरू करने की सलाह **नहीं** दे सकता।\n\n**मैं इनमें आपकी मदद कर सकता हूँ:**\n• किसी सत्यापित दवा का सामान्य उपयोग और सावधानियां समझाना\n• दवा के पत्ते पर लिखे शब्द (*Rx, IP, SR, जेनेरिक*) समझाना\n• आम और गंभीर दुष्प्रभाव व सुरक्षित रख-रखाव बताना\n\nसही खुराक या इलाज के लिए कृपया **योग्य डॉक्टर या फार्मासिस्ट** से सलाह लें।",
};

function getNativeGlossaryText(entry: GlossaryEntry, lang: string): string {
  const map: Record<string, string | undefined> = {
    en: entry.en,
    hi: entry.hi,
    kn: entry.kn,
    ta: entry.ta,
    te: entry.te,
    mr: entry.mr,
    ur: entry.ur,
  };
  const native = map[lang];
  if (native) return native;
  const meta = getLanguageMeta(lang);
  if (lang === "en") return entry.en;
  return `*(${meta.nativeName} UI active — simple verified English explanation shown below for accuracy)*\n\n${entry.en}`;
}

export async function generateGroundedAiReply(
  question: string,
  langCode: string
): Promise<AiReplyResult> {
  const cleaned = question.trim();
  const meta = getLanguageMeta(langCode);

  // 1. Deterministic emergency check FIRST
  const emergency = detectMedicalEmergency(cleaned);
  if (emergency.isEmergency) {
    const content =
      EMERGENCY_MESSAGES[meta.code] ||
      `${EMERGENCY_MESSAGES.en}\n\n*(Detected urgent trigger: ${emergency.reason})*`;
    return {
      content,
      isEmergency: true,
      isAiGenerated: false,
      referencedMedicineSlug: null,
      verifiedSourceLabel: "MedCheck AI Deterministic Emergency Safety Protocol",
      engineMode: "verified-local-opensource",
      emergencyReason: emergency.reason,
    };
  }

  // 2. Match any medicine in our verified PostgreSQL database
  const allMeds = await db.select().from(medicines);
  const lowerQ = cleaned.toLowerCase();
  const matchedMed = allMeds.find((m) => {
    const firstWord = m.genericName.toLowerCase().split(/[\s(]/)[0];
    if (firstWord.length >= 3 && lowerQ.includes(firstWord)) return true;
    if (
      m.brandNames.some((b) => {
        const bCore = b.toLowerCase().split(/[\s(]/)[0];
        return bCore.length >= 3 && lowerQ.includes(bCore);
      })
    ) {
      return true;
    }
    return false;
  });

  // 3. Hard refusal for prescribing / diagnosing / dosage calculation
  if (isPrescriptionOrDosageRequest(cleaned)) {
    let base = REFUSAL_MESSAGES[meta.code] || REFUSAL_MESSAGES.en;
    if (matchedMed) {
      const loc = localizeMedicine(matchedMed, meta.code);
      base += `\n\n---\n**Verified Reference Note on ${loc.genericName} (${loc.strength}):**\n${loc.whatIsIt}\n• **Prescription status:** ${
        loc.prescriptionStatus === "OTC"
          ? "Over-the-Counter (OTC)"
          : "Prescription Required (Rx)"
      }\n• **Top safety precaution:** ${loc.precautions[0]}`;
    }
    return {
      content: base,
      isEmergency: false,
      isAiGenerated: true,
      referencedMedicineSlug: matchedMed?.slug ?? null,
      verifiedSourceLabel: matchedMed
        ? `${matchedMed.sourceName} (Verified ${matchedMed.lastVerifiedDate})`
        : "MedCheck AI Medical Safety Policy",
      engineMode: "verified-local-opensource",
    };
  }

  // 4. Optional live OpenAI key enhancement (only if server admin configured OPENAI_API_KEY)
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const groundedContext = matchedMed
        ? `VERIFIED MEDICINE RECORD (DO NOT INVENT FACTS BEYOND THIS):\nName: ${matchedMed.genericName} (${matchedMed.strength})\nBrands: ${matchedMed.brandNames.join(", ")}\nStatus: ${matchedMed.prescriptionStatus}\nWhat is it: ${matchedMed.whatIsIt}\nUsed for: ${matchedMed.usedFor.join("; ")}\nPrecautions: ${matchedMed.precautions.join("; ")}\nCommon side effects: ${matchedMed.sideEffectsCommon.join("; ")}\nSerious side effects: ${matchedMed.sideEffectsSerious.join("; ")}\nStorage: ${matchedMed.storageInstructions}\nSource: ${matchedMed.sourceName} (Verified ${matchedMed.lastVerifiedDate})`
        : "No single medicine matched in the local catalog. Give only general, safe medicine-literacy education and advise consulting a doctor or pharmacist if specific clinical facts are needed.";

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.2,
          max_tokens: 450,
          messages: [
            {
              role: "system",
              content: `You are MedCheck AI, India's accessible multilingual medicine education assistant. Reply in VERY SIMPLE everyday ${meta.englishName} (${meta.nativeName}, native script ${meta.script}). STRICT SAFETY RULES: Never diagnose, never prescribe, never invent dosage instructions, never recommend starting/stopping/changing any medication, never invent side effects or interactions. Clearly direct users to a doctor or pharmacist for children, pregnancy, allergies, or serious conditions. Keep sentences short and warm for senior citizens and first-time smartphone users.\n\n${groundedContext}`,
            },
            { role: "user", content: cleaned },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return {
            content: reply,
            isEmergency: false,
            isAiGenerated: true,
            referencedMedicineSlug: matchedMed?.slug ?? null,
            verifiedSourceLabel: matchedMed
              ? `Grounded in ${matchedMed.sourceName} (Verified ${matchedMed.lastVerifiedDate})`
              : "AI-Assisted Simple Explanation (Verify with Pharmacist/Doctor)",
            engineMode: "llm-assisted-grounded",
          };
        }
      }
    } catch {
      // Gracefully fall back to free local verified knowledge engine
    }
  }

  // 5. Check verified medicine Q&A locally (free open-source mode)
  if (matchedMed) {
    const loc = localizeMedicine(matchedMed, meta.code);
    const wantsSideEffects = /side effect|reaction|risk|harm|दुष्प्रभाव|नुकसान|ಅಡ್ಡಪರಿಣಾಮ/i.test(
      cleaned
    );
    const wantsStorage = /store|storage|fridge|keep|expire|रख|फ्रिज/i.test(cleaned);
    const wantsChildOrPreg = /child|baby|kid|pregnant|pregnancy|breastfeed|बच्च|गर्भवती|ಮಗು/i.test(
      cleaned
    );
    const wantsPrecautions = /precaution|safe|avoid|alcohol|warning|सावधानी|शराब/i.test(
      cleaned
    );

    const sections: string[] = [];
    sections.push(
      `**${loc.genericName}** — *${loc.strength} (${loc.dosageForm})*\nCommon Indian brands: ${loc.brandNames.slice(0, 4).join(", ")}`
    );

    if (wantsSideEffects) {
      sections.push(
        `**Common side effects:**\n${loc.sideEffectsCommon.map((s) => `• ${s}`).join("\n")}\n\n**Serious side effects (seek medical help right away):**\n${loc.sideEffectsSerious.map((s) => `• ${s}`).join("\n")}`
      );
    } else if (wantsStorage) {
      sections.push(
        `**Storage:** ${loc.storageInstructions}\n\n**Expiry check:** ${loc.expiryGuidance}`
      );
    } else if (wantsChildOrPreg) {
      sections.push(
        `**Children:** ${loc.childWarning}\n\n**Pregnancy & Breastfeeding:** ${loc.pregnancyWarning}\n\nAlways consult a qualified doctor before use in children or during pregnancy.`
      );
    } else if (wantsPrecautions) {
      sections.push(
        `**Important precautions:**\n${loc.precautions.map((p) => `• ${p}`).join("\n")}`
      );
    } else {
      sections.push(
        `**What it is:** ${loc.whatIsIt}\n\n**Generally used for:**\n${loc.usedFor.slice(0, 3).map((u) => `• ${u}`).join("\n")}\n\n**Key precautions:**\n${loc.precautions.slice(0, 2).map((p) => `• ${p}`).join("\n")}\n\n**How it is classified:** ${
          loc.prescriptionStatus === "OTC"
            ? "Over-the-Counter (OTC)"
            : loc.prescriptionStatus === "RX_SCHEDULE_H1"
            ? "Strict Prescription (Schedule H1 — Red Box)"
            : "Prescription Required (Rx — Schedule H)"
        }${loc.janAushadhiAvailable ? " • *Jan Aushadhi generic available*" : ""}`
      );
    }

    if (loc.translationNote) {
      sections.push(`*Note: ${loc.translationNote}*`);
    }

    sections.push(
      `Open the full 10-section verified card below for complete details and audio readout. Always follow your doctor's exact prescription.`
    );

    return {
      content: sections.join("\n\n"),
      isEmergency: false,
      isAiGenerated: true,
      referencedMedicineSlug: loc.slug,
      verifiedSourceLabel: `${loc.sourceName} • Verified ${loc.lastVerifiedDate}`,
      engineMode: "verified-local-opensource",
    };
  }

  // 6. Check simple medical label glossary
  for (const entry of MEDICAL_GLOSSARY) {
    if (entry.patterns.test(cleaned)) {
      return {
        content: getNativeGlossaryText(entry, meta.code),
        isEmergency: false,
        isAiGenerated: true,
        referencedMedicineSlug: null,
        verifiedSourceLabel: entry.source,
        engineMode: "verified-local-opensource",
      };
    }
  }

  // 7. Honest, safe fallback — NEVER invent medical facts!
  const fallbackHi = `नमस्ते! मुझे "${cleaned}" से जुड़ा कोई सत्यापित रिकॉर्ड अपने स्थानीय भारतीय दवा कैटलॉग में नहीं मिला, और **मेडचेक AI कभी भी दवा की जानकारी का अंदाज़ा नहीं लगाता**।\n\n**आप यह आज़मा सकते हैं:**\n• किसी दवा का नाम पूछें (जैसे *Paracetamol / Dolo-650, Pan-40, Metformin, Amlodipine, ORS, Cetirizine, Amoxicillin*)\n• लेबल के शब्दों का मतलब पूछें (*Generic vs Brand, Red Line / Rx, IP, SR/XR, mg vs mcg, Expiry*)\n• **दवा स्कैनर** या **दवा खोज** पेज का उपयोग करें\n• व्यक्तिगत सलाह के लिए हमेशा डॉक्टर या फार्मासिस्ट से पूछें।`;

  const fallbackEn = `${meta.sampleGreeting}! I could not find a verified reference entry matching **"${cleaned}"** in my current catalog — and **MedCheck AI never guesses or invents medical information**.\n\n**Here is what you can try:**\n• Ask about a common medicine (e.g. *Dolo-650 / Paracetamol, Pan-40, Metformin, Amlodipine, Cetirizine, Amoxicillin, ORS, Ibuprofen, Aspirin 75, Thyronorm, Vitamin D3 60K*)\n• Ask about a label word (e.g. *"What is generic vs brand?"*, *"What does red line Rx mean?"*, *"What is IP or SR tablet?"*, *"How to dispose of expired tablets?"*)\n• Use **Search Medicine** (includes optional live U.S. openFDA label lookup) or **Scan Medicine**.\n\nFor personal medical questions, please consult a qualified doctor or licensed pharmacist.`;

  return {
    content: meta.code === "hi" ? fallbackHi : fallbackEn,
    isEmergency: false,
    isAiGenerated: true,
    referencedMedicineSlug: null,
    verifiedSourceLabel: "MedCheck AI Free Open-Source Verified Knowledge Engine",
    engineMode: "verified-local-opensource",
  };
}
