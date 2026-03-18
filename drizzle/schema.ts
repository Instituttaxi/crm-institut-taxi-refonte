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
  phone: varchar("phone", { length: 32 }),
  poste: varchar("poste", { length: 128 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;;

// ─── Prospects ───────────────────────────────────────────────────────────────

export const prospects = mysqlTable("prospects", {
  id: int("id").autoincrement().primaryKey(),
  // Identité
  nom: varchar("nom", { length: 128 }).notNull(),
  prenom: varchar("prenom", { length: 128 }),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  adresse: text("adresse"),
  codePostal: varchar("codePostal", { length: 10 }),
  ville: varchar("ville", { length: 128 }),
  // Qualification
  source: varchar("source", { length: 64 }).notNull(),
  commercial: varchar("commercial", { length: 128 }),
  formation: varchar("formation", { length: 128 }),
  zone: varchar("zone", { length: 8 }), // département souhaité (taxi uniquement)
  statut: varchar("statut", { length: 64 }).default("Nouveau").notNull(),
  priorite: mysqlEnum("priorite", ["haute", "moyenne", "basse"]).default("moyenne").notNull(),
  relance: varchar("relance", { length: 32 }).default("J+1"),
  nbRelances: int("nbRelances").default(0).notNull(),
  nbRepositionnements: int("nbRepositionnements").default(0).notNull(),
  notes: text("notes"),
  // Champs personnalisés (stockés en JSON)
  customFields: json("customFields").$type<{ key: string; label: string; value: string }[]>(),
  archivedAt: timestamp("archivedAt"),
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
  adresse: text("adresse"),
  codePostal: varchar("codePostal", { length: 10 }),
  ville: varchar("ville", { length: 128 }),
  // Formation
  formation: varchar("formation", { length: 128 }),
  departement: varchar("departement", { length: 10 }), // "75" ou "93" pour les formations Taxi
  montantTotal: decimal("montantTotal", { precision: 10, scale: 2 }).default("0"),
  // CMA
  statutCMA: varchar("statutCMA", { length: 64 }).default("Non initié").notNull(),
  numeroCMA: varchar("numeroCMA", { length: 64 }),
  datePaiementCMA: varchar("datePaiementCMA", { length: 32 }),
  dateEnvoiCMA: varchar("dateEnvoiCMA", { length: 32 }),
  dateValidationCMA: varchar("dateValidationCMA", { length: 32 }),
  // Examen théorique
  statutExamenTheorique: mysqlEnum("statutExamenTheorique", ["en_attente", "reussi", "echoue"]).default("en_attente").notNull(),
  // Formule et durée personnalisée
  formule: varchar("formule", { length: 64 }),
  dureePersonnalisee: int("dureePersonnalisee"),
  // Divers
  statutReglementInterieur: mysqlEnum("statutReglementInterieur", ["Non remis", "Remis", "Signé"]).default("Non remis").notNull(),
  livretAccueilSigne: boolean("livretAccueilSigne").default(false).notNull(),
  notes: text("notes"),
  customFields: json("customFields").$type<{ key: string; label: string; value: string }[]>(),
  documentsDossier: json("documentsDossier").$type<Record<string, boolean>>(),
  // Identité complémentaire
  genre: mysqlEnum("genre", ["M", "F"]),
  situationPro: varchar("situationPro", { length: 128 }), // ex: "Salarié", "Demandeur d'emploi"
  // FCO / Mobilité
  dateNaissance: varchar("dateNaissance", { length: 32 }),
  lieuNaissance: varchar("lieuNaissance", { length: 128 }),
  numCarteProf: varchar("numCarteProf", { length: 64 }),
  prefectureDelivrance: varchar("prefectureDelivrance", { length: 128 }),
  dateFinValiditeCarte: varchar("dateFinValiditeCarte", { length: 32 }), // date fin validité carte professionnelle
  typeFormationFCO: varchar("typeFormationFCO", { length: 64 }), // "FCO Taxi", "FCO VTC", "Mobilité Taxi"
  dateAttestationFCO: varchar("dateAttestationFCO", { length: 32 }), // date de délivrance attestation FCO
  // Traçabilité prospect d'origine
  prospectId: int("prospectId").references(() => prospects.id, { onDelete: "set null" }),
  archivedAt: timestamp("archivedAt"),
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
  typeFormation: varchar("typeFormation", { length: 512 }).notNull(), // Comma-separated: "Initiale Taxi, Initiale VTC, FCO Taxi"...
  typeSession: mysqlEnum("typeSession", ["preparation", "fco", "mobilite"]).default("preparation"),
  // Dates
  dateDebut: varchar("dateDebut", { length: 32 }).notNull(),
  dateFin: varchar("dateFin", { length: 32 }).notNull(),
  heureDebut: varchar("heureDebut", { length: 8 }).default("08:00"),
  heureFin: varchar("heureFin", { length: 8 }).default("17:00"),
  // Logistique
  lieu: varchar("lieu", { length: 256 }),
  formateur: varchar("formateur", { length: 128 }),
  dureeHeures: int("dureeHeures"),
  capaciteMax: int("capaciteMax").default(12).notNull(),
  // Statut
  statut: varchar("statut", { length: 64 }).default("Planifiée").notNull(),
  notes: text("notes"),
  flyerUrl: text("flyerUrl"),
  archivedAt: timestamp("archivedAt"),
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
  // Créneau (pour sessions initiales)
  creneau: mysqlEnum("creneau", ["jour", "soir", "weekend", "repassage"]).default("jour").notNull(),
  // Logique métier : entité pivot
  parcours: mysqlEnum("parcours", ["initiale", "passerelle", "repassage"]).default("initiale"),
  categorie: mysqlEnum("categorie", ["taxi", "vtc"]).default("taxi"),
  zone: varchar("zone", { length: 8 }), // département ex: "75", "93" (taxi uniquement)
  financement: varchar("financement", { length: 64 }), // financement lié à cette inscription
  // Formation suivie par CE stagiaire dans CETTE session (source de vérité)
  formationSuivie: varchar("formationSuivie", { length: 128 }), // ex: "Taxi initial", "VTC initial"
  // Présence
  present: boolean("present").default(false).notNull(),
  statutPresence: varchar("statutPresence", { length: 64 }).default("Inscrit").notNull(),
  statut: mysqlEnum("statut", ["actif", "annule"]).default("actif").notNull(),
  resultatExamen: mysqlEnum("resultatExamen", ["reussi", "echoue", "en_attente", "absent"]).default("en_attente"),
  // Financement et dossier
  statutFinancement: mysqlEnum("statutFinancement", ["en_attente", "valide", "refuse"]).default("en_attente").notNull(),
  statutCMA: varchar("statutCMA", { length: 64 }).default("Non initié"),
  numeroCMA: varchar("numeroCMA", { length: 64 }),
  datePaiementCMA: varchar("datePaiementCMA", { length: 32 }),
  dateEnvoiCMA: varchar("dateEnvoiCMA", { length: 32 }),
  dateValidationCMA: varchar("dateValidationCMA", { length: 32 }),
  statutDossier: mysqlEnum("statutDossier", ["incomplet", "complet", "en_cours"]).default("incomplet").notNull(),
  // Montants liés à cette inscription
  montantTotal: decimal("montantTotal", { precision: 10, scale: 2 }).default("0"),
  montantPaye: decimal("montantPaye", { precision: 10, scale: 2 }).default("0"),
  // Financement détaillé
  numeroDossierCPF: varchar("numeroDossierCPF", { length: 64 }),
  dateEntreeFormation: varchar("dateEntreeFormation", { length: 32 }),
  dateSortieFormation: varchar("dateSortieFormation", { length: 32 }),
  notifEntreeCPF: varchar("notifEntreeCPF", { length: 32 }), // date notification entrée CPF
  notifSortieCPF: varchar("notifSortieCPF", { length: 32 }), // date notification sortie CPF
  commentaireFinancement: text("commentaireFinancement"),
  // CMA détaillé
  commentaireCMA: text("commentaireCMA"),
  // Attestation
  dateFinValiditeAttestation: varchar("dateFinValiditeAttestation", { length: 32 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InscriptionSession = typeof inscriptionsSessions.$inferSelect;
export type InsertInscriptionSession = typeof inscriptionsSessions.$inferInsert;

// ─── Notes CMA (horodatées, par inscription) ─────────────────────────────────
export const notesCma = mysqlTable("notes_cma", {
  id: int("id").autoincrement().primaryKey(),
  inscriptionId: int("inscriptionId").notNull().references(() => inscriptionsSessions.id, { onDelete: "cascade" }),
  auteur: varchar("auteur", { length: 128 }),
  contenu: text("contenu").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type NoteCma = typeof notesCma.$inferSelect;
export type InsertNoteCma = typeof notesCma.$inferInsert;

// ─── Modèles d'emails ─────────────────────────────────────────────────────────
export const modelesEmails = mysqlTable("modeles_emails", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 256 }).notNull(),
  categorie: mysqlEnum("categorie", ["financement", "cma", "convocation", "relance", "autre"]).default("autre").notNull(),
  objet: varchar("objet", { length: 512 }).notNull(),
  corps: text("corps").notNull(),
  variables: json("variables").$type<string[]>(), // ex: ["{{stagiaire.nom}}", "{{session.titre}}"]
  isSystem: boolean("isSystem").default(false).notNull(),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ModeleEmail = typeof modelesEmails.$inferSelect;
export type InsertModeleEmail = typeof modelesEmails.$inferInsert;

// ─── Paiements par inscription (versements Financement) ───────────────────────
export const paiementsInscriptions = mysqlTable("paiements_inscriptions", {
  id: int("id").autoincrement().primaryKey(),
  inscriptionId: int("inscriptionId").notNull().references(() => inscriptionsSessions.id, { onDelete: "cascade" }),
  date: varchar("date", { length: 32 }).notNull(),
  montant: decimal("montant", { precision: 10, scale: 2 }).notNull(),
  mode: varchar("mode", { length: 64 }).notNull(), // CPF, ALMA, France Travail, CB, Virement, Espèces, Chèque
  ref: varchar("ref", { length: 128 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PaiementInscription = typeof paiementsInscriptions.$inferSelect;
export type InsertPaiementInscription = typeof paiementsInscriptions.$inferInsert;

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
  conditionsPaiement: varchar("conditionsPaiement", { length: 256 }),
  sourceDevisId: int("sourceDevisId"),
  sourceDevisNumero: varchar("sourceDevisNumero", { length: 32 }),
  pdfUrl: text("pdfUrl"),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Facture = typeof factures.$inferSelect;
export type InsertFacture = typeof factures.$inferInsert;

// ─── Paramètres Organisme ─────────────────────────────────────────────────────
export const organismeSettings = mysqlTable("organisme_settings", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 255 }),
  siret: varchar("siret", { length: 20 }),
  nda: varchar("nda", { length: 50 }),
  adresse: text("adresse"),
  codePostal: varchar("codePostal", { length: 10 }),
  ville: varchar("ville", { length: 100 }),
  telephone: varchar("telephone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  siteWeb: varchar("siteWeb", { length: 255 }),
  logoUrl: text("logoUrl"),
  tamponsUrl: text("tamponsUrl"),
  signatureUrl: text("signatureUrl"),
  cachetUrl: text("cachetUrl"),
  tvaIntracommunautaire: varchar("tvaIntracommunautaire", { length: 30 }),
  exoneréTVA: boolean("exoneréTVA").default(false),
  iban: varchar("iban", { length: 50 }),
  bic: varchar("bic", { length: 20 }),
  mentionsLegales: text("mentionsLegales"),
  certifications: text("certifications"), // JSON array
  agrementPrefectoral: varchar("agrementPrefectoral", { length: 100 }),
  organismeCertificateur: varchar("organismeCertificateur", { length: 255 }),
  dateCertification: varchar("dateCertification", { length: 20 }),
  dateValiditeCertification: varchar("dateValiditeCertification", { length: 20 }),
  numeroCertificat: varchar("numeroCertificat", { length: 100 }),
  qualiopiActif: boolean("qualiopiActif").default(false),
  /** Couleur principale utilisée dans les PDF (format hex, ex: #1e2d5a). Si null, utilise la couleur par défaut du template. */
  couleurPrincipale: varchar("couleurPrincipale", { length: 20 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OrganismeSettings = typeof organismeSettings.$inferSelect;
export type InsertOrganismeSettings = typeof organismeSettings.$inferInsert;

// ─── Templates de documents Qualiopi ─────────────────────────────────────────
export const documentTemplates = mysqlTable("document_templates", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 256 }).notNull(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  bloc: mysqlEnum("bloc", ["inscription", "intermediaire", "final"]).notNull(),
  description: text("description"),
  // Contenu HTML du template avec placeholders {{stagiaire.nom}}, {{session.titre}}, etc.
  contenuHtml: text("contenuHtml").notNull(),
  // Champs dynamiques disponibles dans ce template
  champsDynamiques: json("champsDynamiques").$type<string[]>(),
  // Mentions Qualiopi obligatoires incluses
  mentionsQualiopi: text("mentionsQualiopi"),
  isSystem: boolean("isSystem").default(true).notNull(), // true = template par défaut, false = custom
  actif: boolean("actif").default(true).notNull(),
  ordre: int("ordre").default(0).notNull(), // ordre d'affichage dans le bloc
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DocumentTemplate = typeof documentTemplates.$inferSelect;
export type InsertDocumentTemplate = typeof documentTemplates.$inferInsert;

// ─── Documents générés ────────────────────────────────────────────────────────
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  templateId: int("templateId").references(() => documentTemplates.id, { onDelete: "set null" }),
  type: mysqlEnum("type", ["convention", "emargement", "attestation", "contrat", "bulletin_inscription", "convocation", "reglement_interieur", "programme", "livret_accueil", "evaluation", "attestation_assiduite", "attestation_competences", "certificat_realisation", "questionnaire_satisfaction", "bilan_pedagogique", "autre", "attestation_entree", "attestation_entree_fco", "attestation_fin_fco", "convocation_fco", "emargement_fco", "attestation_fco_taxi", "attestation_fco_vtc", "attestation_mobilite_75", "attestation_mobilite_92"]).notNull(),
  bloc: mysqlEnum("bloc", ["inscription", "intermediaire", "final"]).default("inscription").notNull(),
  stagiaireId: int("stagiaireId").references(() => stagiaires.id, { onDelete: "set null" }),
  sessionId: int("sessionId").references(() => sessions.id, { onDelete: "set null" }),
  titre: varchar("titre", { length: 255 }).notNull(),
  pdfUrl: text("pdfUrl"),
  contratNumero: varchar("contratNumero", { length: 32 }),
  statut: mysqlEnum("statut", ["brouillon", "genere", "signe", "archive"]).default("brouillon").notNull(),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

// ─── Programmes pédagogiques par session ──────────────────────────────────────
export const programmesSessions = mysqlTable("programmes_sessions", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  objectifs: text("objectifs"),
  contenu: text("contenu"), // JSON array de modules
  dureeHeures: int("dureeHeures"),
  typeFormation: mysqlEnum("typeFormation", ["taxi", "vtc", "passerelle", "autre"]).default("taxi").notNull(),
  referenceReglementaire: text("referenceReglementaire"),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProgrammeSession = typeof programmesSessions.$inferSelect;
export type InsertProgrammeSession = typeof programmesSessions.$inferInsert;

// ─── Questions QCM ────────────────────────────────────────────────────────────
export const questionsQcm = mysqlTable("questions_qcm", {
  id: int("id").autoincrement().primaryKey(),
  programmeId: int("programmeId"),
  module: varchar("module", { length: 255 }),
  question: text("question").notNull(),
  choixA: text("choixA").notNull(),
  choixB: text("choixB").notNull(),
  choixC: text("choixC"),
  choixD: text("choixD"),
  bonneReponse: mysqlEnum("bonneReponse", ["A", "B", "C", "D"]).notNull(),
  explication: text("explication"),
  difficulte: mysqlEnum("difficulte", ["facile", "moyen", "difficile"]).default("moyen"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type QuestionQcm = typeof questionsQcm.$inferSelect;
export type InsertQuestionQcm = typeof questionsQcm.$inferInsert;

// ─── Sous-fiches stagiaires (résultats QCM + évaluations) ────────────────────
export const sousFichesStagiaires = mysqlTable("sous_fiches_stagiaires", {
  id: int("id").autoincrement().primaryKey(),
  stagiaireId: int("stagiaireId").notNull(),
  sessionId: int("sessionId"),
  type: mysqlEnum("type", ["positionnement", "evaluation_mi", "evaluation_fin", "satisfaction"]).notNull(),
  score: int("score"), // sur 100
  nbBonnesReponses: int("nbBonnesReponses"),
  nbQuestions: int("nbQuestions"),
  reponses: text("reponses"), // JSON
  commentaire: text("commentaire"),
  passedAt: timestamp("passedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SousFicheStagiaire = typeof sousFichesStagiaires.$inferSelect;
export type InsertSousFicheStagiaire = typeof sousFichesStagiaires.$inferInsert;

// ─── Catalogue de formations ──────────────────────────────────────────────────
export const formationsCatalogue = mysqlTable("formations_catalogue", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 256 }).notNull(),
  type: mysqlEnum("type", ["taxi_initial", "vtc_initial", "passerelle_vtc", "passerelle_taxi", "recyclage", "autre"]).notNull(),
  dureeHeures: int("dureeHeures").notNull().default(0),
  prixHT: decimal("prixHT", { precision: 10, scale: 2 }).notNull().default("0.00"),
  description: text("description"),
  prerequis: text("prerequis"),
  modalite: mysqlEnum("modalite", ["presentiel", "distanciel", "hybride"]).default("presentiel"),
  objectifs: text("objectifs"),
  certificationVisee: varchar("certificationVisee", { length: 256 }),
  actif: boolean("actif").default(true).notNull(),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type FormationCatalogue = typeof formationsCatalogue.$inferSelect;
export type InsertFormationCatalogue = typeof formationsCatalogue.$inferInsert;
// ─── Partenaires (annuaire professionnel) ────────────────────────────────────
export const partenaires = mysqlTable("partenaires", {
  id: int("id").autoincrement().primaryKey(),
  categorie: mysqlEnum("categorie", [
    "cabinet_comptable",
    "assurance",
    "medecin",
    "prefecture",
    "auto_ecole",
    "banque",
    "avocat",
    "autre"
  ]).notNull(),
  nom: varchar("nom", { length: 256 }).notNull(),
  contact: varchar("contact", { length: 256 }), // nom du contact principal
  telephone: varchar("telephone", { length: 32 }),
  email: varchar("email", { length: 320 }),
  adresse: text("adresse"),
  codePostal: varchar("codePostal", { length: 10 }),
  ville: varchar("ville", { length: 128 }),
  siteWeb: varchar("siteWeb", { length: 512 }),
  specialite: varchar("specialite", { length: 256 }), // ex: "Spécialisé taxi/VTC", "Visite médicale permis"
  tarifs: text("tarifs"), // info tarifaire libre
  horaires: varchar("horaires", { length: 256 }),
  notes: text("notes"),
  recommande: boolean("recommande").default(false).notNull(), // partenaire recommandé
  actif: boolean("actif").default(true).notNull(),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Partenaire = typeof partenaires.$inferSelect;
export type InsertPartenaire = typeof partenaires.$inferInsert;

// ─── Formateurs ─────────────────────────────────────────────────────────────
export const formateurs = mysqlTable("formateurs", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 128 }).notNull(),
  telephone: varchar("telephone", { length: 32 }),
  email: varchar("email", { length: 320 }),
  specialite: varchar("specialite", { length: 256 }),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Formateur = typeof formateurs.$inferSelect;
export type InsertFormateur = typeof formateurs.$inferInsert;

// ─── Plannings Théoriques ───────────────────────────────────────────────────
export const planningsTheoriques = mysqlTable("plannings_theoriques", {
  id: int("id").autoincrement().primaryKey(),
  titre: varchar("titre", { length: 256 }).notNull(),
  formule: mysqlEnum("formule", ["jour", "soir", "weekend"]).notNull(),
  dateDebut: varchar("dateDebut", { length: 32 }).notNull(),
  dateFin: varchar("dateFin", { length: 32 }).notNull(),
  heureDebut: varchar("heureDebut", { length: 8 }).notNull(), // ex: "09:30"
  heureFin: varchar("heureFin", { length: 8 }).notNull(),     // ex: "16:30"
  notes: text("notes"),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlanningTheorique = typeof planningsTheoriques.$inferSelect;
export type InsertPlanningTheorique = typeof planningsTheoriques.$inferInsert;

// ─── Créneaux Théoriques (1 ligne = 1 jour dans le planning) ────────────────
export const creneauxTheoriques = mysqlTable("creneaux_theoriques", {
  id: int("id").autoincrement().primaryKey(),
  planningId: int("planningId").notNull().references(() => planningsTheoriques.id, { onDelete: "cascade" }),
  date: varchar("date", { length: 32 }).notNull(),         // "2026-02-02"
  jour: varchar("jour", { length: 16 }).notNull(),          // "Lundi", "Mardi"...
  module: varchar("module", { length: 128 }).notNull(),     // "MODULE A (T3P)"
  formateur: varchar("formateur", { length: 128 }).notNull(),
  formationType: mysqlEnum("formationType", ["taxi_vtc", "taxi", "vtc", "passerelle"]).default("taxi_vtc").notNull(),
  colonne: mysqlEnum("colonne", ["principale", "secondaire"]).default("principale").notNull(), // pour double colonne TAXI + VTC
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CreneauTheorique = typeof creneauxTheoriques.$inferSelect;
export type InsertCreneauTheorique = typeof creneauxTheoriques.$inferInsert;

// ─── Plannings Pratiques (conduite samedis) ─────────────────────────────────
export const planningsPratiques = mysqlTable("plannings_pratiques", {
  id: int("id").autoincrement().primaryKey(),
  titre: varchar("titre", { length: 256 }).notNull(),
  lieu: varchar("lieu", { length: 256 }),
  adresse: text("adresse"),
  formateurNom: varchar("formateurNom", { length: 128 }),
  formateurTelephone: varchar("formateurTelephone", { length: 32 }),
  dureeCreneauMinutes: int("dureeCreneauMinutes").default(60).notNull(), // 1h par défaut
  dates: json("dates").$type<string[]>().notNull(), // ["2026-01-10", "2026-01-17", "2026-01-24"]
  notes: text("notes"),
  archivedAt: timestamp("archivedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlanningPratique = typeof planningsPratiques.$inferSelect;
export type InsertPlanningPratique = typeof planningsPratiques.$inferInsert;

// ─── Créneaux Pratiques (1 ligne = 1 créneau horaire avec 1 stagiaire) ──────
export const creneauxPratiques = mysqlTable("creneaux_pratiques", {
  id: int("id").autoincrement().primaryKey(),
  planningPratiqueId: int("planningPratiqueId").notNull().references(() => planningsPratiques.id, { onDelete: "cascade" }),
  heureDebut: varchar("heureDebut", { length: 8 }).notNull(), // "09:00"
  heureFin: varchar("heureFin", { length: 8 }).notNull(),     // "10:00"
  stagiaireId: int("stagiaireId").references(() => stagiaires.id, { onDelete: "set null" }),
  stagiaireNom: varchar("stagiaireNom", { length: 256 }),   // dénormalisé pour affichage rapide
  stagiairePrenom: varchar("stagiairePrenom", { length: 256 }),
  intitule: mysqlEnum("intitule", ["vtc", "taxi", "taxi_vtc"]).default("vtc").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CreneauPratique = typeof creneauxPratiques.$inferSelect;
export type InsertCreneauPratique = typeof creneauxPratiques.$inferInsert;


// ─── SMTP Config ─────────────────────────────────────────────────────────────
export const smtpConfig = mysqlTable("smtp_config", {
  id: int("id").autoincrement().primaryKey(),
  host: varchar("host", { length: 256 }).default("").notNull(),
  port: int("port").default(587).notNull(),
  secure: boolean("secure").default(true).notNull(),
  user: varchar("user", { length: 256 }).default("").notNull(),
  pass: varchar("pass", { length: 512 }).default("").notNull(),
  fromEmail: varchar("fromEmail", { length: 320 }).default("").notNull(),
  fromName: varchar("fromName", { length: 256 }).default("").notNull(),
  actif: boolean("actif").default(false).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});
export type SmtpConfig = typeof smtpConfig.$inferSelect;
export type InsertSmtpConfig = typeof smtpConfig.$inferInsert;

// ─── SMS Config ──────────────────────────────────────────────────────────────
export const smsConfig = mysqlTable("sms_config", {
  id: int("id").autoincrement().primaryKey(),
  provider: mysqlEnum("provider", ["twilio", "vonage", "ovh", "free_mobile"]).default("twilio").notNull(),
  apiKey: varchar("apiKey", { length: 512 }).default("").notNull(),
  apiSecret: varchar("apiSecret", { length: 512 }).default("").notNull(),
  senderNumber: varchar("senderNumber", { length: 32 }).default("").notNull(),
  actif: boolean("actif").default(false).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});
export type SmsConfig = typeof smsConfig.$inferSelect;
export type InsertSmsConfig = typeof smsConfig.$inferInsert;

// ─── Préférences Utilisateur ─────────────────────────────────────────────────
export const preferencesUtilisateur = mysqlTable("preferences_utilisateur", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  police: varchar("police", { length: 64 }).default("Inter"),
  theme: varchar("theme", { length: 64 }).default("navy"),
  glassEffect: boolean("glassEffect").default(false),
  darkMode: boolean("darkMode").default(false),
  kpiStyle: varchar("kpiStyle", { length: 64 }).default("arrondi"),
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


// ─── IA Memory (base de connaissances persistante) ──────────────────────────
export const iaMemory = mysqlTable("ia_memory", {
  id: int("id").autoincrement().primaryKey(),
  categorie: mysqlEnum("categorie", [
    "process",       // process métier appris (ex: "quand inscription, toujours faire convention + devis")
    "tarif",         // tarifs et conditions commerciales
    "template",      // préférences de templates documentaires
    "preference",    // préférences générales de l'utilisateur
    "contact",       // infos récurrentes sur des contacts
    "autre",
  ]).default("autre").notNull(),
  cle: varchar("cle", { length: 256 }).notNull(),        // identifiant court (ex: "process_inscription")
  contenu: text("contenu").notNull(),                     // contenu détaillé en langage naturel
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type IaMemory = typeof iaMemory.$inferSelect;
export type InsertIaMemory = typeof iaMemory.$inferInsert;

// ─── IA Conversations (historique pour contexte) ────────────────────────────
export const iaConversations = mysqlTable("ia_conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: mysqlEnum("role", ["user", "assistant", "system"]).notNull(),
  content: text("content").notNull(),
  metadata: json("metadata").$type<{
    actions?: { type: string; label: string; result?: string; documentUrl?: string }[];
    pending?: boolean;
  }>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type IaConversation = typeof iaConversations.$inferSelect;
export type InsertIaConversation = typeof iaConversations.$inferInsert;

// ─── Formulaire prospect en ligne (lien unique) ──────────────────────────────
export const prospectDossierLinks = mysqlTable("prospect_dossier_links", {
  id: int("id").autoincrement().primaryKey(),
  prospectId: int("prospectId").notNull(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  formation: varchar("formation", { length: 100 }),
  documentsRequis: json("documentsRequis").$type<string[]>(),
  message: text("message"),
  flyerUrl: text("flyerUrl"),
  expiresAt: timestamp("expiresAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ProspectDossierLink = typeof prospectDossierLinks.$inferSelect;
export type InsertProspectDossierLink = typeof prospectDossierLinks.$inferInsert;

export const prospectDocuments = mysqlTable("prospect_documents", {
  id: int("id").autoincrement().primaryKey(),
  dossierId: int("dossierId").notNull().references(() => prospectDossierLinks.id, { onDelete: "cascade" }),
  prospectId: int("prospectId").notNull(),
  documentType: varchar("documentType", { length: 200 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ProspectDocument = typeof prospectDocuments.$inferSelect;
export type InsertProspectDocument = typeof prospectDocuments.$inferInsert;


// ─── Historique des Relances ────────────────────────────────────────────────

export const relanceHistory = mysqlTable("relance_history", {
  id: int("id").autoincrement().primaryKey(),
  prospectId: int("prospectId").notNull().references(() => prospects.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 64 }).notNull(), // "telephone", "email", "sms", "courrier"
  motif: varchar("motif", { length: 200 }), // "documents_manquants", "financement", "relance_standard", "mise_a_jour_dossier"
  notes: text("notes"),
  resultat: varchar("resultat", { length: 64 }), // "repondu", "pas_repondu", "messagerie", "rappeler"
  rdvStatut: varchar("rdvStatut", { length: 32 }).default("prevu"), // "prevu" | "effectue" | "annule" | "archive"
  auteur: varchar("auteur", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type RelanceHistory = typeof relanceHistory.$inferSelect;
export type InsertRelanceHistory = typeof relanceHistory.$inferInsert;


// ─── Journal d'activité (audit log) ─────────────────────────────────────────

export const activityLog = mysqlTable("activity_log", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  userName: varchar("userName", { length: 128 }),
  action: varchar("action", { length: 64 }).notNull(), // "create", "update", "delete", "login", "logout"
  module: varchar("module", { length: 64 }).notNull(), // "prospects", "stagiaires", "sessions", "factures", "organisme", "utilisateurs"
  entityId: int("entityId"),
  entityLabel: varchar("entityLabel", { length: 256 }),
  details: text("details"),
  ipAddress: varchar("ipAddress", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ActivityLog = typeof activityLog.$inferSelect;
export type InsertActivityLog = typeof activityLog.$inferInsert;

// ─── Notifications de rappel RDV ────────────────────────────────────────────
export const rdvNotifications = mysqlTable("rdv_notifications", {
  id: int("id").autoincrement().primaryKey(),
  relanceId: int("relanceId").notNull().references(() => relanceHistory.id, { onDelete: "cascade" }),
  prospectId: int("prospectId").notNull().references(() => prospects.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 32 }).notNull(), // "email", "sms"
  status: varchar("status", { length: 32 }).notNull().default("pending"), // "pending", "sent", "failed", "cancelled"
  scheduledFor: timestamp("scheduledFor").notNull(), // When the notification should be sent (24h before RDV)
  sentAt: timestamp("sentAt"), // When it was actually sent
  errorMessage: text("errorMessage"), // Error details if failed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type RdvNotification = typeof rdvNotifications.$inferSelect;
export type InsertRdvNotification = typeof rdvNotifications.$inferInsert;

// ─── RDV Stagiaires ────────────────────────────────────────────────────────
export const rdvStagiaires = mysqlTable("rdv_stagiaires", {
  id: int("id").autoincrement().primaryKey(),
  stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
  date: varchar("date", { length: 20 }).notNull(), // "YYYY-MM-DD"
  heure: varchar("heure", { length: 10 }), // "HH:MM"
  type: varchar("type", { length: 64 }).notNull().default("telephone"), // "telephone", "email", "presentiel"
  notes: text("notes"),
  statut: varchar("statut", { length: 32 }).notNull().default("prevu"), // "prevu" | "effectue" | "annule"
  auteur: varchar("auteur", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type RdvStagiaire = typeof rdvStagiaires.$inferSelect;
export type InsertRdvStagiaire = typeof rdvStagiaires.$inferInsert;

// ─── Relances stagiaires (emails de relance CMA / financement) ───────────────
export const relancesStagiaires = mysqlTable("relances_stagiaires", {
  id: int("id").autoincrement().primaryKey(),
  stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
  inscriptionId: int("inscriptionId"), // optionnel : lié à une inscription spécifique
  type: varchar("type", { length: 32 }).notNull(), // "cma" | "financement"
  sujet: varchar("sujet", { length: 256 }).notNull(),
  corps: text("corps").notNull(),
  envoyeA: varchar("envoyeA", { length: 320 }).notNull(), // email destinataire
  auteur: varchar("auteur", { length: 128 }),
  statut: varchar("statut", { length: 32 }).notNull().default("envoye"), // "envoye" | "erreur"
  erreurMessage: text("erreurMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type RelanceStagiaire = typeof relancesStagiaires.$inferSelect;
export type InsertRelanceStagiaire = typeof relancesStagiaires.$inferInsert;
