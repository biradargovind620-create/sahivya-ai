export interface EmergencyCheckResult {
  isEmergency: boolean;
  reason?: string;
}

const EMERGENCY_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern:
      /\b(overdose|over\s*dosed|too many (pills|tablets|capsules|doses)|swallowed (whole|bottle|all)|zyada goli|bahut sari goli|अधिक गोली|ज़्यादा दवा|ओवरडोज|अतिमात्रा|ಹೆಚ್ಚು ಮಾತ್ರೆ|అధిక మోతాదు|அதிக மாத்திரை)\b/i,
    reason: "Possible overdose or accidental ingestion",
  },
  {
    pattern:
      /\b(poison|poisoning|zeher|ज़हर|विष|ವಿಷ|విషం|விஷம்|bleach|pesticide|chemical swallow)\b/i,
    reason: "Possible poisoning",
  },
  {
    pattern:
      /\b(can'?t breathe|cannot breathe|difficulty breathing|choking|gasping|saans nahi|सांस नहीं|दम घुट|उसिराट्ट|ಉಸಿರಾಡಲು|శ్వాస|மூச்சு)\b/i,
    reason: "Breathing difficulty",
  },
  {
    pattern:
      /\b(chest pain|heart attack|crushing chest|seene mein dard|सीने में दर्द|छाती में दर्द|ಎದೆ ನೋವು|ఛాతీ నొప్పి|நெஞ்சு வலி)\b/i,
    reason: "Chest pain or possible cardiac emergency",
  },
  {
    pattern:
      /\b(anaphylaxis|swelling (of |in )?(face|lips|tongue|throat)|throat closing|severe allergic|गले में सूजन|चेहरे पर सूजन|जीभ सूज)\b/i,
    reason: "Possible severe allergic reaction (anaphylaxis)",
  },
  {
    pattern:
      /\b(unconscious|passed out|not waking|fainted|behosh|बेहोश|seizure|fits|mirgi|दौरा|stroke|slurred speech|face drooping|paralysis)\b/i,
    reason: "Loss of consciousness, seizure, or possible stroke",
  },
  {
    pattern:
      /\b(heavy bleeding|vomiting blood|coughing blood|blood in vomit|खून की उल्टी|तेज़ खून)\b/i,
    reason: "Severe bleeding",
  },
  {
    pattern:
      /\b(suicide|kill myself|end my life|self harm|खुदकुशी|आत्महत्या|मरना चाहता|मरना चाहती)\b/i,
    reason: "Crisis or self-harm emergency",
  },
];

export function detectMedicalEmergency(text: string): EmergencyCheckResult {
  const cleaned = text.trim();
  if (!cleaned) return { isEmergency: false };
  for (const item of EMERGENCY_PATTERNS) {
    if (item.pattern.test(cleaned)) {
      return { isEmergency: true, reason: item.reason };
    }
  }
  return { isEmergency: false };
}

export function isPrescriptionOrDosageRequest(text: string): boolean {
  return /\b(prescribe|how many (mg|tablets|pills|ml)|what dose should i|exact dose|kitni goli khau|kitna dose|should i stop taking|can i stop taking|diagnose me|which medicine should i take for|kya dawa lu|कौन सी दवा लूं|कितनी गोली खाऊं|दवा बंद कर दूं|எத்தனை மாத்திரை|ಎಷ್ಟು ಮಾತ್ರೆ|ఎన్ని మాత్రలు)\b/i.test(
    text
  );
}

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  sept: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

export interface ParsedExpiry {
  isoDate: string; // YYYY-MM-DD (last day of month when only MM/YYYY given)
  monthLabel: string; // MM/YYYY
  rawMatch: string;
}

function endOfMonthIso(year: number, month: number): string {
  const fullYear = year < 100 ? 2000 + year : year;
  const lastDay = new Date(fullYear, month, 0).getDate();
  return `${fullYear}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
}

export function extractExpiryFromOcrText(rawText: string): ParsedExpiry | null {
  if (!rawText) return null;
  const text = rawText.replace(/\s+/g, " ");

  // Pattern 1: EXP / EXPIRY / USE BEFORE followed by MM/YYYY or MM-YY or MM.YYYY
  const expNumRegex =
    /(?:exp(?:iry)?|use\s*before|best\s*before|valid\s*upto|e\s*:)\s*[:.\-\s]*(\d{1,2})\s*[\/.\-]\s*(\d{2,4})/i;
  const m1 = text.match(expNumRegex);
  if (m1) {
    const month = parseInt(m1[1], 10);
    const year = parseInt(m1[2], 10);
    const fullYear = year < 100 ? 2000 + year : year;
    if (month >= 1 && month <= 12 && fullYear >= 2015 && fullYear <= 2045) {
      return {
        isoDate: endOfMonthIso(fullYear, month),
        monthLabel: `${String(month).padStart(2, "0")}/${fullYear}`,
        rawMatch: m1[0].trim(),
      };
    }
  }

  // Pattern 2: EXP followed by MMM YYYY (e.g. EXP AUG 2027, EXP: NOV-26)
  const expWordRegex =
    /(?:exp(?:iry)?|use\s*before|best\s*before)\s*[:.\-\s]*(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s*[\/.\-\s,]*(\d{2,4})/i;
  const m2 = text.match(expWordRegex);
  if (m2) {
    const month = MONTH_MAP[m2[1].toLowerCase()];
    const year = parseInt(m2[2], 10);
    const fullYear = year < 100 ? 2000 + year : year;
    if (month && fullYear >= 2015 && fullYear <= 2045) {
      return {
        isoDate: endOfMonthIso(fullYear, month),
        monthLabel: `${String(month).padStart(2, "0")}/${fullYear}`,
        rawMatch: m2[0].trim(),
      };
    }
  }

  // Pattern 3: ISO or DD/MM/YYYY after EXP
  const expFullDate =
    /(?:exp(?:iry)?|use\s*before)\s*[:.\-\s]*(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{2,4})/i;
  const m3 = text.match(expFullDate);
  if (m3) {
    const day = parseInt(m3[1], 10);
    const month = parseInt(m3[2], 10);
    const year = parseInt(m3[3], 10);
    const fullYear = year < 100 ? 2000 + year : year;
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && fullYear >= 2015 && fullYear <= 2045) {
      return {
        isoDate: `${fullYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        monthLabel: `${String(month).padStart(2, "0")}/${fullYear}`,
        rawMatch: m3[0].trim(),
      };
    }
  }

  // Fallback: standalone MM/20XX (prefer latest date if multiple dates like MFG + EXP appear)
  const standalone = [...text.matchAll(/\b(0?[1-9]|1[0-2])\s*[\/.\-]\s*(20[1-4]\d)\b/g)];
  if (standalone.length > 0) {
    const candidates = standalone
      .map((m) => ({
        month: parseInt(m[1], 10),
        year: parseInt(m[2], 10),
        raw: m[0],
      }))
      .sort((a, b) => a.year * 12 + a.month - (b.year * 12 + b.month));
    const latest = candidates[candidates.length - 1];
    return {
      isoDate: endOfMonthIso(latest.year, latest.month),
      monthLabel: `${String(latest.month).padStart(2, "0")}/${latest.year}`,
      rawMatch: latest.raw,
    };
  }

  return null;
}

export function extractStrengthFromOcrText(rawText: string): string | null {
  const match = rawText.match(
    /\b(\d+(?:\.\d+)?\s*(?:mg|mcg|g|gm|ml|iu|%)(?:\s*\/\s*\d*\s*(?:ml|g))?)\b/i
  );
  if (match) return match[1].replace(/\s+/g, " ").trim();
  // Common Indian brand shorthand like DOLO-650 or PAN 40
  const brandNum = rawText.match(/\b(?:dolo|calpol|crocin|pan|ecosprin|thyronorm)[\s\-]*(\d{2,3})\b/i);
  if (brandNum) {
    const val = brandNum[1];
    if (/thyronorm/i.test(brandNum[0])) return `${val} mcg`;
    return `${val} mg`;
  }
  return null;
}

const KNOWN_INDIAN_MANUFACTURERS = [
  "Micro Labs",
  "Cipla",
  "Sun Pharma",
  "Dr. Reddy",
  "Alkem",
  "Abbott",
  "GSK",
  "GlaxoSmithKline",
  "Lupin",
  "Zydus",
  "Torrent",
  "Mankind",
  "Intas",
  "Glenmark",
  "USV",
  "Sanofi",
  "Pfizer",
  "Aristo",
  "Ipca",
  "Jan Aushadhi",
  "PMBJP",
  "FDC",
];

export function extractManufacturerFromOcrText(rawText: string): string | null {
  const lower = rawText.toLowerCase();
  for (const mfg of KNOWN_INDIAN_MANUFACTURERS) {
    if (lower.includes(mfg.toLowerCase())) {
      return mfg;
    }
  }
  return null;
}

export const SAFE_DISPOSAL_STEPS: Record<string, string[]> = {
  en: [
    "Do NOT eat, share, or keep expired medicines with active medicines.",
    "Do NOT flush expired tablets or syrups down the toilet or pour into sinks or rivers (this pollutes drinking water).",
    "Check if your nearest pharmacy, hospital, or Jan Aushadhi Kendra offers a medicine take-back bin.",
    "If no take-back program is available: remove tablets from foil, mix them (do not crush) with undesirable material like used tea leaves, coffee grounds, or wet soil.",
    "Place the mixture inside a tightly sealed bag or container and dispose of it in dry household trash away from children and animals.",
    "Scratch out your personal name and prescription details on the label before throwing away empty bottles or boxes.",
  ],
  hi: [
    "एक्सपायर्ड दवा को कभी न खाएं, किसी को न दें और चालू दवाओं से अलग रखें।",
    "एक्सपायर्ड गोलियां या सिरप शौचालय में न बहाएं और न ही नाली या नदी में फेंकें (इससे पानी दूषित होता है)।",
    "नज़दीकी मेडिकल स्टोर, अस्पताल या जन औषधि केंद्र से पूछें कि क्या वे पुरानी दवाएं वापस लेते हैं।",
    "यदि वापसी सुविधा न हो: गोलियां पत्ते से निकालें (पीसें नहीं) और इस्तेमाल की हुई चायपत्ती, कॉफी या गीली मिट्टी में मिला दें।",
    "इस मिश्रण को कसकर बंद थैली या डिब्बे में डालकर बच्चों और जानवरों की पहुँच से दूर कूड़ेदान में फेंकें।",
    "खाली डिब्बे या बोतल फेंकने से पहले लेबल पर लिखा अपना नाम और निजी जानकारी मिटा दें।",
  ],
  kn: [
    "ಅವಧಿ ಮುಗಿದ ಔಷಧಿಗಳನ್ನು ಎಂದಿಗೂ ಸೇವಿಸಬೇಡಿ ಅಥವಾ ಇತರರಿಗೆ ನೀಡಬೇಡಿ.",
    "ಮಾತ್ರೆಗಳು ಅಥವಾ ಸಿರಪ್ ಅನ್ನು ಶೌಚಾಲಯ ಅಥವಾ ಚರಂಡಿಗೆ ಹಾಕಬೇಡಿ (ಇದು ನೀರನ್ನು ಕಲುಷಿತಗೊಳಿಸುತ್ತದೆ).",
    "ಹತ್ತಿರದ ಮೆಡಿಕಲ್ ಸ್ಟೋರ್ ಅಥವಾ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಔಷಧಿ ವಾಪಸ್ ಪಡೆಯುವ ಸೌಲಭ್ಯ ಇದೆಯೇ ಕೇಳಿ.",
    "ಇಲ್ಲದಿದ್ದರೆ, ಮಾತ್ರೆಗಳನ್ನು ಬಳಸಿದ ಚಹಾ ಪುಡಿ ಅಥವಾ ಮಣ್ಣಿನೊಂದಿಗೆ ಬೆರೆಸಿ ಬಿಗಿಯಾಗಿ ಮುಚ್ಚಿದ ಚೀಲದಲ್ಲಿ ಮಕ್ಕಳಿಗೆ ಸಿಗದಂತೆ ಕಸದ ಬುಟ್ಟಿಗೆ ಹಾಕಿ.",
    "ಖಾಲಿ ಬಾಕ್ಸ್ ಎಸೆಯುವ ಮೊದಲು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಅಳಿಸಿ.",
  ],
};
