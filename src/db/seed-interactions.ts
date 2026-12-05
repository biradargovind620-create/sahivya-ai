import type { InteractionTranslation } from "./schema";

export interface SeedInteraction {
  id: string;
  drugA: string; // normalized lowercase generic — alphabetically <= drugB
  drugB: string;
  severity: "MAJOR" | "MODERATE" | "MINOR";
  title: string;
  plainSummary: string;
  mechanism: string;
  recommendedAction: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  translations: Record<string, InteractionTranslation>;
}

export const VERIFIED_INTERACTIONS: SeedInteraction[] = [
  {
    id: "int-clopidogrel-omeprazole",
    drugA: "clopidogrel",
    drugB: "omeprazole",
    severity: "MAJOR",
    title: "Omeprazole can weaken Clopidogrel's heart protection",
    plainSummary:
      "Taking Omeprazole together with Clopidogrel can reduce how well Clopidogrel stops dangerous blood clots. This can raise the risk of heart attack or stent clotting.",
    mechanism:
      "Omeprazole blocks the liver enzyme (CYP2C19) needed to turn Clopidogrel into its active form.",
    recommendedAction:
      "Do NOT stop Clopidogrel on your own. Ask your cardiologist or pharmacist promptly — they often consider a different stomach acid reducer (such as Pantoprazole) instead of Omeprazole.",
    sourceName: "U.S. FDA Drug Safety Communication / CDSCO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601040.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "ओमेप्राज़ोल, क्लोपिडोग्रेल का असर कम कर सकती है",
        plainSummary:
          "ओमेप्राज़ोल और क्लोपिडोग्रेल साथ लेने से खून का थक्का रोकने की शक्ति कम हो सकती है।",
        recommendedAction:
          "अपनी मर्ज़ी से क्लोपिडोग्रेल बंद न करें। तुरंत अपने दिल के डॉक्टर या फार्मासिस्ट से विकल्प पूछें।",
      },
      kn: {
        title: "ಒಮೆಪ್ರಜೋಲ್, ಕ್ಲೋಪಿಡೋಗ್ರೆಲ್ ಪರಿಣಾಮವನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು",
        plainSummary:
          "ಇವೆರಡನ್ನೂ ಒಟ್ಟಿಗೆ ಸೇವಿಸಿದರೆ ರಕ್ತ ಹೆಪ್ಪುಗಟ್ಟುವುದನ್ನು ತಡೆಯುವ ಕ್ಲೋಪಿಡೋಗ್ರೆಲ್ ಶಕ್ತಿ ಕಡಿಮೆಯಾಗಬಹುದು.",
        recommendedAction:
          "ಸ್ವಂತವಾಗಿ ಔಷಧಿ ನಿಲ್ಲಿಸಬೇಡಿ. ತಕ್ಷಣ ನಿಮ್ಮ ಹೃದಯ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      },
    },
  },
  {
    id: "int-aspirin-ibuprofen",
    drugA: "aspirin",
    drugB: "ibuprofen",
    severity: "MAJOR",
    title: "Higher stomach bleeding risk & blocked heart benefit",
    plainSummary:
      "Taking Ibuprofen together with low-dose Aspirin increases the chance of stomach ulcers or bleeding AND can interfere with Aspirin's protective effect on the heart.",
    mechanism:
      "Ibuprofen competes at the platelet binding site with Aspirin, and both medicines irritate the protective stomach lining.",
    recommendedAction:
      "Talk to your doctor or pharmacist before using Ibuprofen if you take daily Aspirin for heart protection. Ask about safer pain-relief options.",
    sourceName: "U.S. FDA Safety Guidance / WHO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682878.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "पेट में रक्तस्राव का खतरा और एस्पिरिन का असर कम होना",
        plainSummary:
          "आइबुप्रोफेन और एस्पिरिन साथ लेने से पेट में अल्सर/खून बहने का खतरा बढ़ता है और दिल की सुरक्षा का असर कम हो सकता है।",
        recommendedAction:
          "अगर आप रोज़ एस्पिरिन लेते हैं तो आइबुप्रोफेन लेने से पहले डॉक्टर से ज़रूर पूछें।",
      },
    },
  },
  {
    id: "int-clopidogrel-ibuprofen",
    drugA: "clopidogrel",
    drugB: "ibuprofen",
    severity: "MAJOR",
    title: "Increased risk of stomach & internal bleeding",
    plainSummary:
      "Combining an anti-inflammatory painkiller (Ibuprofen) with a blood thinner (Clopidogrel) significantly increases the risk of stomach ulcers and serious bleeding.",
    mechanism:
      "NSAIDs irritate the stomach lining while Clopidogrel slows blood clotting.",
    recommendedAction:
      "Avoid taking over-the-counter Ibuprofen while on Clopidogrel unless directly approved and monitored by your doctor.",
    sourceName: "CDSCO Label / MedlinePlus / BNF Safety Reference",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601040.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "पेट और अंदरूनी रक्तस्राव का बढ़ा हुआ खतरा",
        plainSummary:
          "क्लोपिडोग्रेल (खून पतला करने की दवा) के साथ आइबुप्रोफेन लेने से पेट में खून बहने का खतरा काफी बढ़ जाता है।",
        recommendedAction:
          "डॉक्टर की सीधी सलाह के बिना आइबुप्रोफेन न लें।",
      },
    },
  },
  {
    id: "int-aspirin-clopidogrel",
    drugA: "aspirin",
    drugB: "clopidogrel",
    severity: "MODERATE",
    title: "Combined blood-thinning effect (requires cardiologist monitoring)",
    plainSummary:
      "Doctors intentionally prescribe these two together after certain heart stents or heart attacks, but together they raise the risk of bruising and stomach bleeding.",
    mechanism:
      "Both medicines prevent platelets from clumping via complementary pathways.",
    recommendedAction:
      "Only take both if specifically prescribed together by your doctor. Watch for black stools, unusual bruising, or nosebleeds, and never stop either without asking your cardiologist.",
    sourceName: "ACC/AHA & Cardiological Society Guidelines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601040.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "खून पतला करने का दोहरा असर (डॉक्टर की निगरानी ज़रूरी)",
        plainSummary:
          "दिल के स्टेंट के बाद डॉक्टर इन्हें सोच-समझकर साथ दे सकते हैं, लेकिन साथ लेने से खून बहने का खतरा बढ़ता है।",
        recommendedAction:
          "केवल डॉक्टर की पर्ची पर ही दोनों साथ लें और बिना पूछे बंद न करें। काले मल या असामान्य खून पर तुरंत डॉक्टर से मिलें।",
      },
    },
  },
  {
    id: "int-ibuprofen-losartan",
    drugA: "ibuprofen",
    drugB: "losartan",
    severity: "MODERATE",
    title: "May reduce blood pressure control & strain kidneys",
    plainSummary:
      "Regular use of Ibuprofen can make Losartan less effective at lowering blood pressure and can put extra strain on the kidneys, especially in older adults or during dehydration.",
    mechanism:
      "NSAIDs reduce kidney blood-flow prostaglandins that help keep kidney filtration steady alongside ARB blood pressure drugs.",
    recommendedAction:
      "Check with your doctor or pharmacist before taking Ibuprofen if you use Losartan, particularly if you are over 60 or have kidney concerns.",
    sourceName: "MedlinePlus / WHO Model Formulary",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a695008.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "बीपी नियंत्रण कम होना और किडनी पर दबाव",
        plainSummary:
          "आइबुप्रोफेन के नियमित उपयोग से लोसार्टन का बीपी कम करने का असर घट सकता है और किडनी पर असर पड़ सकता है।",
        recommendedAction:
          "लोसार्टन लेते समय दर्द निवारक के लिए डॉक्टर से सुरक्षित विकल्प पूछें।",
      },
    },
  },
  {
    id: "int-amlodipine-ibuprofen",
    drugA: "amlodipine",
    drugB: "ibuprofen",
    severity: "MODERATE",
    title: "Painkiller may slightly raise blood pressure",
    plainSummary:
      "Frequent or long-term use of Ibuprofen can retain fluid and raise blood pressure, partially working against Amlodipine.",
    mechanism: "NSAID-related sodium/water retention and prostaglandin inhibition.",
    recommendedAction:
      "Monitor blood pressure if advised short-term use, and ask your doctor or pharmacist before taking NSAID painkillers regularly.",
    sourceName: "MedlinePlus / BNF Interaction Reference",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a692044.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-cetirizine-montelukast",
    drugA: "cetirizine",
    drugB: "montelukast + levocetirizine",
    severity: "MODERATE",
    title: "Duplicate allergy medicine (Cetirizine + Levocetirizine)",
    plainSummary:
      "Montelukast + Levocetirizine ALREADY contains the active form of Cetirizine. Taking plain Cetirizine on the same day doubles the antihistamine and increases sleepiness and dry mouth.",
    mechanism:
      "Therapeutic duplication: Levocetirizine is the active R-enantiomer of Cetirizine.",
    recommendedAction:
      "Do not take both together unless a doctor explicitly instructed you to do so. Confirm your active prescriptions with a pharmacist.",
    sourceName: "CDSCO Labeling / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a698026.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "दोहरी एलर्जी दवा की चेतावनी",
        plainSummary:
          "Montelukast + Levocetirizine में पहले से ही सेटिरिज़ीन का सक्रिय रूप मौजूद होता है। दोनों साथ लेने से अधिक नींद और सूखापन हो सकता है।",
        recommendedAction:
          "डॉक्टर के स्पष्ट निर्देश के बिना दोनों एक साथ न लें। फार्मासिस्ट से जांच कराएं।",
      },
    },
  },
  {
    id: "int-levothyroxine-omeprazole",
    drugA: "levothyroxine",
    drugB: "omeprazole",
    severity: "MODERATE",
    title: "Stomach acid reducer may lower thyroid tablet absorption",
    plainSummary:
      "Omeprazole reduces stomach acid, which can reduce how cleanly your body absorbs Levothyroxine (thyroid tablet).",
    mechanism:
      "Normal stomach acidity assists dissolution and absorption of oral Levothyroxine tablets.",
    recommendedAction:
      "Ask your doctor or pharmacist how to space these tablets apart, and keep up with regular TSH blood tests if starting or stopping Omeprazole.",
    sourceName: "MedlinePlus / Endocrine Clinical Labeling",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682461.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        title: "थायरॉइड की दवा का अवशोषण कम हो सकता है",
        plainSummary:
          "ओमेप्राज़ोल पेट का एसिड कम करती है, जिससे लेवोथायरोक्सिन के शरीर में सोखे जाने पर असर पड़ सकता है।",
        recommendedAction:
          "दोनों दवाओं के बीच सही समय अंतराल के लिए डॉक्टर या फार्मासिस्ट से पूछें और नियमित TSH जांच कराएं।",
      },
    },
  },
  {
    id: "int-levothyroxine-pantoprazole",
    drugA: "levothyroxine",
    drugB: "pantoprazole",
    severity: "MODERATE",
    title: "Space apart from thyroid tablet & check TSH",
    plainSummary:
      "Pantoprazole changes stomach acidity, which may affect how much Levothyroxine is absorbed in some patients.",
    mechanism: "Reduced gastric acid environment affecting tablet absorption.",
    recommendedAction:
      "Confirm the right time gap between your thyroid tablet and Pantoprazole with your doctor or pharmacist, and test TSH periodically.",
    sourceName: "MedlinePlus / FDA Thyroid Labeling",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682461.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-atorvastatin-azithromycin",
    drugA: "atorvastatin",
    drugB: "azithromycin",
    severity: "MINOR",
    title: "Monitor for unusual muscle aches",
    plainSummary:
      "Unlike Clarithromycin (which strongly interacts with statins), Azithromycin has a lower interaction risk, though rare muscle aches have been reported when combined with Atorvastatin.",
    mechanism: "Potential mild additive muscle sensitivity / rare case reports.",
    recommendedAction:
      "Tell your doctor if you take Atorvastatin before starting any antibiotic, and report unexplained muscle pain or dark urine promptly.",
    sourceName: "FDA Labeling / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a600045.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-amlodipine-atorvastatin",
    drugA: "amlodipine",
    drugB: "atorvastatin",
    severity: "MINOR",
    title: "Commonly prescribed together — slight level increase possible",
    plainSummary:
      "Doctors frequently prescribe Amlodipine and Atorvastatin together for heart protection. Amlodipine can slightly increase Atorvastatin levels, generally well tolerated.",
    mechanism: "Minor shared liver metabolism (CYP3A4).",
    recommendedAction:
      "Continue as prescribed by your doctor. Report any new unexplained muscle weakness or cramps.",
    sourceName: "FDA Labeling / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a600045.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-aspirin-losartan",
    drugA: "aspirin",
    drugB: "losartan",
    severity: "MINOR",
    title: "Monitor blood pressure & kidney checks (mainly high-dose Aspirin)",
    plainSummary:
      "Low-dose 75 mg Aspirin is often safely prescribed with Losartan, whereas higher painkiller doses of Aspirin can slightly reduce blood pressure lowering and affect kidneys.",
    mechanism: "Prostaglandin inhibition at higher salicylate doses.",
    recommendedAction:
      "Confirm with your physician and maintain periodic blood pressure and kidney checkups.",
    sourceName: "MedlinePlus / Clinical Pharmacology Reference",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a695008.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-ibuprofen-metformin",
    drugA: "ibuprofen",
    drugB: "metformin",
    severity: "MODERATE",
    title: "Kidney strain caution in older adults or dehydration",
    plainSummary:
      "Frequent Ibuprofen use can reduce kidney function temporarily, especially if dehydrated, which can cause Metformin to build up in the body.",
    mechanism: "NSAID-associated reduction in renal clearance.",
    recommendedAction:
      "Consult your doctor before taking regular Ibuprofen if you take Metformin. Stay hydrated and ask about safer options.",
    sourceName: "MedlinePlus / Diabetes Clinical Safety Reference",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a696005.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-clopidogrel-pantoprazole",
    drugA: "clopidogrel",
    drugB: "pantoprazole",
    severity: "MINOR",
    title: "Preferred acid reducer option when reviewed by a doctor",
    plainSummary:
      "Compared to Omeprazole, Pantoprazole has much less effect on Clopidogrel activation and is often selected by cardiologists to protect the stomach during blood-thinner therapy.",
    mechanism: "Minimal CYP2C19 inhibition relative to Omeprazole.",
    recommendedAction:
      "Confirm with your cardiologist or pharmacist that this exact combination fits your prescription.",
    sourceName: "U.S. FDA / ACC Cardiology Consensus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601040.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-ibuprofen-paracetamol",
    drugA: "ibuprofen",
    drugB: "paracetamol",
    severity: "MINOR",
    title: "Watch for hidden combination strips to avoid double dosing",
    plainSummary:
      "Many popular Indian pain tablets (e.g., Combiflam) already combine Ibuprofen and Paracetamol inside a single tablet. Taking separate tablets alongside a combo strip risks accidental overdose.",
    mechanism: "Different pathways, but high risk of accidental ingredient duplication from OTC packs.",
    recommendedAction:
      "Always check active ingredients printed on every strip and ask a doctor or pharmacist before taking multiple fever/pain medicines.",
    sourceName: "CDSCO / WHO Essential Medicines Guidance",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a681004.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-amoxicillin-azithromycin",
    drugA: "amoxicillin",
    drugB: "azithromycin",
    severity: "MODERATE",
    title: "Two antibiotics together — use only if explicitly prescribed",
    plainSummary:
      "Combining two antibiotics without medical diagnosis can increase diarrhea, stomach upset, and antibiotic resistance. Only specific severe infections require dual antibiotic therapy.",
    mechanism: "Overlapping/distinct bacterial targeting with additive gut flora disruption.",
    recommendedAction:
      "Verify with your prescribing doctor that both antibiotics were intended to be taken at the same time (not replacing one with the other).",
    sourceName: "WHO AWaRe Antibiotic Book / CDSCO",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a685001.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-omeprazole-pantoprazole",
    drugA: "omeprazole",
    drugB: "pantoprazole",
    severity: "MODERATE",
    title: "Duplicate stomach acid reducer (both are PPIs)",
    plainSummary:
      "Omeprazole and Pantoprazole belong to the exact same family of acidity medicines. Taking both together adds side effects without extra benefit.",
    mechanism: "Therapeutic duplication (Proton Pump Inhibitors).",
    recommendedAction:
      "Check your prescription strips with your pharmacist — you likely only need the single medicine prescribed by your doctor.",
    sourceName: "WHO Model Formulary / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601246.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
  {
    id: "int-losartan-ors",
    drugA: "losartan",
    drugB: "oral rehydration salts",
    severity: "MINOR",
    title: "Note potassium content during illness",
    plainSummary:
      "ORS contains potassium to replace diarrhea losses, while Losartan can raise blood potassium. During severe dehydration with loose motions, ask your doctor whether temporary medicine adjustments are needed.",
    mechanism: "Additive potassium retention during low fluid volume states.",
    recommendedAction:
      "Consult your doctor promptly if you take Losartan and develop heavy vomiting or diarrhea.",
    sourceName: "WHO Model Formulary / Clinical Safety Guidance",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a695008.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
  },
];
