import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export interface MedicineTranslation {
  genericName: string;
  dosageForm: string;
  drugClass: string;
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
}

export interface InteractionTranslation {
  title: string;
  plainSummary: string;
  recommendedAction: string;
}

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  preferredLang: text("preferred_lang").notNull().default("en"),
  languageConfirmed: boolean("language_confirmed").notNull().default(false),
  textScale: text("text_scale").notNull().default("large"), // normal | large | xlarge
  theme: text("theme").notNull().default("light"), // light | dark
  highContrast: boolean("high_contrast").notNull().default(false),
  voiceAutoRead: boolean("voice_auto_read").notNull().default(false),
  consentAccepted: boolean("consent_accepted").notNull().default(false),
  consentAcceptedAt: timestamp("consent_accepted_at"),
  role: text("role").notNull().default("USER"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(), // SHA-256 hash of opaque session token
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)]
);

export const familyProfiles = pgTable(
  "family_profiles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    relationship: text("relationship").notNull().default("Self"),
    age: integer("age"),
    ageGroup: text("age_group").notNull().default("adult"), // child | adult | senior
    isPregnantOrNursing: boolean("is_pregnant_or_nursing").notNull().default(false),
    avatarColor: text("avatar_color").notNull().default("#0D6E6E"),
    bloodGroup: text("blood_group"),
    allergiesEncrypted: text("allergies_encrypted"),
    conditionsEncrypted: text("conditions_encrypted"),
    notesEncrypted: text("notes_encrypted"),
    caregiverConsent: boolean("caregiver_consent").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("family_profiles_user_idx").on(table.userId)]
);

export const medicines = pgTable(
  "medicines",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    genericName: text("generic_name").notNull(),
    brandNames: jsonb("brand_names").$type<string[]>().notNull(),
    strength: text("strength").notNull(),
    dosageForm: text("dosage_form").notNull(),
    manufacturerExample: text("manufacturer_example").notNull(),
    drugClass: text("drug_class").notNull(),
    prescriptionStatus: text("prescription_status").notNull(), // OTC | RX_SCHEDULE_H | RX_SCHEDULE_H1
    janAushadhiAvailable: boolean("jan_aushadhi_available").notNull().default(true),
    isEssentialMedicine: boolean("is_essential_medicine").notNull().default(true),
    iconType: text("icon_type").notNull().default("tablet"),
    whatIsIt: text("what_is_it").notNull(),
    usedFor: jsonb("used_for").$type<string[]>().notNull(),
    howItWorks: text("how_it_works").notNull(),
    precautions: jsonb("precautions").$type<string[]>().notNull(),
    sideEffectsCommon: jsonb("side_effects_common").$type<string[]>().notNull(),
    sideEffectsSerious: jsonb("side_effects_serious").$type<string[]>().notNull(),
    interactionsSummary: jsonb("interactions_summary").$type<string[]>().notNull(),
    storageInstructions: text("storage_instructions").notNull(),
    expiryGuidance: text("expiry_guidance").notNull(),
    whenToSeeDoctor: jsonb("when_to_see_doctor").$type<string[]>().notNull(),
    childWarning: text("child_warning").notNull(),
    pregnancyWarning: text("pregnancy_warning").notNull(),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    lastVerifiedDate: text("last_verified_date").notNull(),
    translations: jsonb("translations")
      .$type<Record<string, Partial<MedicineTranslation>>>()
      .notNull()
      .default({}),
    searchKeywords: text("search_keywords").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("medicines_generic_idx").on(table.genericName)]
);

export const drugInteractions = pgTable(
  "drug_interactions",
  {
    id: text("id").primaryKey(),
    drugA: text("drug_a").notNull(), // normalized lowercase generic
    drugB: text("drug_b").notNull(), // normalized lowercase generic
    severity: text("severity").notNull(), // MAJOR | MODERATE | MINOR
    title: text("title").notNull(),
    plainSummary: text("plain_summary").notNull(),
    mechanism: text("mechanism").notNull(),
    recommendedAction: text("recommended_action").notNull(),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    lastVerifiedDate: text("last_verified_date").notNull(),
    translations: jsonb("translations")
      .$type<Record<string, InteractionTranslation>>()
      .notNull()
      .default({}),
  },
  (table) => [
    uniqueIndex("drug_interactions_pair_idx").on(table.drugA, table.drugB),
  ]
);

export const savedMedicines = pgTable(
  "saved_medicines",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    profileId: text("profile_id")
      .notNull()
      .references(() => familyProfiles.id, { onDelete: "cascade" }),
    medicineId: text("medicine_id").references(() => medicines.id, {
      onDelete: "set null",
    }),
    customName: text("custom_name").notNull(),
    brandName: text("brand_name"),
    strength: text("strength"),
    expiryDate: text("expiry_date"), // YYYY-MM-DD
    expiryMonthLabel: text("expiry_month_label"), // MM/YYYY
    batchNumber: text("batch_number"),
    scannedSource: boolean("scanned_source").notNull().default(false),
    scanConfidence: integer("scan_confidence"),
    notes: text("notes"),
    disposed: boolean("disposed").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("saved_medicines_user_idx").on(table.userId),
    index("saved_medicines_profile_idx").on(table.profileId),
  ]
);

export const reminders = pgTable(
  "reminders",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    profileId: text("profile_id")
      .notNull()
      .references(() => familyProfiles.id, { onDelete: "cascade" }),
    medicineId: text("medicine_id").references(() => medicines.id, {
      onDelete: "set null",
    }),
    medicineName: text("medicine_name").notNull(),
    userEnteredInstruction: text("user_entered_instruction").notNull(),
    scheduleTimes: jsonb("schedule_times").$type<string[]>().notNull(),
    mealTiming: text("meal_timing").notNull().default("after_food"), // before_food | after_food | with_food | anytime
    daysOfWeek: jsonb("days_of_week").$type<string[]>().notNull(),
    startDate: text("start_date").notNull(),
    endDate: text("end_date"),
    doctorName: text("doctor_name"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("reminders_user_idx").on(table.userId),
    index("reminders_profile_idx").on(table.profileId),
  ]
);

export const reminderLogs = pgTable(
  "reminder_logs",
  {
    id: text("id").primaryKey(),
    reminderId: text("reminder_id")
      .notNull()
      .references(() => reminders.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    profileId: text("profile_id")
      .notNull()
      .references(() => familyProfiles.id, { onDelete: "cascade" }),
    scheduledDate: text("scheduled_date").notNull(), // YYYY-MM-DD
    scheduledTime: text("scheduled_time").notNull(), // HH:MM
    status: text("status").notNull(), // TAKEN | MISSED | SKIPPED
    loggedAt: timestamp("logged_at").notNull().defaultNow(),
    note: text("note"),
  },
  (table) => [
    index("reminder_logs_user_date_idx").on(table.userId, table.scheduledDate),
    uniqueIndex("reminder_logs_unique_slot_idx").on(
      table.reminderId,
      table.scheduledDate,
      table.scheduledTime
    ),
  ]
);

export const scanHistory = pgTable(
  "scan_history",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    extractedText: text("extracted_text").notNull(),
    detectedName: text("detected_name"),
    detectedStrength: text("detected_strength"),
    detectedBrand: text("detected_brand"),
    detectedManufacturer: text("detected_manufacturer"),
    detectedExpiry: text("detected_expiry"),
    confidence: integer("confidence").notNull().default(0),
    matchedMedicineId: text("matched_medicine_id").references(
      () => medicines.id,
      { onDelete: "set null" }
    ),
    userConfirmed: boolean("user_confirmed").notNull().default(false),
    status: text("status").notNull().default("PENDING_CONFIRMATION"), // PENDING_CONFIRMATION | CONFIRMED | UNCLEAR_RETAKE | UNVERIFIED
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("scan_history_user_idx").on(table.userId)]
);

export const aiConversations = pgTable(
  "ai_conversations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    languageCode: text("language_code").notNull().default("en"),
    role: text("role").notNull(), // user | assistant
    content: text("content").notNull(),
    isEmergency: boolean("is_emergency").notNull().default(false),
    isAiGenerated: boolean("is_ai_generated").notNull().default(true),
    referencedMedicineSlug: text("referenced_medicine_slug"),
    verifiedSourceLabel: text("verified_source_label"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("ai_conversations_user_idx").on(table.userId)]
);
