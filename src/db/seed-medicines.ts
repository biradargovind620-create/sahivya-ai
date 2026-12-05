import type { MedicineTranslation } from "./schema";

export interface SeedMedicine {
  id: string;
  slug: string;
  genericName: string;
  brandNames: string[];
  strength: string;
  dosageForm: string;
  manufacturerExample: string;
  drugClass: string;
  prescriptionStatus: "OTC" | "RX_SCHEDULE_H" | "RX_SCHEDULE_H1";
  janAushadhiAvailable: boolean;
  isEssentialMedicine: boolean;
  iconType: "tablet" | "capsule" | "syrup" | "powder" | "inhaler" | "cream";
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
  translations: Record<string, Partial<MedicineTranslation>>;
  searchKeywords: string;
}

export const VERIFIED_MEDICINES: SeedMedicine[] = [
  {
    id: "med-paracetamol-650",
    slug: "paracetamol-650",
    genericName: "Paracetamol (Acetaminophen)",
    brandNames: ["Dolo-650", "Calpol 650", "Crocin 650", "P-650", "Pacimol 650"],
    strength: "650 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Micro Labs Ltd. / GSK / Multiple Indian IP Manufacturers",
    drugClass: "Fever & mild-to-moderate pain reliever (Analgesic / Antipyretic)",
    prescriptionStatus: "OTC",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Paracetamol is a widely used everyday medicine that helps lower high body temperature (fever) and ease mild-to-moderate body aches, headaches, or toothaches.",
    usedFor: [
      "Reducing fever during common infections",
      "Relieving headaches and body aches",
      "Easing mild muscle, joint, or tooth pain",
      "Reducing fever or soreness after vaccination (only as advised by a doctor)",
    ],
    howItWorks:
      "It gently calms pain and temperature signals inside the brain so your body feels less pain and cools down a fever. It does not treat the root infection itself.",
    precautions: [
      "Check labels of ALL other cold, flu, or pain medicines — many also contain Paracetamol. Taking two together can accidentally cause liver harm.",
      "People with liver problems, severe kidney disease, very low body weight, or regular alcohol intake must check with a doctor first.",
      "Do not take more than the label or your doctor instructs.",
      "If fever lasts more than 3 days, a doctor must find the cause.",
    ],
    sideEffectsCommon: [
      "Usually very gentle on the stomach when taken correctly",
      "Occasional mild upset stomach or nausea",
    ],
    sideEffectsSerious: [
      "Yellow eyes or skin, dark urine, or pain in the upper right stomach (signs of liver injury)",
      "Sudden skin rash, peeling skin, or blisters",
      "Swelling of face, lips, tongue, or trouble breathing (severe allergy — call 108/112)",
    ],
    interactionsSummary: [
      "Other combination cold/flu/pain tablets containing Paracetamol (risk of double dosing)",
      "Regular heavy alcohol use (increases risk of liver injury)",
      "Blood thinners like Warfarin (regular use may increase bleeding risk)",
      "Certain anti-seizure or tuberculosis medicines (e.g., Isoniazid, Carbamazepine)",
    ],
    storageInstructions:
      "Keep tablets inside their original foil strip in a cool, dry place below 30°C, away from moisture, sunlight, and out of reach of children.",
    expiryGuidance:
      "Check 'EXP' printed on the silver edge of the strip or box. Never take past the expiry month. Discolored or crumbly tablets should not be used.",
    whenToSeeDoctor: [
      "If fever stays high or lasts longer than 3 days",
      "If pain continues for more than 5 days",
      "If someone accidentally takes too many tablets — seek urgent emergency care right away even if they feel fine at first",
      "If fever is accompanied by rash, stiff neck, confusion, or severe vomiting",
    ],
    childWarning:
      "A 650 mg adult tablet is NOT meant for young children. Children require weight-appropriate pediatric formulations confirmed by a pediatrician.",
    pregnancyWarning:
      "Consult your obstetrician or doctor before using during pregnancy or breastfeeding to confirm it is appropriate for you.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Model Formulary / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a681004.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "पैरासिटामोल (Paracetamol)",
        dosageForm: "गोली (टैबलेट)",
        drugClass: "बुखार और दर्द कम करने की दवा",
        whatIsIt:
          "पैरासिटामोल एक आम और जानी-पहचानी दवा है जो बुखार कम करने और हल्के से मध्यम दर्द (जैसे सिरदर्द, बदन दर्द, दांत दर्द) में आराम देने के लिए इस्तेमाल होती है।",
        usedFor: [
          "बुखार कम करने के लिए",
          "सिरदर्द और बदन दर्द में आराम के लिए",
          "मांसपेशियों, जोड़ों या दांत के हल्के दर्द में",
          "टीकाकरण के बाद बुखार या दर्द में (डॉक्टर की सलाह पर)",
        ],
        howItWorks:
          "यह दिमाग में दर्द और तापमान के संकेतों को शांत करती है जिससे बुखार उतरता है और दर्द कम महसूस होता है। यह संक्रमण को जड़ से खत्म नहीं करती।",
        precautions: [
          "सर्दी-जुकाम या दर्द की दूसरी दवाओं का लेबल ज़रूर पढ़ें — कई दवाओं में पहले से पैरासिटामोल होता है। एक साथ लेने से लिवर को नुकसान हो सकता है।",
          "लिवर की बीमारी, गंभीर किडनी समस्या, या नियमित शराब पीने वालों को पहले डॉक्टर से पूछना चाहिए।",
          "डॉक्टर या पैक पर लिखी सलाह से ज़्यादा गोली न लें।",
          "अगर बुखार 3 दिन से ज़्यादा रहे तो डॉक्टर को दिखाएं।",
        ],
        sideEffectsCommon: [
          "सही तरह से लेने पर यह आमतौर पर सुरक्षित होती है",
          "कभी-कभी हल्की मतली या पेट में असहजता",
        ],
        sideEffectsSerious: [
          "आंखों या त्वचा का पीला पड़ना, गहरा पेशाब, या पेट के ऊपरी दाहिने हिस्से में दर्द (लिवर की समस्या के संकेत)",
          "त्वचा पर अचानक लाल चकत्ते या छाले",
          "चेहरे, होंठ, जीभ या गले में सूजन या सांस लेने में तकलीफ (तुरंत 108/112 पर कॉल करें)",
        ],
        interactionsSummary: [
          "पैरासिटामोल वाली अन्य सर्दी/दर्द की दवाएं (दोगुनी मात्रा का खतरा)",
          "नियमित शराब का सेवन (लिवर पर खतरा बढ़ता है)",
          "खून पतला करने की दवा (जैसे वारफारिन)",
          "टीबी या मिर्गी की कुछ दवाएं",
        ],
        storageInstructions:
          "गोलियों को असली पत्ते में सूखी और ठंडी जगह (30°C से कम) पर, धूप, नमी और बच्चों की पहुँच से दूर रखें।",
        expiryGuidance:
          "पत्ते के किनारे या डिब्बे पर लिखी 'EXP' तारीख देखें। एक्सपायर या रंग बदली हुई गोली कभी न खाएं।",
        whenToSeeDoctor: [
          "यदि बुखार 3 दिन से अधिक बना रहे",
          "यदि दर्द 5 दिन से अधिक रहे",
          "यदि गलती से ज़्यादा गोलियां खा ली जाएं — तुरंत अस्पताल जाएं, भले ही अभी ठीक लग रहा हो",
        ],
        childWarning:
          "650 mg की बड़ी गोली छोटे बच्चों के लिए नहीं है। बच्चों के लिए हमेशा बाल रोग विशेषज्ञ से पूछकर सही दवा लें।",
        pregnancyWarning:
          "गर्भावस्था या स्तनपान के दौरान उपयोग से पहले अपने डॉक्टर से सलाह ज़रूर लें।",
      },
      kn: {
        genericName: "ಪ್ಯಾರಸಿಟಮಾಲ್ (Paracetamol)",
        dosageForm: "ಮಾತ್ರೆ (Tablet)",
        drugClass: "ಜ್ವರ ಮತ್ತು ನೋವು ಕಡಿಮೆ ಮಾಡುವ ಔಷಧಿ",
        whatIsIt:
          "ಪ್ಯಾರಸಿಟಮಾಲ್ ಜ್ವರವನ್ನು ಇಳಿಸಲು ಮತ್ತು ತಲೆನೋವು, ಮೈಕೈ ನೋವು ಅಥವಾ ಹಲ್ಲುನೋವಿನಂತಹ ಸೌಮ್ಯ ನೋವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಬಳಸುವ ಸಾಮಾನ್ಯ ಔಷಧಿಯಾಗಿದೆ.",
        usedFor: [
          "ಜ್ವರ ಕಡಿಮೆ ಮಾಡಲು",
          "ತಲೆನೋವು ಮತ್ತು ಮೈಕೈ ನೋವಿಗೆ",
          "ಸ್ನಾಯು ಅಥವಾ ಹಲ್ಲು ನೋವಿನ ಉಪಶಮನಕ್ಕೆ",
        ],
        howItWorks:
          "ಇದು ಮೆದುಳಿನಲ್ಲಿರುವ ನೋವು ಮತ್ತು ತಾಪಮಾನದ ಸಂಕೇತಗಳನ್ನು ಶಾಂತಗೊಳಿಸಿ ದೇಹವನ್ನು ತಂಪಾಗಿಸುತ್ತದೆ.",
        precautions: [
          "ಇತರ ಶೀತ ಅಥವಾ ನೋವಿನ ಔಷಧಿಗಳ ಲೇಬಲ್ ಪರಿಶೀಲಿಸಿ — ಹಲವು ಔಷಧಿಗಳಲ್ಲಿ ಪ್ಯಾರಸಿಟಮಾಲ್ ಇರುತ್ತದೆ. ಎರಡನ್ನು ಒಟ್ಟಿಗೆ ಸೇವಿಸಿದರೆ ಯಕೃತ್ತಿಗೆ (Liver) ಹಾನಿಯಾಗಬಹುದು.",
          "ಯಕೃತ್ತಿನ ಸಮಸ್ಯೆ ಇರುವವರು ಅಥವಾ ಮದ್ಯಪಾನ ಮಾಡುವವರು ಮೊದಲು ವೈದ್ಯರನ್ನು ಕೇಳಿ.",
        ],
        storageInstructions:
          "ತಂಪಾದ, ಒಣ ಜಾಗದಲ್ಲಿ (30°C ಗಿಂತ ಕಡಿಮೆ) ಮಕ್ಕಳ ಕೈಗೆ ಸಿಗದಂತೆ ಮೂಲ ಪ್ಯಾಕ್‌ನಲ್ಲಿ ಇರಿಸಿ.",
        childWarning:
          "650 mg ಮಾತ್ರೆ ಚಿಕ್ಕ ಮಕ್ಕಳಿಗೆ ಸೂಕ್ತವಲ್ಲ. ಮಕ್ಕಳಿಗೆ ಯಾವಾಗಲೂ ಮಕ್ಕಳ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      },
      ta: {
        genericName: "பாராசிட்டமால் (Paracetamol)",
        dosageForm: "மாத்திரை",
        drugClass: "காய்ச்சல் மற்றும் வலி நிவாரணி",
        whatIsIt:
          "பாராசிட்டமால் காய்ச்சலைக் குறைக்கவும், தலைவலி, உடல் வலி, பல் வலி போன்ற லேசான வலிகளைத் தணிக்கவும் பொதுவாகப் பயன்படுத்தப்படும் மருந்து.",
        storageInstructions:
          "குளிர்ந்த, உலர்ந்த இடத்தில் (30°C-க்குக் கீழ்), குழந்தைகளுக்கு எட்டாத இடத்தில் வைக்கவும்.",
      },
      te: {
        genericName: "పారాసిటమాల్ (Paracetamol)",
        dosageForm: "మాత్ర (టాబ్లెట్)",
        drugClass: "జ్వరం మరియు నొప్పి తగ్గించే మందు",
        whatIsIt:
          "పారాసిటమాల్ జ్వరాన్ని తగ్గించడానికి మరియు తలనొప్పి, ఒళ్ళు నొప్పులు, పంటి నొప్పిని తగ్గించడానికి విస్తృతంగా వాడే మందు.",
      },
      mr: {
        genericName: "पॅरासिटामॉल (Paracetamol)",
        dosageForm: "गोळी (टॅब्लेट)",
        drugClass: "ताप आणि वेदनाशामक औषध",
        whatIsIt:
          "पॅरासिटामॉल हे ताप कमी करण्यासाठी आणि डोकेदुखी, अंगदुखी किंवा दातदुखी कमी करण्यासाठी वापरले जाणारे सामान्य औषध आहे.",
      },
      ur: {
        genericName: "پیراسیٹامول (Paracetamol)",
        dosageForm: "گولی",
        drugClass: "بخار اور درد کم کرنے کی دوا",
        whatIsIt:
          "پیراسیٹامول بخار کم کرنے اور ہلکے سے درمیانے درد جیسے سر درد یا جسم کے درد میں آرام کے لیے عام استعمال ہونے والی دوا ہے۔",
      },
    },
    searchKeywords:
      "paracetamol acetaminophen dolo 650 dolo650 calpol crocin p650 pacimol fever headache pain bukhar jwara पैरासिटामोल डोलो ಪ್ಯಾರಸಿಟಮಾಲ್ డోలో பாராசிட்டமால்",
  },
  {
    id: "med-cetirizine-10",
    slug: "cetirizine-10",
    genericName: "Cetirizine Hydrochloride",
    brandNames: ["Cetzine", "Okacet", "Zyrtec", "Alerid", "Incidal-M"],
    strength: "10 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Cipla / GSK / Dr. Reddy's / Jan Aushadhi",
    drugClass: "Allergy relief medicine (Antihistamine)",
    prescriptionStatus: "OTC",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Cetirizine is an allergy medicine that helps relieve sneezing, runny nose, watery eyes, itching, and skin hives caused by dust, pollen, or mild allergies.",
    usedFor: [
      "Sneezing, runny nose, and itchy nose due to allergies",
      "Itchy or watery eyes",
      "Skin itching, redness, and hives (urticaria)",
    ],
    howItWorks:
      "During an allergy, your body releases a chemical called histamine that causes itching and sneezing. Cetirizine blocks histamine signals to calm those symptoms.",
    precautions: [
      "May cause mild sleepiness or drowsiness in some people — be careful when driving, riding a two-wheeler, or using machines.",
      "People with kidney disease should check with a doctor before using.",
      "Avoid alcohol, as it can increase drowsiness.",
      "Does NOT treat life-threatening allergic swelling or choking — seek emergency help (108/112) immediately for severe reactions.",
    ],
    sideEffectsCommon: [
      "Drowsiness or feeling sleepy",
      "Dry mouth",
      "Mild tiredness or headache",
    ],
    sideEffectsSerious: [
      "Trouble passing urine",
      "Fast or uneven heartbeat",
      "Severe dizziness or fainting",
      "Worsening allergic swelling of lips, face, or throat (call 108/112)",
    ],
    interactionsSummary: [
      "Alcohol or sleeping pills (increases drowsiness)",
      "Other antihistamine medicines such as Levocetirizine or Chlorpheniramine (avoid duplicate allergy drugs unless prescribed)",
      "Strong pain or anxiety medicines that cause sleepiness",
    ],
    storageInstructions:
      "Store in a dry place below 30°C inside the blister strip, away from heat and moisture.",
    expiryGuidance:
      "Check the EXP month printed on the pack. Expired tablets lose strength and should be safely disposed of.",
    whenToSeeDoctor: [
      "If hives or rash spread quickly or keep coming back",
      "If allergy symptoms do not improve after several days",
      "Immediately if there is breathing trouble or swelling of throat/tongue",
    ],
    childWarning:
      "Consult a pediatrician before giving allergy tablets to children; liquid syrups with weight-guided dosing are usually used for young children.",
    pregnancyWarning:
      "Discuss with your doctor before using during pregnancy or while breastfeeding.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Essential Medicines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a698026.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "सेटिरिज़ीन (Cetirizine)",
        dosageForm: "गोली",
        drugClass: "एलर्जी कम करने की दवा (एंटीहिस्टामाइन)",
        whatIsIt:
          "सेटिरिज़ीन एक एलर्जी की दवा है जो छींक आना, नाक बहना, आंखों से पानी आना, खुजली और त्वचा पर पित्ती (चकत्ते) में राहत देती है।",
        precautions: [
          "कुछ लोगों को इससे हल्की नींद आ सकती है — वाहन चलाते समय सावधान रहें।",
          "किडनी की समस्या होने पर पहले डॉक्टर से पूछें।",
          "गंभीर एलर्जी या सांस फूलने की स्थिति में यह काफी नहीं है — तुरंत 108/112 पर कॉल करें।",
        ],
      },
      kn: {
        genericName: "ಸೆಟಿರಿಝಿನ್ (Cetirizine)",
        dosageForm: "ಮಾತ್ರೆ",
        drugClass: "ಅಲರ್ಜಿ ನಿವಾರಕ ಔಷಧಿ",
        whatIsIt:
          "ಧೂಳು ಅಥವಾ ಅಲರ್ಜಿಯಿಂದ ಬರುವ ಸೀನು, ಮೂಗು ಸೋರುವಿಕೆ, ಕಣ್ಣಿನ ತುರಿಕೆ ಮತ್ತು ಚರ್ಮದ ತುರಿಕೆ ಕಡಿಮೆ ಮಾಡಲು ಬಳಸುವ ಔಷಧಿ.",
      },
    },
    searchKeywords:
      "cetirizine cetzine okacet zyrtec alerid allergy sneezing itching cold runny nose एलर्जी सेटिरिज़ीन ಅಲರ್ಜಿ",
  },
  {
    id: "med-amoxicillin-500",
    slug: "amoxicillin-500",
    genericName: "Amoxicillin",
    brandNames: ["Mox 500", "Novamox 500", "Almox 500", "Cipmox 500"],
    strength: "500 mg",
    dosageForm: "Capsule",
    manufacturerExample: "Sun Pharma / Cipla / Alkem / Jan Aushadhi",
    drugClass: "Antibiotic (Penicillin family)",
    prescriptionStatus: "RX_SCHEDULE_H1",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "capsule",
    whatIsIt:
      "Amoxicillin is a prescription antibiotic used to treat specific bacterial infections. It does NOT work for viral infections like the common cold or simple flu.",
    usedFor: [
      "Doctor-diagnosed bacterial throat, ear, or sinus infections",
      "Certain chest, urinary, or dental bacterial infections",
      "Only when prescribed after medical examination",
    ],
    howItWorks:
      "It stops harmful bacteria from building protective outer walls, allowing your body's natural defenses to clear the bacterial infection.",
    precautions: [
      "STRICTLY tell your doctor if you have EVER had an allergy to penicillin or similar antibiotics.",
      "Never buy or take antibiotics on your own without a valid doctor's prescription.",
      "Do not save leftover capsules or share them with family members.",
      "Stopping an antibiotic early without asking your doctor can allow resistant bacteria to return.",
    ],
    sideEffectsCommon: [
      "Loose stools or mild diarrhea",
      "Mild nausea or stomach upset",
      "Mild skin rash (report any rash to your doctor)",
    ],
    sideEffectsSerious: [
      "Severe allergic reaction: hives, swollen face/throat, wheezing, breathing trouble (Emergency — call 108/112)",
      "Severe watery or bloody diarrhea, even weeks after finishing",
      "Blistering or peeling skin rash",
      "Yellowing of eyes or skin",
    ],
    interactionsSummary: [
      "Blood thinners like Warfarin (may increase bleeding risk)",
      "Methotrexate (may raise side effect levels)",
      "Allopurinol (may increase chance of skin rash)",
      "Combined with other antibiotics without doctor supervision",
    ],
    storageInstructions:
      "Keep capsules tightly sealed in a cool, dry place below 25°C. Moisture damages penicillin antibiotics quickly.",
    expiryGuidance:
      "Never use expired antibiotics — they may not clear an infection and can become unsafe. Look for red Schedule H1 warning box on Indian packs.",
    whenToSeeDoctor: [
      "If you develop ANY skin rash, itching, or swelling after taking it",
      "If severe diarrhea develops",
      "If symptoms do not improve or worsen as advised by your doctor",
    ],
    childWarning:
      "Children must only receive antibiotics prescribed by a doctor in exact weight-based liquid/dispersible doses.",
    pregnancyWarning:
      "Only use during pregnancy or breastfeeding if specifically prescribed by your doctor.",
    sourceName: "NLEM India 2022 / CDSCO Schedule H1 / WHO AWaRe Book / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a685001.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "एमोक्सिसिलिन (Amoxicillin)",
        dosageForm: "कैप्सूल",
        drugClass: "एंटीबायोटिक (पेनिसिलिन समूह) — कड़ी पर्ची दवा",
        whatIsIt:
          "एमोक्सिसिलिन डॉक्टर की पर्ची पर मिलने वाला एंटीबायोटिक है जो बैक्टीरिया से होने वाले संक्रमण का इलाज करता है। यह सामान्य वायरल सर्दी-जुकाम में काम नहीं करता।",
        precautions: [
          "यदि आपको कभी पेनिसिलिन या किसी एंटीबायोटिक से एलर्जी हुई हो तो डॉक्टर को ज़रूर बताएं।",
          "डॉक्टर की पर्ची के बिना कभी एंटीबायोटिक न खरीदें और न दूसरों के साथ बांटें।",
          "डॉक्टर की सलाह के बिना कोर्स बीच में न रोकें।",
        ],
      },
    },
    searchKeywords:
      "amoxicillin mox novamox almox cipmox 500 antibiotic penicillin infection schedule h1 एमोक्सिसिलिन एंटीबायोटिक",
  },
  {
    id: "med-metformin-500",
    slug: "metformin-500",
    genericName: "Metformin Hydrochloride",
    brandNames: ["Glycomet 500", "Glucophage", "Obimet", "Cetapin XR 500"],
    strength: "500 mg",
    dosageForm: "Tablet",
    manufacturerExample: "USV / Sanofi / Franco-Indian / Jan Aushadhi",
    drugClass: "Blood sugar control medicine for Type 2 Diabetes (Biguanide)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Metformin is a widely prescribed daily medicine that helps control high blood sugar levels in adults with Type 2 diabetes, along with healthy food and physical activity.",
    usedFor: [
      "Managing blood sugar in Type 2 diabetes (as prescribed)",
      "Sometimes prescribed for specific insulin-resistance conditions like PCOS",
    ],
    howItWorks:
      "It lowers the extra sugar made by the liver and helps the body's muscles respond better to natural insulin.",
    precautions: [
      "Requires regular doctor follow-ups, blood sugar checks, and periodic kidney and Vitamin B12 tests.",
      "Before any X-ray or CT scan with contrast dye, or before surgery, inform your doctor that you take Metformin.",
      "Avoid excessive alcohol intake (raises risk of a rare serious condition called lactic acidosis).",
      "Do not stop or change diabetes medicine on your own.",
    ],
    sideEffectsCommon: [
      "Mild stomach upset, gas, or bloating (especially when first starting)",
      "Mild nausea or loose stools",
      "Metallic taste in the mouth",
    ],
    sideEffectsSerious: [
      "Very rare but urgent: unusual muscle pain, extreme tiredness, feeling cold, fast breathing, stomach pain, or dizziness (possible lactic acidosis — seek emergency care)",
      "Low Vitamin B12 levels over long-term use (numbness/tingling in hands or feet)",
    ],
    interactionsSummary: [
      "Heavy alcohol consumption",
      "CT scan / angiography iodinated contrast dyes (doctor may temporarily hold)",
      "Other diabetes medicines like insulin or sulfonylureas (may cause low blood sugar together)",
    ],
    storageInstructions:
      "Keep tablets in original foil strip at room temperature (below 30°C), protected from heat and moisture.",
    expiryGuidance:
      "Check expiry before refilling monthly pill boxes. Extended-release (SR/XR) tablets should not be crushed unless your pharmacist confirms.",
    whenToSeeDoctor: [
      "If severe vomiting, dehydration, or high fever occurs",
      "If you feel sudden extreme weakness, rapid breathing, or muscle pain",
      "For regular HbA1c, kidney, and Vitamin B12 monitoring",
    ],
    childWarning:
      "Only for pediatric patients when specifically diagnosed and supervised by a specialist doctor.",
    pregnancyWarning:
      "Blood sugar control in pregnancy requires close supervision by an obstetrician and endocrinologist.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Essential Medicines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a696005.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "मेटफॉर्मिन (Metformin)",
        dosageForm: "गोली",
        drugClass: "शुगर (टाइप 2 डायबिटीज़) नियंत्रण की दवा",
        whatIsIt:
          "मेटफॉर्मिन डॉक्टर की सलाह से दी जाने वाली प्रमुख दवा है जो टाइप 2 डायबिटीज़ में बढ़े हुए ब्लड शुगर को नियंत्रित करने में मदद करती है।",
        precautions: [
          "समय-समय पर शुगर, किडनी और विटामिन B12 की जांच करवाएं।",
          "सीटी स्कैन (डाई वाला) या ऑपरेशन से पहले डॉक्टर को बताएं कि आप मेटफॉर्मिन लेते हैं।",
          "अधिक शराब से बचें और अपनी मर्ज़ी से दवा बंद न करें।",
        ],
      },
      kn: {
        genericName: "ಮೆಟ್‌ಫಾರ್ಮಿನ್ (Metformin)",
        dosageForm: "ಮಾತ್ರೆ",
        drugClass: "ಸಕ್ಕರೆ ಕಾಯಿಲೆ (ಮಧುಮೇಹ) ನಿಯಂತ್ರಣ ಔಷಧಿ",
        whatIsIt:
          "ಟೈಪ್ 2 ಮಧುಮೇಹದಲ್ಲಿ ರಕ್ತದ ಸಕ್ಕರೆ ಮಟ್ಟವನ್ನು ನಿಯಂತ್ರಿಸಲು ವೈದ್ಯರು ಸೂಚಿಸುವ ಸಾಮಾನ್ಯ ಔಷಧಿ.",
      },
    },
    searchKeywords:
      "metformin glycomet glucophage obimet cetapin 500 diabetes sugar blood sugar madhumeh मेटफॉर्मिन शुगर ಮಧುಮೇಹ",
  },
  {
    id: "med-amlodipine-5",
    slug: "amlodipine-5",
    genericName: "Amlodipine Besilate",
    brandNames: ["Amlong 5", "Amlokind 5", "Stamlo 5", "Amlopres 5"],
    strength: "5 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Micro Labs / Mankind / Dr. Reddy's / Cipla",
    drugClass: "Blood pressure & heart medicine (Calcium channel blocker)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Amlodipine is a prescription medicine used to lower high blood pressure (hypertension) and help prevent certain types of chest pain (angina).",
    usedFor: [
      "Managing high blood pressure to lower long-term stroke and heart risk",
      "Helping prevent stable angina (doctor-diagnosed heart-related chest pain)",
    ],
    howItWorks:
      "It gently relaxes and widens tight blood vessels so blood flows smoothly and the heart does not have to pump as hard.",
    precautions: [
      "High blood pressure often has NO symptoms — do not stop taking this medicine suddenly just because you feel fine.",
      "Stand up slowly from sitting or lying down if you feel lightheaded.",
      "Inform your doctor if you have severe liver disease or heart valve narrowing.",
      "Keep track of your blood pressure readings at home or at your clinic.",
    ],
    sideEffectsCommon: [
      "Mild swelling around the ankles or feet",
      "Mild headache or warmth/flushing in the face",
      "Feeling tired or slightly dizzy",
    ],
    sideEffectsSerious: [
      "Fainting or severe dizziness",
      "Worsening chest pain (Emergency — call 108/112)",
      "Fast or pounding heartbeat",
      "Severe ankle/leg swelling or shortness of breath",
    ],
    interactionsSummary: [
      "Certain cholesterol medicines like Simvastatin (higher doses need doctor review)",
      "NSAID painkillers like Ibuprofen (regular use can blunt blood pressure lowering)",
      "Grapefruit / certain antifungal drugs (can raise medicine levels in the blood)",
    ],
    storageInstructions:
      "Store in original strip at room temperature (below 30°C), away from direct light and humidity.",
    expiryGuidance:
      "Always check EXP date on the strip edge before starting a new strip.",
    whenToSeeDoctor: [
      "If ankle swelling becomes uncomfortable or noticeable",
      "If blood pressure stays too high or drops very low with dizziness",
      "Immediately for chest pain or sudden shortness of breath (call 108/112)",
    ],
    childWarning:
      "Use in children is strictly only under a pediatric heart/kidney specialist.",
    pregnancyWarning:
      "Inform your doctor right away if pregnant or planning pregnancy; blood pressure requires specialized care.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Essential Medicines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a692044.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "एम्लोडिपिन (Amlodipine)",
        dosageForm: "गोली",
        drugClass: "ब्लड प्रेशर (BP) की दवा",
        whatIsIt:
          "एम्लोडिपिन डॉक्टर की पर्ची से मिलने वाली दवा है जो बढ़े हुए ब्लड प्रेशर (हाई बीपी) को कम करने में मदद करती है।",
        precautions: [
          "हाई बीपी के अक्सर कोई लक्षण नहीं दिखते — अच्छा महसूस होने पर भी डॉक्टर से पूछे बिना दवा बंद न करें।",
          "चक्कर महसूस हो तो बैठकर या लेटकर धीरे-धीरे उठें।",
        ],
      },
    },
    searchKeywords:
      "amlodipine amlong amlokind stamlo amlopres 5 bp blood pressure hypertension heart बीपी एम्लोडिपिन",
  },
  {
    id: "med-pantoprazole-40",
    slug: "pantoprazole-40",
    genericName: "Pantoprazole Sodium",
    brandNames: ["Pan-40", "Pantocid 40", "Pantodac 40", "Pansec 40"],
    strength: "40 mg",
    dosageForm: "Gastro-resistant Tablet",
    manufacturerExample: "Alkem / Sun Pharma / Zydus / Cipla",
    drugClass: "Stomach acid reducer (Proton Pump Inhibitor / PPI)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Pantoprazole reduces excess acid made by the stomach. Doctors prescribe it for acidity, heartburn (acid reflux/GERD), and stomach ulcers.",
    usedFor: [
      "Heartburn and acid reflux (GERD)",
      "Stomach or duodenal ulcers",
      "Protecting the stomach when prescribed alongside certain painkillers",
    ],
    howItWorks:
      "It turns down the tiny acid-making pumps inside the stomach lining so irritated tissue gets time to calm down and heal.",
    precautions: [
      "Swallow the tablet whole — do NOT crush, chew, or break gastro-resistant tablets (the special coating protects the medicine from stomach acid).",
      "Avoid taking acid reducers for many months or years without a doctor reviewing whether you still need them.",
      "Long-term use may affect Magnesium, Vitamin B12, or bone strength.",
      "Sudden chest pain could be a heart problem, NOT just gas/acidity — seek urgent care if unsure!",
    ],
    sideEffectsCommon: [
      "Mild headache",
      "Mild gas, nausea, or diarrhea",
    ],
    sideEffectsSerious: [
      "Persistent watery diarrhea",
      "Muscle cramps, weakness, or irregular heartbeat (low magnesium with long-term use)",
      "Severe rash or kidney trouble signs (reduced urination)",
    ],
    interactionsSummary: [
      "Levothyroxine (thyroid tablet — separate spacing as advised by pharmacist/doctor)",
      "Certain blood thinners, iron supplements, or antifungal medicines that need stomach acid",
      "Methotrexate",
    ],
    storageInstructions:
      "Keep inside moisture-proof aluminum strip below 30°C. Do not leave exposed outside the strip.",
    expiryGuidance:
      "Check EXP on the strip before use. Never use cracked or swollen coated tablets.",
    whenToSeeDoctor: [
      "If difficulty swallowing, black/tarry stools, vomiting blood, or unexplained weight loss occurs",
      "If acidity does not improve after the doctor-recommended period",
      "Immediately if 'acidity' feels like crushing chest pain radiating to arm/jaw/back (call 108/112)",
    ],
    childWarning:
      "Use in children only when specifically prescribed by a pediatrician.",
    pregnancyWarning:
      "Ask your obstetrician before taking during pregnancy or breastfeeding.",
    sourceName: "NLEM India 2022 / CDSCO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601246.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "पैंटोप्राज़ोल (Pantoprazole)",
        dosageForm: "कोटेड गोली",
        drugClass: "एसिडिटी / गैस कम करने की दवा (PPI)",
        whatIsIt:
          "पैंटोप्राज़ोल पेट में बनने वाले अतिरिक्त तेज़ाब (एसिड) को कम करती है। इसका उपयोग एसिडिटी, सीने में जलन और पेट के छालों के लिए किया जाता है।",
        precautions: [
          "इस गोली को पूरा निगलें — तोड़ें या चबाएं नहीं।",
          "तेज़ सीने का दर्द हमेशा गैस नहीं होता, यह दिल की समस्या भी हो सकती है — संदेह होने पर तुरंत 108/112 बुलाएं।",
          "डॉक्टर की सलाह के बिना महीनों तक लगातार न लें।",
        ],
      },
    },
    searchKeywords:
      "pantoprazole pan 40 pan40 pantocid pantodac acidity gas heartburn ulcer gerd ppi गैस एसिडिटी पैन 40",
  },
  {
    id: "med-omeprazole-20",
    slug: "omeprazole-20",
    genericName: "Omeprazole",
    brandNames: ["Omez 20", "Ocid 20", "Lomac 20", "Omecip 20"],
    strength: "20 mg",
    dosageForm: "Capsule",
    manufacturerExample: "Dr. Reddy's / Zydus / Cipla / Jan Aushadhi",
    drugClass: "Stomach acid reducer (Proton Pump Inhibitor / PPI)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "capsule",
    whatIsIt:
      "Omeprazole is an acid-reducing capsule used to ease frequent acid reflux, stomach ulcers, and acid-related stomach irritation.",
    usedFor: [
      "Frequent heartburn and acid reflux",
      "Healing stomach and upper intestine ulcers",
      "Part of doctor-prescribed treatment for H. pylori stomach infection",
    ],
    howItWorks:
      "It decreases the amount of acid secreted by the lining of your stomach.",
    precautions: [
      "Tell your doctor if you take Clopidogrel (a heart blood thinner) — Omeprazole can reduce how well Clopidogrel works.",
      "Swallow the capsule whole with water; do not crush or chew the tiny beads inside.",
      "Do not mistake heart chest pain for indigestion.",
    ],
    sideEffectsCommon: [
      "Headache",
      "Mild stomach pain, gas, nausea, or constipation",
    ],
    sideEffectsSerious: [
      "Severe persistent diarrhea",
      "Signs of low magnesium or Vitamin B12 on long-term use",
      "Severe skin rash or allergic swelling",
    ],
    interactionsSummary: [
      "Clopidogrel (MAJOR — reduces anti-clotting protection; doctors often choose a different acid reducer)",
      "Levothyroxine (absorption affected)",
      "Warfarin, Diazepam, Methotrexate",
    ],
    storageInstructions:
      "Store in a cool, dry place below 25°C, tightly sealed inside the strip.",
    expiryGuidance:
      "Verify EXP date on the blister pack before swallowing.",
    whenToSeeDoctor: [
      "If trouble swallowing, painful swallowing, dark tarry stools, or persistent vomiting occurs",
      "If you are prescribed Clopidogrel along with Omeprazole — verify with your doctor immediately",
    ],
    childWarning: "Pediatric use requires physician prescription.",
    pregnancyWarning: "Check with your doctor if pregnant or breastfeeding.",
    sourceName: "WHO Model List / NLEM India 2022 / CDSCO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a693050.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "ओमेप्राज़ोल (Omeprazole)",
        dosageForm: "कैप्सूल",
        drugClass: "एसिडिटी कम करने की दवा",
        whatIsIt:
          "ओमेप्राज़ोल पेट के अतिरिक्त एसिड को कम करने वाला कैप्सूल है जो जलन, एसिड रिफ्लक्स और अल्सर में मदद करता है।",
      },
    },
    searchKeywords:
      "omeprazole omez ocid lomac omecip 20 gas acidity heartburn ulcer ओमेज़ ओमेप्राज़ोल",
  },
  {
    id: "med-ors-who",
    slug: "ors-who-formula",
    genericName: "Oral Rehydration Salts (ORS — WHO Low-Osmolarity)",
    brandNames: ["Electral", "Prolyte ORS", "Walyte", "Jan Aushadhi ORS"],
    strength: "21.8 g sachet (for 1 Litre clean water)",
    dosageForm: "Oral Powder Sachet",
    manufacturerExample: "FDC Ltd. / Cipla / PMBJP Jan Aushadhi",
    drugClass: "Rehydration & electrolyte solution",
    prescriptionStatus: "OTC",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "powder",
    whatIsIt:
      "ORS is a life-saving balanced mix of clean salts and glucose recommended by the WHO to replace water and essential body salts lost during loose motions (diarrhea), vomiting, or heat exhaustion.",
    usedFor: [
      "Preventing and treating mild-to-moderate dehydration from loose motions",
      "Replacing lost water and salts during vomiting or heavy sweating in summer heat",
    ],
    howItWorks:
      "The exact balance of sugar and salt helps the intestine absorb water much faster and more effectively than plain water alone.",
    precautions: [
      "ONLY use packets marked 'WHO Recommended Formula' (low osmolarity). Sugary fruit drinks or energy drinks labeled 'ORSL' are NOT true medical ORS.",
      "Always mix the sachet with the exact amount of clean drinking water printed on THAT packet (some packets are for 1 Litre, small packets are for 200 mL).",
      "Do NOT boil the solution after mixing and do NOT add extra sugar or salt.",
      "Discard any unused mixed ORS after 24 hours.",
    ],
    sideEffectsCommon: [
      "Very safe when mixed correctly",
      "Drinking too fast can cause mild vomiting — take small, frequent sips",
    ],
    sideEffectsSerious: [
      "Signs of severe dehydration (very little or no urine, sunken eyes, dry crying, extreme sleepiness, unable to keep fluids down) — rush to a hospital immediately",
      "People with kidney failure or strict fluid/potassium limits should ask their doctor",
    ],
    interactionsSummary: [
      "Generally minimal interactions; people on kidney/heart potassium restrictions should check with their doctor",
    ],
    storageInstructions:
      "Store unopened dry sachets in a cool, dry place. Once mixed in clean water, keep covered and discard after 24 hours.",
    expiryGuidance:
      "Check expiry printed on the packet edge. Do not use if the packet is torn, damp, or clumped into hard brown lumps.",
    whenToSeeDoctor: [
      "If blood appears in stool or high fever accompanies diarrhea",
      "If a child or senior passes no urine for 6–8 hours or seems limp/drowsy",
      "If repeated vomiting prevents taking even small sips",
    ],
    childWarning:
      "ORS is vital for children with diarrhea, but infants and young children dehydrate rapidly — always consult a doctor promptly if diarrhea continues or vomiting occurs.",
    pregnancyWarning:
      "Generally considered safe for hydration when prepared properly, though persistent vomiting or diarrhea in pregnancy needs doctor review.",
    sourceName: "WHO / UNICEF ORS Guidelines / NLEM India 2022 / CDSCO",
    sourceUrl: "https://www.who.int/publications/i/item/WHO-FCH-CAH-06.1",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "ओ.आर.एस. — WHO जीवन रक्षक घोल (ORS)",
        dosageForm: "पाउडर पैकेट",
        drugClass: "पानी और नमक की कमी पूरी करने वाला घोल",
        whatIsIt:
          "ORS विश्व स्वास्थ्य संगठन (WHO) द्वारा अनुशंसित नमक और ग्लूकोज़ का सुरक्षित मिश्रण है जो दस्त, उल्टी या लू लगने पर शरीर में पानी व नमक की कमी को पूरा करता है।",
        precautions: [
          "केवल 'WHO Formula' लिखा असली ORS पैकेट ही चुनें। मीठे जूस/ड्रिंक असली ORS नहीं होते।",
          "पैकेट पर लिखी बिल्कुल सही मात्रा में साफ पीने का पानी मिलाएं।",
          "बना हुआ घोल 24 घंटे के अंदर इस्तेमाल करें, उसके बाद फेंक दें।",
        ],
      },
      kn: {
        genericName: "ಓ.ಆರ್.ಎಸ್ (ORS - WHO ಸೂತ್ರ)",
        dosageForm: "ಪುಡಿ ಪ್ಯಾಕೆಟ್",
        drugClass: "ನಿರ್ಜಲೀಕರಣ ತಡೆಗಟ್ಟುವ ದ್ರಾವಣ",
        whatIsIt:
          "ಅತಿಸಾರ (ಭೇದಿ), ವಾಂತಿ ಅಥವಾ ಬಿಸಿಲಿನ ತಾಪದಿಂದ ದೇಹದಲ್ಲಿ ಕಡಿಮೆಯಾದ ನೀರು ಮತ್ತು ಲವಣಾಂಶವನ್ನು ತುಂಬಲು ಬಳಸುವ WHO ಪ್ರಮಾಣಿತ ಪುಡಿ.",
      },
    },
    searchKeywords:
      "ors electral prolyte walyte dehydration diarrhea loose motion vomiting heat salt sugar ओआरएस इलेक्ट्रोल दस्त",
  },
  {
    id: "med-ibuprofen-400",
    slug: "ibuprofen-400",
    genericName: "Ibuprofen",
    brandNames: ["Brufen 400", "Ibugesic", "Combiflam (contains Ibuprofen + Paracetamol)"],
    strength: "400 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Abbott / Cipla / Sanofi / Jan Aushadhi",
    drugClass: "Pain, fever & swelling reliever (NSAID)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Ibuprofen is an anti-inflammatory pain reliever (NSAID) used to lower fever and reduce pain accompanied by swelling, such as sprains, joint pain, dental pain, or period cramps.",
    usedFor: [
      "Muscle aches, sprains, and joint swelling",
      "Toothache and menstrual cramps",
      "Fever or pain when recommended by a doctor",
    ],
    howItWorks:
      "It lowers chemicals in the body called prostaglandins that cause swelling, pain, and fever.",
    precautions: [
      "Can irritate the stomach lining — people with stomach ulcers, acidity, kidney disease, heart disease, asthma, or dengue suspicion should avoid NSAIDs and consult a doctor.",
      "IMPORTANT IN INDIA: During possible dengue fever, NSAIDs like Ibuprofen are avoided because they increase bleeding risk — always consult a doctor for fever.",
      "Do not combine with other NSAIDs (like Diclofenac, Aceclofenac, Naproxen) or Aspirin without doctor advice.",
      "Seniors over 65 have higher risk of stomach bleeding and kidney strain from NSAIDs.",
    ],
    sideEffectsCommon: [
      "Stomach burning, indigestion, or mild nausea",
      "Mild dizziness",
    ],
    sideEffectsSerious: [
      "Black, tarry stools or vomiting blood (stomach bleeding — Emergency 108/112)",
      "Sudden drop in urination or leg swelling (kidney issue)",
      "Wheezing or asthma flare-up",
      "Severe rash or swelling of face/throat",
    ],
    interactionsSummary: [
      "Aspirin (can interfere with low-dose heart Aspirin and raise stomach bleeding risk)",
      "Blood thinners like Clopidogrel or Warfarin (high bleeding risk)",
      "Blood pressure medicines like Losartan or Amlodipine (can lower BP control and strain kidneys)",
    ],
    storageInstructions:
      "Keep in original strip below 30°C away from children and damp air.",
    expiryGuidance: "Check EXP month on the strip before use.",
    whenToSeeDoctor: [
      "If stomach pain, heartburn, or dark stools appear",
      "If fever could be dengue or persists past 2–3 days",
      "Before regular use if you are over 60 or take BP/heart medicines",
    ],
    childWarning:
      "400 mg tablets are NOT for young children. Never give Ibuprofen to dehydrated children without pediatric evaluation.",
    pregnancyWarning:
      "Avoid Ibuprofen during pregnancy (especially second and third trimester) unless explicitly directed by your obstetrician.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Model List / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682159.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "आइबुप्रोफेन (Ibuprofen)",
        dosageForm: "गोली",
        drugClass: "दर्द और सूजन कम करने की दवा (NSAID)",
        whatIsIt:
          "आइबुप्रोफेन दर्द और सूजन कम करने की दवा है, जैसे मोच, जोड़ों का दर्द, दांत का दर्द या माहवारी का दर्द।",
        precautions: [
          "डेंगू की आशंका वाले बुखार में डॉक्टर की सलाह के बिना आइबुप्रोफेन न लें (खून बहने का खतरा)।",
          "पेट के अल्सर, किडनी, दिल, अस्थमा या 65+ उम्र के लोगों को विशेष सावधानी और डॉक्टर की सलाह ज़रूरी है।",
        ],
      },
    },
    searchKeywords:
      "ibuprofen brufen ibugesic 400 painkiller swelling nsaid toothache sprain दर्द सूजन ब्रूफेन",
  },
  {
    id: "med-aspirin-75",
    slug: "aspirin-75",
    genericName: "Aspirin (Acetylsalicylic Acid) Low-Dose",
    brandNames: ["Ecosprin 75", "Delisprin 75", "Loprin 75"],
    strength: "75 mg",
    dosageForm: "Gastro-resistant Tablet",
    manufacturerExample: "USV Ltd. / Aristo / Jan Aushadhi",
    drugClass: "Blood thinner / Antiplatelet medicine",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Low-dose Aspirin (75 mg) helps prevent dangerous blood clots from forming inside blood vessels. Doctors prescribe it to protect people with specific heart or stroke risks.",
    usedFor: [
      "Doctor-prescribed prevention of heart attack or clot-related stroke",
      "After heart stents or bypass surgery (strictly per cardiologist)",
    ],
    howItWorks:
      "It keeps tiny blood cells called platelets from sticking together too easily and blocking arteries.",
    precautions: [
      "Never start daily Aspirin on your own, and NEVER stop prescribed heart Aspirin without asking your cardiologist.",
      "Do NOT give Aspirin to children or teenagers with viral fever (risk of rare serious Reye's syndrome).",
      "Tell dentists or surgeons before any procedure that you take Aspirin.",
      "Swallow gastro-resistant tablets whole.",
    ],
    sideEffectsCommon: [
      "Mild heartburn or stomach irritation",
      "Bruising slightly more easily than usual",
    ],
    sideEffectsSerious: [
      "Black/tarry stools, coughing or vomiting blood (stomach bleeding — urgent medical care)",
      "Unusual severe bruising, nosebleeds that will not stop",
      "Ringing in the ears or severe allergic reaction",
    ],
    interactionsSummary: [
      "Ibuprofen (can block Aspirin's heart protection and increase stomach bleeding risk)",
      "Clopidogrel or Warfarin (sometimes prescribed together by cardiologists — closely monitor for bleeding)",
      "Steroids and alcohol (increase stomach ulcer risk)",
    ],
    storageInstructions:
      "Keep dry below 25°C. Discard if tablets smell strongly like vinegar (a sign Aspirin has broken down from moisture).",
    expiryGuidance:
      "Check EXP date. Strong vinegar odor means the medicine has degraded — do not use.",
    whenToSeeDoctor: [
      "Immediately if you see signs of bleeding (black stool, blood in urine, prolonged bleeding)",
      "Before any tooth extraction or surgery",
    ],
    childWarning:
      "Do NOT give Aspirin to children or teenagers with fever or flu-like symptoms due to risk of Reye's syndrome, unless directed by a specialist.",
    pregnancyWarning:
      "Only use in pregnancy if specifically prescribed by an obstetrician.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Essential Medicines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682878.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "एस्पिरिन कम खुराक (Aspirin 75 mg)",
        dosageForm: "कोटेड गोली",
        drugClass: "खून पतला करने / थक्का रोकने की दवा",
        whatIsIt:
          "कम खुराक वाली एस्पिरिन (75 mg) खून में खतरनाक थक्के बनने से रोकने के लिए दिल के डॉक्टर द्वारा दी जाती है।",
        precautions: [
          "बिना डॉक्टर से पूछे इसे न शुरू करें और न ही अचानक बंद करें।",
          "बुखार में बच्चों या किशोरों को एस्पिरिन न दें।",
        ],
      },
    },
    searchKeywords:
      "aspirin ecosprin 75 delisprin loprin blood thinner heart clot antiplatelet इकोस्प्रिन एस्पिरिन",
  },
  {
    id: "med-clopidogrel-75",
    slug: "clopidogrel-75",
    genericName: "Clopidogrel",
    brandNames: ["Clopilet 75", "Deplatt 75", "Clopivas 75", "Plavix"],
    strength: "75 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Sun Pharma / Torrent / Cipla / Jan Aushadhi",
    drugClass: "Blood thinner / Antiplatelet medicine",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Clopidogrel is a prescription antiplatelet medicine that keeps blood flowing smoothly and lowers the risk of blood clots after heart procedures, heart attack, or stroke.",
    usedFor: [
      "Protecting heart stents from clotting (as prescribed by cardiologist)",
      "Lowering risk of repeat heart attack or ischemic stroke",
    ],
    howItWorks:
      "It prevents blood platelets from clumping together to form dangerous blockages.",
    precautions: [
      "NEVER stop Clopidogrel suddenly without talking to your heart doctor — especially if you have a heart stent.",
      "Avoid Omeprazole/Esomeprazole acidity capsules without asking your doctor; they can weaken Clopidogrel.",
      "Inform every doctor and dentist that you take a blood thinner.",
    ],
    sideEffectsCommon: [
      "Easy bruising",
      "Minor cuts taking slightly longer to stop bleeding",
    ],
    sideEffectsSerious: [
      "Heavy or unstoppable bleeding, blood in urine or black tarry stool (call 108/112)",
      "Purple skin spots, sudden confusion, fever, or yellowing eyes",
    ],
    interactionsSummary: [
      "Omeprazole (MAJOR — reduces Clopidogrel's clot-blocking effect)",
      "Aspirin (combined bleeding risk — monitor closely when prescribed together as dual therapy)",
      "Ibuprofen / NSAIDs (increased stomach bleeding risk)",
    ],
    storageInstructions: "Store below 30°C in a dry place inside the foil strip.",
    expiryGuidance: "Check EXP month on the strip before each refill.",
    whenToSeeDoctor: [
      "Immediately for unusual bleeding, fainting, black stools, or severe headache after a fall",
    ],
    childWarning: "Adult specialist medicine — keep strictly away from children.",
    pregnancyWarning: "Discuss risks and benefits with your cardiologist and obstetrician.",
    sourceName: "NLEM India 2022 / CDSCO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a601040.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
    searchKeywords:
      "clopidogrel clopilet deplatt clopivas plavix 75 heart stent blood thinner antiplatelet क्लोपिडोग्रेल",
  },
  {
    id: "med-atorvastatin-10",
    slug: "atorvastatin-10",
    genericName: "Atorvastatin",
    brandNames: ["Atorva 10", "Lipitor", "Storvas 10", "Tonact 10"],
    strength: "10 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Zydus / Sun Pharma / Lupin / Jan Aushadhi",
    drugClass: "Cholesterol-lowering medicine (Statin)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Atorvastatin lowers unhealthy LDL cholesterol and triglycerides in the blood to help protect the heart and blood vessels over time.",
    usedFor: [
      "Managing high blood cholesterol alongside healthy diet and walking",
      "Lowering long-term heart attack and stroke risk when prescribed",
    ],
    howItWorks:
      "It slows down cholesterol production inside the liver so less fatty buildup sticks to artery walls.",
    precautions: [
      "Report any new, unexplained muscle pain, tenderness, or weakness to your doctor.",
      "Periodic liver and lipid profile blood tests are usually requested by your doctor.",
      "Avoid large amounts of grapefruit juice and heavy alcohol.",
    ],
    sideEffectsCommon: [
      "Mild muscle stiffness or joint ache",
      "Mild indigestion or gas",
    ],
    sideEffectsSerious: [
      "Severe muscle pain/weakness with dark brown urine",
      "Yellowing of eyes or skin, unusual extreme fatigue (liver concern)",
    ],
    interactionsSummary: [
      "Certain antibiotics/antifungals (e.g., Clarithromycin, Itraconazole; caution with Azithromycin)",
      "Large quantities of grapefruit juice",
      "Certain blood pressure or heart rhythm medicines (e.g., Amlodipine — monitor muscle aches)",
    ],
    storageInstructions: "Store below 30°C in a cool, dry place.",
    expiryGuidance: "Verify EXP date printed on the strip edge.",
    whenToSeeDoctor: [
      "If unexplained muscle pain, weakness, or dark urine develops",
    ],
    childWarning: "Pediatric use only under specialist supervision.",
    pregnancyWarning:
      "Should NOT be used during pregnancy or breastfeeding; consult your doctor immediately if pregnant.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Model List / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a600045.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "एटोरवास्टेटिन (Atorvastatin)",
        dosageForm: "गोली",
        drugClass: "कोलेस्ट्रॉल कम करने की दवा (स्टेटिन)",
        whatIsIt:
          "एटोरवास्टेटिन खून में खराब कोलेस्ट्रॉल को कम करके दिल और नसों की सुरक्षा करने में मदद करती है।",
      },
    },
    searchKeywords:
      "atorvastatin atorva lipitor storvas tonact 10 cholesterol statin heart कोलेस्ट्रॉल एटोरवास्टेटिन",
  },
  {
    id: "med-azithromycin-500",
    slug: "azithromycin-500",
    genericName: "Azithromycin",
    brandNames: ["Azithral 500", "Azee 500", "Azicip 500", "Zady 500"],
    strength: "500 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Alembic / Cipla / Mankind / Jan Aushadhi",
    drugClass: "Antibiotic (Macrolide)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Azithromycin is a prescription antibiotic used for specific bacterial infections. Like all antibiotics, it does NOT cure viral colds, coughs, or viral fever.",
    usedFor: [
      "Doctor-diagnosed bacterial respiratory, throat, ear, or skin infections",
      "Specific bacterial infections confirmed by medical checkup",
    ],
    howItWorks:
      "It stops bacteria from making the proteins they need to grow and multiply.",
    precautions: [
      "Never self-medicate with Azithromycin for ordinary cold/cough — overuse causes antibiotic resistance across India.",
      "Tell your doctor if you have heart rhythm conditions (QT prolongation), low potassium/magnesium, or liver disease.",
      "Complete the course strictly as instructed by your doctor.",
    ],
    sideEffectsCommon: [
      "Mild stomach cramps, nausea, or loose stools",
    ],
    sideEffectsSerious: [
      "Irregular, fast, or fluttering heartbeat, fainting",
      "Severe skin rash or allergic swelling (call 108/112)",
      "Severe persistent diarrhea or yellow eyes/skin",
    ],
    interactionsSummary: [
      "Heart rhythm medicines (increased risk of irregular heartbeat)",
      "Statins like Atorvastatin (slightly higher chance of muscle aches — monitor)",
      "Blood thinners like Warfarin",
      "Aluminum/magnesium antacids (space out timing per pharmacist)",
    ],
    storageInstructions: "Store below 30°C away from moisture and sunlight.",
    expiryGuidance: "Check EXP month printed on the foil pack.",
    whenToSeeDoctor: [
      "Immediately for chest fluttering, fainting, or severe allergic reaction",
      "If yellow eyes, dark urine, or severe diarrhea develops",
    ],
    childWarning: "Children need doctor-prescribed weight-based doses only.",
    pregnancyWarning: "Use only if specifically prescribed by your doctor.",
    sourceName: "NLEM India 2022 / CDSCO / WHO AWaRe Book / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a697037.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "एज़िथ्रोमाइसिन (Azithromycin)",
        dosageForm: "गोली",
        drugClass: "एंटीबायोटिक (डॉक्टर की पर्ची ज़रूरी)",
        whatIsIt:
          "एज़िथ्रोमाइसिन एक एंटीबायोटिक है जो कुछ विशेष बैक्टीरियल संक्रमणों के लिए डॉक्टर द्वारा दी जाती है। यह सामान्य वायरल सर्दी-खांसी में असर नहीं करती।",
      },
    },
    searchKeywords:
      "azithromycin azithral azee azicip zady 500 antibiotic throat infection एज़िथ्रोमाइसिन",
  },
  {
    id: "med-losartan-50",
    slug: "losartan-50",
    genericName: "Losartan Potassium",
    brandNames: ["Losar 50", "Repace 50", "Losakind 50", "Tozaar 50"],
    strength: "50 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Unichem / Sun Pharma / Mankind / Torrent",
    drugClass: "Blood pressure & kidney protective medicine (ARB)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Losartan is a prescription medicine used to treat high blood pressure and help protect the kidneys in certain patients with Type 2 diabetes.",
    usedFor: [
      "Controlling high blood pressure",
      "Protecting kidneys in people with diabetes and high blood pressure (as prescribed)",
    ],
    howItWorks:
      "It relaxes blood vessels by blocking a natural tightening hormone (angiotensin II).",
    precautions: [
      "Do NOT use during pregnancy — it can cause serious harm to an unborn baby.",
      "Avoid potassium salt substitutes ('low-sodium salt' high in potassium) unless your doctor approves.",
      "Do not take NSAID painkillers like Ibuprofen regularly without checking with your doctor.",
    ],
    sideEffectsCommon: [
      "Mild dizziness when standing up quickly",
      "Mild tiredness",
    ],
    sideEffectsSerious: [
      "High blood potassium signs (muscle weakness, slow or irregular heartbeat)",
      "Sudden drop in urination or kidney test changes",
      "Swelling of face, lips, or throat (call 108/112)",
    ],
    interactionsSummary: [
      "Ibuprofen / NSAID painkillers (can lower BP benefit and strain kidneys)",
      "Potassium supplements or potassium-rich salt substitutes",
      "Aspirin in high doses",
    ],
    storageInstructions: "Keep sealed in original strip below 30°C.",
    expiryGuidance: "Check EXP month before taking each strip.",
    whenToSeeDoctor: [
      "Immediately if you become pregnant while taking Losartan",
      "If severe dizziness, fainting, or sudden swelling occurs",
    ],
    childWarning: "Use only under pediatric specialist care.",
    pregnancyWarning:
      "CONTRAINDICATED in pregnancy — contact your doctor immediately if pregnant or planning to become pregnant.",
    sourceName: "WHO Model List / NLEM India 2022 / CDSCO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a695008.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
    searchKeywords:
      "losartan losar repace losakind tozaar 50 bp blood pressure hypertension kidney लोसार्टन",
  },
  {
    id: "med-levothyroxine-50",
    slug: "levothyroxine-50",
    genericName: "Levothyroxine Sodium",
    brandNames: ["Thyronorm 50", "Eltroxin 50", "Thyrox 50"],
    strength: "50 mcg",
    dosageForm: "Tablet",
    manufacturerExample: "Abbott / GSK / Macleods / Jan Aushadhi",
    drugClass: "Thyroid hormone replacement",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "tablet",
    whatIsIt:
      "Levothyroxine replaces the natural thyroid hormone when the thyroid gland makes too little of it (hypothyroidism).",
    usedFor: [
      "Treating underactive thyroid (hypothyroidism) confirmed by blood tests",
    ],
    howItWorks:
      "It supplies the exact hormone your body needs for steady energy, warmth, heart rhythm, and metabolism.",
    precautions: [
      "Food, tea, coffee, milk, calcium, iron, and acidity tablets strongly affect absorption — follow your doctor/pharmacist's exact spacing instructions.",
      "Do NOT switch brands randomly without informing your doctor; check TSH blood tests periodically.",
      "Note strength is in MICROGRAMS (mcg), NOT milligrams — double check every bottle!",
    ],
    sideEffectsCommon: [
      "Usually well tolerated once the doctor balances the dose",
    ],
    sideEffectsSerious: [
      "Fast or pounding heartbeat, chest pain, trembling hands, excessive sweating, or unexplained weight loss (signs dose may need doctor adjustment)",
    ],
    interactionsSummary: [
      "Pantoprazole / Omeprazole (acidity medicines can lower absorption — separate carefully)",
      "Calcium, Iron supplements, and Antacids (keep several hours apart per pharmacist)",
      "Soy products and high-fiber supplements close to tablet time",
    ],
    storageInstructions:
      "Keep bottle cap tightly closed below 25°C, away from bathroom humidity and heat.",
    expiryGuidance:
      "Check EXP on the bottle. Keep moisture-absorbing silica packet inside bottle (do not eat it).",
    whenToSeeDoctor: [
      "For regular TSH blood tests",
      "If heartbeat races, hands shake, or chest pain occurs",
      "As soon as pregnancy is confirmed (dose often needs careful doctor review)",
    ],
    childWarning: "Pediatric thyroid care requires close specialist monitoring.",
    pregnancyWarning:
      "Important to keep thyroid levels balanced during pregnancy — see your doctor promptly if pregnant; do not stop without guidance.",
    sourceName: "NLEM India 2022 / CDSCO / WHO Essential Medicines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682461.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "लेवोथायरोक्सिन (Levothyroxine 50 mcg)",
        dosageForm: "गोली",
        drugClass: "थायरॉइड हार्मोन की दवा",
        whatIsIt:
          "लेवोथायरोक्सिन शरीर में कम बन रहे थायरॉइड हार्मोन (हाइपोथायरायडिज्म) की पूर्ति के लिए डॉक्टर द्वारा दी जाती है।",
      },
    },
    searchKeywords:
      "levothyroxine thyronorm eltroxin thyrox 50 mcg thyroid hypothyroidism थायरॉइड थायरोनॉर्म",
  },
  {
    id: "med-salbutamol-100",
    slug: "salbutamol-inhaler-100",
    genericName: "Salbutamol (Albuterol) Inhaler",
    brandNames: ["Asthalin Inhaler", "Ventorlin", "Aerocort (combination)"],
    strength: "100 mcg / puff",
    dosageForm: "Metered-Dose Inhaler (MDI)",
    manufacturerExample: "Cipla / GSK / Jan Aushadhi",
    drugClass: "Quick-relief airway opener (Bronchodilator)",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "inhaler",
    whatIsIt:
      "Salbutamol inhaler is a quick-relief ('reliever') puffer prescribed for asthma or breathing tightness to quickly relax narrowed airways.",
    usedFor: [
      "Relieving sudden wheezing, chest tightness, or asthma breathlessness (as prescribed)",
      "Helping manage COPD flare-ups per doctor action plan",
    ],
    howItWorks:
      "Breathing in the fine mist directly relaxes tight muscles around the lung air tubes within minutes.",
    precautions: [
      "Always ask your doctor or pharmacist to show proper inhaler/spacer technique.",
      "If you need your reliever inhaler more often than usual, your asthma may be worsening — visit a doctor promptly.",
      "If severe breathlessness does NOT improve after using your prescribed rescue plan, call 108/112 immediately.",
    ],
    sideEffectsCommon: [
      "Slight shaking of the hands (tremor)",
      "Briefly faster heartbeat or mild nervousness",
    ],
    sideEffectsSerious: [
      "Worsening breathing right after puffing (rare paradoxical spasm — seek urgent help)",
      "Chest pain or very rapid uneven heartbeat",
      "Severe drop in potassium with overuse",
    ],
    interactionsSummary: [
      "Certain beta-blocker heart/BP medicines (e.g., Propranolol can oppose airway opening)",
      "Water pills (diuretics — may lower potassium together)",
    ],
    storageInstructions:
      "Store below 30°C with mouthpiece cap on. Pressurized canister — never puncture, freeze, or expose to stove/fire heat.",
    expiryGuidance:
      "Check EXP on the metal canister. Track puff count so it is not unexpectedly empty during an emergency.",
    whenToSeeDoctor: [
      "Immediately (108/112) if lips turn bluish, speaking full sentences is hard, or breathing stays tight",
      "If needing rescue puffs more frequently each week",
    ],
    childWarning:
      "Children usually need a spacer/mask device prescribed and demonstrated by a pediatrician.",
    pregnancyWarning:
      "Keep asthma well controlled in pregnancy under your doctor's supervision.",
    sourceName: "NLEM India 2022 / WHO Model List / CDSCO / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682145.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
    searchKeywords:
      "salbutamol albuterol asthalin inhaler puffer asthma breathing wheezing copd अस्थमा इन्हेलर",
  },
  {
    id: "med-montelukast-levo",
    slug: "montelukast-levocetirizine",
    genericName: "Montelukast + Levocetirizine",
    brandNames: ["Montair LC", "Montek LC", "Telekast L", "L-Hist Mont"],
    strength: "10 mg + 5 mg",
    dosageForm: "Tablet",
    manufacturerExample: "Cipla / Sun Pharma / Lupin / Alkem",
    drugClass: "Combination allergy & nasal congestion medicine",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: false,
    iconType: "tablet",
    whatIsIt:
      "A two-in-one prescription allergy tablet combining Montelukast (calms airway allergy swelling) and Levocetirizine (relieves sneezing, runny nose, and itching).",
    usedFor: [
      "Ongoing allergic rhinitis (dust/pollen sneezing, blocked or runny nose) when prescribed",
      "Not a rescue medicine for sudden asthma attacks",
    ],
    howItWorks:
      "Blocks two different allergy messengers (histamine and leukotrienes) in the nose and airways.",
    precautions: [
      "Do NOT take together with plain Cetirizine — Levocetirizine is already the active form of Cetirizine (duplicate medicine!).",
      "Watch for rare mood or sleep changes (unusual sadness, agitation, vivid nightmares) and report them to your doctor right away.",
      "May cause mild drowsiness — be cautious while driving.",
    ],
    sideEffectsCommon: [
      "Mild drowsiness or dry mouth",
      "Mild tiredness or headache",
    ],
    sideEffectsSerious: [
      "Mood changes, vivid bad dreams, anxiety, agitation, or unusual behavior (inform doctor promptly)",
      "Severe allergic rash or swelling",
    ],
    interactionsSummary: [
      "Cetirizine (DUPLICATE antihistamine — increased drowsiness without added benefit)",
      "Alcohol or sedating medicines",
      "Certain seizure medicines (Phenobarbital, Phenytoin)",
    ],
    storageInstructions: "Keep in original strip below 30°C away from light and moisture.",
    expiryGuidance: "Check EXP month on the strip before use.",
    whenToSeeDoctor: [
      "If any unusual mood, sleep, or behavior changes occur",
      "If sudden asthma attack happens — do not rely on this tablet alone",
    ],
    childWarning:
      "Adult 10 mg + 5 mg strength is NOT for young children; pediatric syrups/kid tablets require doctor prescription.",
    pregnancyWarning: "Check with your doctor if pregnant or breastfeeding.",
    sourceName: "CDSCO Approved Label / MedlinePlus (Montelukast & Levocetirizine)",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a600014.html",
    lastVerifiedDate: "2025-02-15",
    translations: {},
    searchKeywords:
      "montelukast levocetirizine montair lc montek lc telekast allergy sneezing nose congestion मॉन्टेयर",
  },
  {
    id: "med-vitamin-d3-60k",
    slug: "cholecalciferol-60000",
    genericName: "Vitamin D3 (Cholecalciferol)",
    brandNames: ["Uprise-D3 60K", "Calcirol Sachet", "D-Rise 60K", "Arachitol Nano"],
    strength: "60,000 IU",
    dosageForm: "Softgel Capsule / Granules",
    manufacturerExample: "Alkem / Cadila / USV / Abbott",
    drugClass: "High-strength Vitamin D supplement",
    prescriptionStatus: "RX_SCHEDULE_H",
    janAushadhiAvailable: true,
    isEssentialMedicine: true,
    iconType: "capsule",
    whatIsIt:
      "A high-strength Vitamin D3 supplement prescribed when blood tests show Vitamin D deficiency, helping the body absorb calcium for healthy bones and muscles.",
    usedFor: [
      "Treating doctor-confirmed Vitamin D deficiency",
      "Supporting bone health when advised by a physician",
    ],
    howItWorks:
      "Helps your gut absorb calcium from food to keep bones, teeth, and muscles strong.",
    precautions: [
      "CRITICAL SAFETY NOTE: 60,000 IU is a HIGH-STRENGTH pack — it is typically NOT taken every day. Taking high-strength Vitamin D daily by mistake can cause dangerous calcium toxicity!",
      "Always double-check your doctor's exact schedule (often weekly or monthly) and never guess.",
      "People with kidney stones, high blood calcium, or kidney disease must consult a doctor first.",
    ],
    sideEffectsCommon: [
      "Usually none when taken on the doctor's prescribed interval",
    ],
    sideEffectsSerious: [
      "Signs of Vitamin D excess (from taking too often): constant thirst, frequent urination, nausea, vomiting, constipation, confusion, or kidney pain",
    ],
    interactionsSummary: [
      "Thiazide water pills (may raise blood calcium)",
      "Other multivitamins containing high Vitamin D",
      "Certain cholesterol binders (Orlistat/Cholestyramine reduce absorption)",
    ],
    storageInstructions:
      "Store capsules in a cool, dry place below 25°C away from heat and sunlight so softgels do not stick together.",
    expiryGuidance: "Check EXP printed on strip or sachet.",
    whenToSeeDoctor: [
      "If accidentally taken daily instead of the prescribed weekly/monthly schedule",
      "If severe nausea, extreme thirst, or confusion occurs",
    ],
    childWarning:
      "Keep strictly out of reach of children — 60,000 IU softgels look like shiny candy and can harm a child if swallowed accidentally.",
    pregnancyWarning: "Take only on your obstetrician's confirmed schedule.",
    sourceName: "NLEM India 2022 / CDSCO / ICMR Dietary Guidelines / MedlinePlus",
    sourceUrl: "https://medlineplus.gov/vitamind.html",
    lastVerifiedDate: "2025-02-15",
    translations: {
      hi: {
        genericName: "विटामिन D3 — 60,000 IU (Cholecalciferol)",
        dosageForm: "सॉफ्टजेल कैप्सूल / सैशे",
        drugClass: "उच्च शक्ति विटामिन D सप्लीमेंट",
        whatIsIt:
          "यह उच्च शक्ति का विटामिन D3 है जो हड्डियों और मांसपेशियों को मज़बूत रखने के लिए विटामिन D की कमी होने पर डॉक्टर द्वारा दिया जाता है।",
        precautions: [
          "बहुत ज़रूरी चेतावनी: 60,000 IU रोज़ खाने की गोली नहीं होती। गलती से रोज़ लेने पर शरीर में कैल्शियम बहुत बढ़ सकता है। अपने डॉक्टर का सटीक अंतराल (जैसे साप्ताहिक/मासिक) जांचें।",
        ],
      },
    },
    searchKeywords:
      "vitamin d3 cholecalciferol uprise d3 calcirol drise 60000 60k bone calcium विटामिन डी3",
  },
];
