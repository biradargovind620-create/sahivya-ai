import { INDIC_TRANSLATIONS } from "./translations-indic";

export type LanguageCode =
  | "hi"
  | "en"
  | "mr"
  | "kn"
  | "te"
  | "ta"
  | "ml"
  | "gu"
  | "bn"
  | "pa"
  | "or"
  | "as"
  | "ur"
  | "sa"
  | "ks"
  | "kok"
  | "ne"
  | "sd"
  | "doi"
  | "mai"
  | "sat"
  | "mni";

export interface LanguageMeta {
  code: LanguageCode;
  order: number;
  englishName: string;
  nativeName: string;
  script: string;
  dir: "ltr" | "rtl";
  speechLocale: string;
  fallbackSpeechLocales: string[];
  regionHint: string;
  sampleGreeting: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: "hi",
    order: 1,
    englishName: "Hindi",
    nativeName: "हिन्दी",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "hi-IN",
    fallbackSpeechLocales: ["hi-IN", "en-IN"],
    regionHint: "North & Central India",
    sampleGreeting: "नमस्ते",
  },
  {
    code: "en",
    order: 2,
    englishName: "English",
    nativeName: "English",
    script: "Latin",
    dir: "ltr",
    speechLocale: "en-IN",
    fallbackSpeechLocales: ["en-IN", "en-US", "en-GB"],
    regionHint: "Pan-India",
    sampleGreeting: "Namaste",
  },
  {
    code: "mr",
    order: 3,
    englishName: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "mr-IN",
    fallbackSpeechLocales: ["mr-IN", "hi-IN", "en-IN"],
    regionHint: "Maharashtra",
    sampleGreeting: "नमस्कार",
  },
  {
    code: "kn",
    order: 4,
    englishName: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    dir: "ltr",
    speechLocale: "kn-IN",
    fallbackSpeechLocales: ["kn-IN", "en-IN"],
    regionHint: "Karnataka",
    sampleGreeting: "ನಮಸ್ಕಾರ",
  },
  {
    code: "te",
    order: 5,
    englishName: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    dir: "ltr",
    speechLocale: "te-IN",
    fallbackSpeechLocales: ["te-IN", "en-IN"],
    regionHint: "Andhra Pradesh & Telangana",
    sampleGreeting: "నమస్కారం",
  },
  {
    code: "ta",
    order: 6,
    englishName: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    dir: "ltr",
    speechLocale: "ta-IN",
    fallbackSpeechLocales: ["ta-IN", "en-IN"],
    regionHint: "Tamil Nadu & Puducherry",
    sampleGreeting: "வணக்கம்",
  },
  {
    code: "ml",
    order: 7,
    englishName: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    dir: "ltr",
    speechLocale: "ml-IN",
    fallbackSpeechLocales: ["ml-IN", "en-IN"],
    regionHint: "Kerala",
    sampleGreeting: "നമസ്കാരം",
  },
  {
    code: "gu",
    order: 8,
    englishName: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    dir: "ltr",
    speechLocale: "gu-IN",
    fallbackSpeechLocales: ["gu-IN", "hi-IN", "en-IN"],
    regionHint: "Gujarat",
    sampleGreeting: "નમસ્તે",
  },
  {
    code: "bn",
    order: 9,
    englishName: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali",
    dir: "ltr",
    speechLocale: "bn-IN",
    fallbackSpeechLocales: ["bn-IN", "bn-BD", "en-IN"],
    regionHint: "West Bengal & Tripura",
    sampleGreeting: "নমস্কার",
  },
  {
    code: "pa",
    order: 10,
    englishName: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    dir: "ltr",
    speechLocale: "pa-IN",
    fallbackSpeechLocales: ["pa-IN", "hi-IN", "en-IN"],
    regionHint: "Punjab",
    sampleGreeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ",
  },
  {
    code: "or",
    order: 11,
    englishName: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    script: "Oriya",
    dir: "ltr",
    speechLocale: "or-IN",
    fallbackSpeechLocales: ["or-IN", "hi-IN", "en-IN"],
    regionHint: "Odisha",
    sampleGreeting: "ନମସ୍କାର",
  },
  {
    code: "as",
    order: 12,
    englishName: "Assamese",
    nativeName: "অসমীয়া",
    script: "Bengali-Assamese",
    dir: "ltr",
    speechLocale: "as-IN",
    fallbackSpeechLocales: ["as-IN", "bn-IN", "en-IN"],
    regionHint: "Assam",
    sampleGreeting: "নমস্কাৰ",
  },
  {
    code: "ur",
    order: 13,
    englishName: "Urdu",
    nativeName: "اردو",
    script: "Nastaliq / Perso-Arabic",
    dir: "rtl",
    speechLocale: "ur-IN",
    fallbackSpeechLocales: ["ur-IN", "ur-PK", "hi-IN", "en-IN"],
    regionHint: "Pan-India",
    sampleGreeting: "آداب",
  },
  {
    code: "sa",
    order: 14,
    englishName: "Sanskrit",
    nativeName: "संस्कृतम्",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "sa-IN",
    fallbackSpeechLocales: ["hi-IN", "en-IN"],
    regionHint: "Classical India",
    sampleGreeting: "नमस्कारः",
  },
  {
    code: "ks",
    order: 15,
    englishName: "Kashmiri",
    nativeName: "کٲشُر",
    script: "Perso-Arabic",
    dir: "rtl",
    speechLocale: "ks-IN",
    fallbackSpeechLocales: ["ur-IN", "hi-IN", "en-IN"],
    regionHint: "Jammu & Kashmir",
    sampleGreeting: "آداب / नमस्कार",
  },
  {
    code: "kok",
    order: 16,
    englishName: "Konkani",
    nativeName: "कोंकणी",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "kok-IN",
    fallbackSpeechLocales: ["mr-IN", "hi-IN", "en-IN"],
    regionHint: "Goa & Coastal Konkan",
    sampleGreeting: "नमस्कार",
  },
  {
    code: "ne",
    order: 17,
    englishName: "Nepali",
    nativeName: "नेपाली",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "ne-IN",
    fallbackSpeechLocales: ["ne-NP", "hi-IN", "en-IN"],
    regionHint: "Sikkim & Darjeeling",
    sampleGreeting: "नमस्ते",
  },
  {
    code: "sd",
    order: 18,
    englishName: "Sindhi",
    nativeName: "سنڌي",
    script: "Perso-Arabic",
    dir: "rtl",
    speechLocale: "sd-IN",
    fallbackSpeechLocales: ["ur-IN", "hi-IN", "en-IN"],
    regionHint: "Gujarat, Maharashtra & Pan-India",
    sampleGreeting: "جھولي لعل / سلام",
  },
  {
    code: "doi",
    order: 19,
    englishName: "Dogri",
    nativeName: "डोगरी",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "doi-IN",
    fallbackSpeechLocales: ["hi-IN", "pa-IN", "en-IN"],
    regionHint: "Jammu & Himachal",
    sampleGreeting: "जय देवा / नमस्ते",
  },
  {
    code: "mai",
    order: 20,
    englishName: "Maithili",
    nativeName: "मैथिली",
    script: "Devanagari",
    dir: "ltr",
    speechLocale: "mai-IN",
    fallbackSpeechLocales: ["hi-IN", "en-IN"],
    regionHint: "Bihar & Jharkhand",
    sampleGreeting: "प्रणाम",
  },
  {
    code: "sat",
    order: 21,
    englishName: "Santali",
    nativeName: "ᱥᱟᱱᱛᱟᱲᱤ",
    script: "Ol Chiki",
    dir: "ltr",
    speechLocale: "sat-IN",
    fallbackSpeechLocales: ["hi-IN", "bn-IN", "en-IN"],
    regionHint: "Jharkhand, Odisha & WB",
    sampleGreeting: "ᱡᱚᱦᱟᱨ",
  },
  {
    code: "mni",
    order: 22,
    englishName: "Manipuri (Meitei)",
    nativeName: "ꯃꯩꯇꯩꯂꯣꯟ",
    script: "Meetei Mayek",
    dir: "ltr",
    speechLocale: "mni-IN",
    fallbackSpeechLocales: ["bn-IN", "en-IN"],
    regionHint: "Manipur",
    sampleGreeting: "ꯈꯨꯔꯨꯝꯖꯔꯤ",
  },
];

export const EN_UI = {
  appName: "MedCheck AI",
  tagline: "Understand your medicines in your own language",
  chooseLanguage: "Choose Your Language",
  chooseLanguageSub: "Select any of the 22 Indian scheduled languages. You can change this anytime in Settings.",
  continueBtn: "Continue",
  changeLanguage: "Language",
  back: "Back",
  home: "Home",
  scanMedicine: "Scan Medicine",
  scanMedicineSub: "Point camera at strip, bottle or box",
  searchMedicine: "Search Medicine",
  searchMedicineSub: "Find by generic or brand name",
  askAi: "Ask AI",
  askAiSub: "Speak or type in your language",
  medicineReminder: "Medicine Reminder",
  medicineReminderSub: "Daily schedule & taken tracker",
  interactionChecker: "Interaction Checker",
  interactionCheckerSub: "Check 2 or more medicines",
  expiryChecker: "Expiry Checker",
  expiryCheckerSub: "Track expiry & safe disposal",
  familyProfiles: "Family Profiles",
  familyProfilesSub: "Separate care for loved ones",
  settings: "Settings",
  safetySources: "Medical Safety",
  emergencyCall: "Emergency? Call 108 / 112",
  emergencyUrgent: "Medical Emergency? Call 108 (Ambulance) or 112 immediately. Do not wait to chat with AI.",
  safetyNoticeShort: "Education only — NOT a doctor. Never change medicine without asking a qualified doctor.",
  listenAloud: "Listen",
  stopAudio: "Stop Audio",
  speakNow: "Speak",
  listening: "Listening...",
  voiceUnavailableNote: "Voice is not fully available for this language on your browser. Clear simple text is always shown below.",
  signIn: "Sign In",
  signOut: "Sign Out",
  createAccount: "Create Account",
  tryDemo: "Try Demo Family",
  verifiedInfoBadge: "Verified Reference Information",
  aiExplanationBadge: "AI-Assisted Simple Explanation",
  sourceLabel: "Source",
  lastVerifiedLabel: "Last verified",
  rxOnly: "Prescription Required (Rx)",
  rxH1: "Strict Prescription (Schedule H1)",
  otcBadge: "Over-the-Counter (OTC)",
  janAushadhi: "Jan Aushadhi Generic Available",
  // 10 Medicine Detail Sections
  sec1WhatIsIt: "1. What is this medicine?",
  sec2UsedFor: "2. What is it generally used for?",
  sec3HowItWorks: "3. How does it work?",
  sec4Precautions: "4. Important precautions",
  sec5SideEffects: "5. Common & serious side effects",
  sec6Interactions: "6. Known interactions & warnings",
  sec7Storage: "7. Storage instructions",
  sec8Expiry: "8. Expiry date information",
  sec9Prescription: "9. Prescription status",
  sec10SeeDoctor: "10. When to contact a doctor",
  commonSideEffects: "Common side effects",
  seriousSideEffects: "Serious side effects — seek medical help right away",
  childPregnancyTitle: "Children, Pregnancy & Allergies",
  // Scanner
  scannerTitle: "Medicine Scanner",
  scannerHint: "Place the medicine strip or box in bright light. Keep text clear and straight.",
  openCamera: "Open Camera",
  uploadPhoto: "Upload Photo",
  capturePhoto: "Take Photo",
  retakePhoto: "Take Clearer Photo",
  trySamplePack: "Test with Sample Medicine Box",
  confidenceLabel: "Identification Confidence",
  confirmMedicinePrompt: "Please check your real pack carefully. Is this your medicine?",
  confirmYes: "Yes, this matches my pack",
  confirmNo: "No, search manually or retake",
  unclearPhotoTitle: "Photo is unclear — please retake",
  unclearPhotoSub: "MedCheck AI never guesses a medicine name. Move to brighter light and hold steady.",
  // Search
  searchPlaceholder: "Search e.g. Paracetamol, Dolo 650, Pan 40, ORS...",
  noResultsTitle: "No verified medicine found",
  noResultsSub: "Check spelling, try the generic ingredient printed on the strip, or ask your pharmacist.",
  allFilter: "All",
  otcFilter: "OTC",
  rxFilter: "Prescription (Rx)",
  essentialFilter: "Essential (NLEM)",
  // Reminders
  addReminder: "Add Reminder",
  taken: "Taken",
  missed: "Missed",
  pending: "Pending",
  reminderDisclaimer: "Enter schedules strictly from your doctor's prescription or pharmacist's instructions. MedCheck AI never prescribes doses.",
  beforeFood: "Before food",
  afterFood: "After food",
  withFood: "With food",
  anytime: "Anytime",
  // Interactions
  checkInteractionsBtn: "Check Interactions",
  interactionIncompleteBanner: "Important: No interaction listed here does NOT guarantee a combination is safe. Always verify with your doctor or pharmacist.",
  majorSeverity: "Major Warning",
  moderateSeverity: "Moderate Caution",
  minorSeverity: "Minor Note",
  // Expiry
  expiredBadge: "EXPIRED — Do Not Use",
  expiringSoonBadge: "Expiring Soon",
  safeExpiryBadge: "Within Expiry Date",
  safeDisposalTitle: "How to dispose of expired medicines safely",
  addCabinetItem: "Add Medicine to Cabinet",
  markDisposed: "Mark Safely Disposed",
  // Family
  addFamilyMember: "Add Family Member",
  encryptedNote: "Sensitive health details (allergies & conditions) are encrypted with AES-256-GCM.",
  // Settings
  appearanceTitle: "Display & Accessibility",
  lightMode: "Light",
  darkMode: "Dark",
  highContrast: "High Contrast Mode (Seniors)",
  textSize: "Text Size",
  normalSize: "Normal",
  largeSize: "Large",
  xlargeSize: "Extra Large",
  saveChanges: "Save",
  savedMsg: "Saved",
  moreTools: "More Care Tools",
  coreTools: "Main Menu",
  welcomeHome: "What would you like to do?",
  edit: "Edit",
  delete: "Delete",
  cancel: "Cancel",
  loading: "Loading...",
  clearChat: "Clear Chat",
  askPlaceholder: "Ask about a medicine, label word, or generic name...",
  send: "Send",
  offlineNotice: "Low-data ready. Local reference catalog is periodically verified and may not include every newly updated label.",
  saveToFamily: "Save to Family Cabinet",
  setReminderForMed: "Set Reminder",
} as const;

export type UiTranslationKey = keyof typeof EN_UI;
export type UiDictionary = Record<UiTranslationKey, string>;

export function getLanguageMeta(code: string | null | undefined): LanguageMeta {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  return found ?? SUPPORTED_LANGUAGES[1]; // default English
}

export function isValidLanguageCode(code: string): code is LanguageCode {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}

export function getUiText(
  langCode: string | null | undefined,
  key: UiTranslationKey
): string {
  const code = (langCode || "en") as LanguageCode;
  if (code === "en") return EN_UI[key];
  const pack = INDIC_TRANSLATIONS[code];
  if (pack && pack[key]) {
    return pack[key] as string;
  }
  return EN_UI[key];
}

export function getUiDictionary(langCode: string | null | undefined): UiDictionary {
  const code = (langCode || "en") as LanguageCode;
  if (code === "en") return { ...EN_UI };
  const pack = INDIC_TRANSLATIONS[code] ?? {};
  return { ...EN_UI, ...pack };
}
