import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  avatar: text("avatar"),
  phone: varchar("phone", { length: 20 }),
  poste: varchar("poste", { length: 128 }),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── SMTP Config ────────────────────────────────────────────────────────────

export const smtpConfig = mysqlTable("smtp_config", {
  id: int("id").autoincrement().primaryKey(),
  host: varchar("host", { length: 255 }),
  port: int("port").default(587),
  secure: boolean("secure").default(false),
  user: varchar("user", { length: 255 }),
  pass: varchar("pass", { length: 512 }),
  fromEmail: varchar("fromEmail", { length: 320 }),
  fromName: varchar("fromName", { length: 128 }),
  actif: boolean("actif").default(false),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type SmtpConfig = typeof smtpConfig.$inferSelect;
export type InsertSmtpConfig = typeof smtpConfig.$inferInsert;

// ─── SMS Config ─────────────────────────────────────────────────────────────

export const smsConfig = mysqlTable("sms_config", {
  id: int("id").autoincrement().primaryKey(),
  provider: mysqlEnum("provider", ["twilio", "vonage", "ovh", "free_mobile", "autre"]).default("twilio"),
  apiKey: varchar("apiKey", { length: 512 }),
  apiSecret: varchar("apiSecret", { length: 512 }),
  senderNumber: varchar("senderNumber", { length: 20 }),
  actif: boolean("actif").default(false),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type SmsConfig = typeof smsConfig.$inferSelect;
export type InsertSmsConfig = typeof smsConfig.$inferInsert;

// ─── Préférences Utilisateur ───────────────────────────────────────────────

export const preferencesUtilisateur = mysqlTable("preferences_utilisateur", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  police: varchar("police", { length: 64 }).default("Inter"),
  theme: varchar("theme", { length: 64 }).default("navy"),
  glassEffect: boolean("glassEffect").default(false),
  darkMode: boolean("darkMode").default(false),
  kpiStyle: varchar("kpiStyle", { length: 32 }).default("arrondi"),
  kpiColor1: varchar("kpiColor1", { length: 64 }).default("oklch(0.40 0.15 240)"),
  kpiColor2: varchar("kpiColor2", { length: 64 }).default("oklch(0.40 0.15 145)"),
  kpiColor3: varchar("kpiColor3", { length: 64 }).default("oklch(0.50 0.17 70)"),
  kpiColor4: varchar("kpiColor4", { length: 64 }).default("oklch(0.40 0.12 270)"),
  notifRelanceActif: boolean("notifRelanceActif").default(true),
  notifRdvActif: boolean("notifRdvActif").default(true),
  delaiRelanceJours: int("delaiRelanceJours").default(3),
  rappelRdvMinutes: int("rappelRdvMinutes").default(60),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export type PreferencesUtilisateur = typeof preferencesUtilisateur.$inferSelect;
export type InsertPreferencesUtilisateur = typeof preferencesUtilisateur.$inferInsert;

// ─── Prospects ───────────────────────────────────────────────────────────────

export const prospects = mysqlTable("prospects", {
  id: int("id").autoincrement().primaryKey(),
  // Identité
  nom: varchar("nom", { length: 128 }).notNull(),
  prenom: varchar("prenom", { length: 128 }),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  ville: varchar("ville", { length: 128 }),
  // Qualification
  source: varchar("source", { length: 64 }).notNull(),
  commercial: varchar("commercial", { length: 128 }),
  formation: varchar("formation", { length: 128 }),
  statut: varchar("statut", { length: 64 }).default("Nouveau").notNull(),
  priorite: mysqlEnum("priorite", ["haute", "moyenne", "basse"]).default("moyenne").notNull(),
  relance: varchar("relance", { length: 32 }).default("J+1"),
  nbRelances: int("nbRelances").default(0).notNull(),
  nbRepositionnements: int("nbRepositionnements").default(0).notNull(),
  notes: text("notes"),
  // Champs personnalisés (stockés en JSON)
  customFields: json("customFields").$type<{ key: string; label: string; value: string }[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prospect = typeof prospects.$inferSelect;
export type InsertProspect = typeof prospects.$inferInsert;

// ─── Stagiaires ──────────────────────────────────────────────────────────────

export const stagiaires = mysqlTable("stagiaires", {
  id: int("id").autoincrement().primaryKey(),
  // Identité
  nom: varchar("nom", { length: 128 }).notNull(),
  prenom: varchar("prenom", { length: 128 }),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  ville: varchar("ville", { length: 128 }),
  // Formation & financement
  formation: varchar("formation", { length: 128 }),
  financement: varchar("financement", { length: 64 }).default("—").notNull(),
  montantTotal: decimal("montantTotal", { precision: 10, scale: 2 }).default("0"),
  // CMA
  statutCMA: varchar("statutCMA", { length: 64 }).default("Non initié").notNull(),
  numeroCMA: varchar("numeroCMA", { length: 64 }),
  datePaiementCMA: varchar("datePaiementCMA", { length: 32 }),
  dateEnvoiCMA: varchar("dateEnvoiCMA", { length: 32 }),
  dateValidationCMA: varchar("dateValidationCMA", { length: 32 }),
  // Divers
  notes: text("notes"),
  customFields: json("customFields").$type<{ key: string; label: string; value: string }[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Stagiaire = typeof stagiaires.$inferSelect;
export type InsertStagiaire = typeof stagiaires.$inferInsert;

// ─── Paiements Stagiaires ─────────────────────────────────────────────────────

export const paiementsStagiaires = mysqlTable("paiements_stagiaires", {
  id: int("id").autoincrement().primaryKey(),
  stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
  date: varchar("date", { length: 32 }).notNull(),
  montant: decimal("montant", { precision: 10, scale: 2 }).notNull(),
  mode: varchar("mode", { length: 64 }).notNull(),
  ref: varchar("ref", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PaiementStagiaire = typeof paiementsStagiaires.$inferSelect;
export type InsertPaiementStagiaire = typeof paiementsStagiaires.$inferInsert;

// ─── Sessions de formation ────────────────────────────────────────────────────────

export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  // Identification
  titre: varchar("titre", { length: 256 }).notNull(),
  typeFormation: varchar("typeFormation", { length: 128 }).notNull(), // "Initiale Taxi", "Initiale VTC", "FCO Taxi"...
  // Dates
  dateDebut: varchar("dateDebut", { length: 32 }).notNull(),
  dateFin: varchar("dateFin", { length: 32 }).notNull(),
  heureDebut: varchar("heureDebut", { length: 8 }).default("08:00"),
  heureFin: varchar("heureFin", { length: 8 }).default("17:00"),
  // Logistique
  lieu: varchar("lieu", { length: 256 }),
  formateur: varchar("formateur", { length: 128 }),
  capaciteMax: int("capaciteMax").default(12).notNull(),
  // Statut
  statut: varchar("statut", { length: 64 }).default("Planifiée").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

// ─── Inscriptions Sessions ──────────────────────────────────────────────────────

export const inscriptionsSessions = mysqlTable("inscriptions_sessions", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
  // Présence
  present: boolean("present").default(false).notNull(),
  statutPresence: varchar("statutPresence", { length: 64 }).default("Inscrit").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InscriptionSession = typeof inscriptionsSessions.$inferSelect;
export type InsertInscriptionSession = typeof inscriptionsSessions.$inferInsert;

// ─── Factures ──────────────────────────────────────────────────────────────────────────────

export const factures = mysqlTable("factures", {
  id: int("id").autoincrement().primaryKey(),
  numero: varchar("numero", { length: 32 }).notNull().unique(), // ex: FAC-2026-001
  type: mysqlEnum("type", ["devis", "facture"]).default("facture").notNull(),
  statut: varchar("statut", { length: 32 }).default("Brouillon").notNull(), // Brouillon, Envoyé, Payé, Annulé
  // Destinataire
  stagiaireId: int("stagiaireId").references(() => stagiaires.id, { onDelete: "set null" }),
  nomClient: varchar("nomClient", { length: 256 }).notNull(),
  emailClient: varchar("emailClient", { length: 320 }),
  adresseClient: text("adresseClient"),
  // Contenu
  lignes: json("lignes").$type<{ description: string; quantite: number; prixUnitaire: number; tva: number }[]>().notNull(),
  remise: decimal("remise", { precision: 5, scale: 2 }).default("0"),
  // Totaux (calculés et stockés)
  totalHT: decimal("totalHT", { precision: 10, scale: 2 }).notNull(),
  totalTVA: decimal("totalTVA", { precision: 10, scale: 2 }).notNull(),
  totalTTC: decimal("totalTTC", { precision: 10, scale: 2 }).notNull(),
  // Méta
  dateEmission: varchar("dateEmission", { length: 32 }).notNull(),
  dateEcheance: varchar("dateEcheance", { length: 32 }),
  notes: text("notes"),
  pdfUrl: text("pdfUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Facture = typeof factures.$inferSelect;
export type InsertFacture = typeof factures.$inferInsert;
