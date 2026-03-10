var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// drizzle/schema.ts
var schema_exports = {};
__export(schema_exports, {
  activityLog: () => activityLog,
  creneauxPratiques: () => creneauxPratiques,
  creneauxTheoriques: () => creneauxTheoriques,
  documentNumerotation: () => documentNumerotation,
  documentTemplates: () => documentTemplates,
  documents: () => documents,
  factures: () => factures,
  formateurs: () => formateurs,
  formationsCatalogue: () => formationsCatalogue,
  iaConversations: () => iaConversations,
  iaMemory: () => iaMemory,
  inscriptionsSessions: () => inscriptionsSessions,
  organismeSettings: () => organismeSettings,
  paiementsStagiaires: () => paiementsStagiaires,
  partenaires: () => partenaires,
  planningsPratiques: () => planningsPratiques,
  planningsTheoriques: () => planningsTheoriques,
  preferencesUtilisateur: () => preferencesUtilisateur,
  programmesSessions: () => programmesSessions,
  prospectDocuments: () => prospectDocuments,
  prospectDossierLinks: () => prospectDossierLinks,
  prospects: () => prospects,
  questionsQcm: () => questionsQcm,
  rdvNotifications: () => rdvNotifications,
  rdvStagiaires: () => rdvStagiaires,
  relanceHistory: () => relanceHistory,
  sessions: () => sessions,
  smsConfig: () => smsConfig,
  smtpConfig: () => smtpConfig,
  sousFichesStagiaires: () => sousFichesStagiaires,
  stagiaires: () => stagiaires,
  users: () => users
});
import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean } from "drizzle-orm/mysql-core";
var users, prospects, stagiaires, paiementsStagiaires, sessions, inscriptionsSessions, factures, organismeSettings, documentTemplates, documents, programmesSessions, questionsQcm, sousFichesStagiaires, formationsCatalogue, partenaires, formateurs, planningsTheoriques, creneauxTheoriques, planningsPratiques, creneauxPratiques, smtpConfig, smsConfig, preferencesUtilisateur, iaMemory, iaConversations, prospectDossierLinks, prospectDocuments, relanceHistory, activityLog, rdvNotifications, rdvStagiaires, documentNumerotation;
var init_schema = __esm({
  "drizzle/schema.ts"() {
    "use strict";
    users = mysqlTable("users", {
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
      passwordHash: varchar("passwordHash", { length: 255 })
    });
    prospects = mysqlTable("prospects", {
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
      statut: varchar("statut", { length: 64 }).default("Nouveau").notNull(),
      priorite: mysqlEnum("priorite", ["haute", "moyenne", "basse"]).default("moyenne").notNull(),
      relance: varchar("relance", { length: 32 }).default("J+1"),
      nbRelances: int("nbRelances").default(0).notNull(),
      nbRepositionnements: int("nbRepositionnements").default(0).notNull(),
      notes: text("notes"),
      // Champs personnalisés (stockés en JSON)
      customFields: json("customFields").$type(),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    stagiaires = mysqlTable("stagiaires", {
      id: int("id").autoincrement().primaryKey(),
      // Identité
      nom: varchar("nom", { length: 128 }).notNull(),
      prenom: varchar("prenom", { length: 128 }),
      phone: varchar("phone", { length: 32 }).notNull(),
      email: varchar("email", { length: 320 }),
      adresse: text("adresse"),
      codePostal: varchar("codePostal", { length: 10 }),
      ville: varchar("ville", { length: 128 }),
      // Formation & financement
      formation: varchar("formation", { length: 128 }),
      financement: varchar("financement", { length: 64 }).default("\u2014").notNull(),
      montantTotal: decimal("montantTotal", { precision: 10, scale: 2 }).default("0"),
      // CMA
      statutCMA: varchar("statutCMA", { length: 64 }).default("Non initi\xE9").notNull(),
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
      statutReglementInterieur: mysqlEnum("statutReglementInterieur", ["Non remis", "Remis", "Sign\xE9"]).default("Non remis").notNull(),
      livretAccueilSigne: boolean("livretAccueilSigne").default(false).notNull(),
      notes: text("notes"),
      customFields: json("customFields").$type(),
      documentsDossier: json("documentsDossier").$type(),
      // FCO / Mobilité
      dateNaissance: varchar("dateNaissance", { length: 32 }),
      lieuNaissance: varchar("lieuNaissance", { length: 128 }),
      numCarteProf: varchar("numCarteProf", { length: 64 }),
      prefectureDelivrance: varchar("prefectureDelivrance", { length: 128 }),
      typeFormationFCO: varchar("typeFormationFCO", { length: 64 }),
      // "FCO Taxi", "FCO VTC", "Mobilité Taxi"
      dateAttestationFCO: varchar("dateAttestationFCO", { length: 32 }),
      // date de délivrance attestation FCO
      // Traçabilité prospect d'origine
      prospectId: int("prospectId").references(() => prospects.id, { onDelete: "set null" }),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    paiementsStagiaires = mysqlTable("paiements_stagiaires", {
      id: int("id").autoincrement().primaryKey(),
      inscriptionSessionId: int("inscriptionSessionId").references(() => inscriptionsSessions.id, { onDelete: "set null" }),
      stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
      date: varchar("date", { length: 32 }).notNull(),
      montant: decimal("montant", { precision: 10, scale: 2 }).notNull(),
      mode: varchar("mode", { length: 64 }).notNull(),
      ref: varchar("ref", { length: 64 }),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    sessions = mysqlTable("sessions", {
      id: int("id").autoincrement().primaryKey(),
      // Identification
      titre: varchar("titre", { length: 256 }).notNull(),
      typeFormation: varchar("typeFormation", { length: 512 }).notNull(),
      // Comma-separated: "Initiale Taxi, Initiale VTC, FCO Taxi"...
      typeSession: mysqlEnum("typeSession", ["initiale", "continue", "mobilite"]).default("initiale"),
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
      statut: varchar("statut", { length: 64 }).default("Planifi\xE9e").notNull(),
      notes: text("notes"),
      flyerUrl: text("flyerUrl"),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    inscriptionsSessions = mysqlTable("inscriptions_sessions", {
      id: int("id").autoincrement().primaryKey(),
      sessionId: int("sessionId").notNull().references(() => sessions.id, { onDelete: "cascade" }),
      stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
      // Pivot métier de l'inscription
      typeCandidat: mysqlEnum("typeCandidat", ["FORMATION", "PASSERELLE", "REPASSAGE"]).default("FORMATION").notNull(),
      formation: mysqlEnum("formation", ["TAXI", "PASSERELLE_TAXI", "VTC", "PASSERELLE_VTC", "FCO_TAXI", "FCO_VTC", "MOBILITE"]).default("TAXI").notNull(),
      zoneTaxi: varchar("zoneTaxi", { length: 10 }),
      formule: mysqlEnum("formuleInscription", ["JOUR", "SOIR", "WEEKEND"]).default("JOUR").notNull(),
      financement: varchar("financement", { length: 64 }),
      statutInscription: mysqlEnum("statutInscription", ["EN_ATTENTE", "CONFIRMEE", "TERMINEE", "ANNULEE"]).default("EN_ATTENTE").notNull(),
      dateInscription: timestamp("dateInscription").defaultNow().notNull(),
      // Créneau (pour sessions initiales)
      creneau: mysqlEnum("creneau", ["jour", "soir", "weekend", "repassage"]).default("jour").notNull(),
      // Présence
      present: boolean("present").default(false).notNull(),
      statutPresence: varchar("statutPresence", { length: 64 }).default("Inscrit").notNull(),
      notes: text("notes"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    factures = mysqlTable("factures", {
      id: int("id").autoincrement().primaryKey(),
      numero: varchar("numero", { length: 32 }).notNull().unique(),
      // ex: FAC-2026-001
      type: mysqlEnum("type", ["devis", "facture"]).default("facture").notNull(),
      statut: varchar("statut", { length: 32 }).default("Brouillon").notNull(),
      // Brouillon, Envoyé, Payé, Annulé
      // Destinataire
      inscriptionSessionId: int("inscriptionSessionId").references(() => inscriptionsSessions.id, { onDelete: "set null" }),
      stagiaireId: int("stagiaireId").references(() => stagiaires.id, { onDelete: "set null" }),
      nomClient: varchar("nomClient", { length: 256 }).notNull(),
      emailClient: varchar("emailClient", { length: 320 }),
      adresseClient: text("adresseClient"),
      // Contenu
      lignes: json("lignes").$type().notNull(),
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
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    organismeSettings = mysqlTable("organisme_settings", {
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
      iban: varchar("iban", { length: 50 }),
      bic: varchar("bic", { length: 20 }),
      mentionsLegales: text("mentionsLegales"),
      certifications: text("certifications"),
      // JSON array
      agrementPrefectoral: varchar("agrementPrefectoral", { length: 100 }),
      organismeCertificateur: varchar("organismeCertificateur", { length: 255 }),
      dateCertification: varchar("dateCertification", { length: 20 }),
      dateValiditeCertification: varchar("dateValiditeCertification", { length: 20 }),
      numeroCertificat: varchar("numeroCertificat", { length: 100 }),
      qualiopiActif: boolean("qualiopiActif").default(false),
      /** Couleur principale utilisée dans les PDF (format hex, ex: #1e2d5a). Si null, utilise la couleur par défaut du template. */
      couleurPrincipale: varchar("couleurPrincipale", { length: 20 }),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    documentTemplates = mysqlTable("document_templates", {
      id: int("id").autoincrement().primaryKey(),
      nom: varchar("nom", { length: 256 }).notNull(),
      slug: varchar("slug", { length: 128 }).notNull().unique(),
      bloc: mysqlEnum("bloc", ["inscription", "intermediaire", "final"]).notNull(),
      description: text("description"),
      // Contenu HTML du template avec placeholders {{stagiaire.nom}}, {{session.titre}}, etc.
      contenuHtml: text("contenuHtml").notNull(),
      // Champs dynamiques disponibles dans ce template
      champsDynamiques: json("champsDynamiques").$type(),
      // Mentions Qualiopi obligatoires incluses
      mentionsQualiopi: text("mentionsQualiopi"),
      isSystem: boolean("isSystem").default(true).notNull(),
      // true = template par défaut, false = custom
      actif: boolean("actif").default(true).notNull(),
      ordre: int("ordre").default(0).notNull(),
      // ordre d'affichage dans le bloc
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    documents = mysqlTable("documents", {
      id: int("id").autoincrement().primaryKey(),
      templateId: int("templateId").references(() => documentTemplates.id, { onDelete: "set null" }),
      type: mysqlEnum("type", ["convention", "emargement", "attestation", "contrat", "bulletin_inscription", "convocation", "reglement_interieur", "programme", "livret_accueil", "evaluation", "attestation_assiduite", "attestation_competences", "certificat_realisation", "questionnaire_satisfaction", "bilan_pedagogique", "autre", "attestation_entree"]).notNull(),
      bloc: mysqlEnum("bloc", ["inscription", "intermediaire", "final"]).default("inscription").notNull(),
      inscriptionSessionId: int("inscriptionSessionId").references(() => inscriptionsSessions.id, { onDelete: "set null" }),
      stagiaireId: int("stagiaireId").references(() => stagiaires.id, { onDelete: "set null" }),
      sessionId: int("sessionId").references(() => sessions.id, { onDelete: "set null" }),
      titre: varchar("titre", { length: 255 }).notNull(),
      pdfUrl: text("pdfUrl"),
      contratNumero: varchar("contratNumero", { length: 32 }),
      statut: mysqlEnum("statut", ["brouillon", "genere", "signe", "archive"]).default("brouillon").notNull(),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    programmesSessions = mysqlTable("programmes_sessions", {
      id: int("id").autoincrement().primaryKey(),
      sessionId: int("sessionId").notNull(),
      titre: varchar("titre", { length: 255 }).notNull(),
      objectifs: text("objectifs"),
      contenu: text("contenu"),
      // JSON array de modules
      dureeHeures: int("dureeHeures"),
      typeFormation: mysqlEnum("typeFormation", ["taxi", "vtc", "passerelle", "autre"]).default("taxi").notNull(),
      referenceReglementaire: text("referenceReglementaire"),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    questionsQcm = mysqlTable("questions_qcm", {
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
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    sousFichesStagiaires = mysqlTable("sous_fiches_stagiaires", {
      id: int("id").autoincrement().primaryKey(),
      inscriptionSessionId: int("inscriptionSessionId").references(() => inscriptionsSessions.id, { onDelete: "set null" }),
      stagiaireId: int("stagiaireId").notNull(),
      sessionId: int("sessionId"),
      type: mysqlEnum("type", ["positionnement", "evaluation_mi", "evaluation_fin", "satisfaction"]).notNull(),
      score: int("score"),
      // sur 100
      nbBonnesReponses: int("nbBonnesReponses"),
      nbQuestions: int("nbQuestions"),
      reponses: text("reponses"),
      // JSON
      commentaire: text("commentaire"),
      passedAt: timestamp("passedAt").defaultNow().notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    formationsCatalogue = mysqlTable("formations_catalogue", {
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
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    partenaires = mysqlTable("partenaires", {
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
      contact: varchar("contact", { length: 256 }),
      // nom du contact principal
      telephone: varchar("telephone", { length: 32 }),
      email: varchar("email", { length: 320 }),
      adresse: text("adresse"),
      codePostal: varchar("codePostal", { length: 10 }),
      ville: varchar("ville", { length: 128 }),
      siteWeb: varchar("siteWeb", { length: 512 }),
      specialite: varchar("specialite", { length: 256 }),
      // ex: "Spécialisé taxi/VTC", "Visite médicale permis"
      tarifs: text("tarifs"),
      // info tarifaire libre
      horaires: varchar("horaires", { length: 256 }),
      notes: text("notes"),
      recommande: boolean("recommande").default(false).notNull(),
      // partenaire recommandé
      actif: boolean("actif").default(true).notNull(),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    formateurs = mysqlTable("formateurs", {
      id: int("id").autoincrement().primaryKey(),
      nom: varchar("nom", { length: 128 }).notNull(),
      telephone: varchar("telephone", { length: 32 }),
      email: varchar("email", { length: 320 }),
      specialite: varchar("specialite", { length: 256 }),
      actif: boolean("actif").default(true).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    planningsTheoriques = mysqlTable("plannings_theoriques", {
      id: int("id").autoincrement().primaryKey(),
      titre: varchar("titre", { length: 256 }).notNull(),
      formule: mysqlEnum("formule", ["jour", "soir", "weekend"]).notNull(),
      dateDebut: varchar("dateDebut", { length: 32 }).notNull(),
      dateFin: varchar("dateFin", { length: 32 }).notNull(),
      heureDebut: varchar("heureDebut", { length: 8 }).notNull(),
      // ex: "09:30"
      heureFin: varchar("heureFin", { length: 8 }).notNull(),
      // ex: "16:30"
      notes: text("notes"),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    creneauxTheoriques = mysqlTable("creneaux_theoriques", {
      id: int("id").autoincrement().primaryKey(),
      planningId: int("planningId").notNull().references(() => planningsTheoriques.id, { onDelete: "cascade" }),
      date: varchar("date", { length: 32 }).notNull(),
      // "2026-02-02"
      jour: varchar("jour", { length: 16 }).notNull(),
      // "Lundi", "Mardi"...
      module: varchar("module", { length: 128 }).notNull(),
      // "MODULE A (T3P)"
      formateur: varchar("formateur", { length: 128 }).notNull(),
      formationType: mysqlEnum("formationType", ["taxi_vtc", "taxi", "vtc", "passerelle"]).default("taxi_vtc").notNull(),
      colonne: mysqlEnum("colonne", ["principale", "secondaire"]).default("principale").notNull(),
      // pour double colonne TAXI + VTC
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    planningsPratiques = mysqlTable("plannings_pratiques", {
      id: int("id").autoincrement().primaryKey(),
      titre: varchar("titre", { length: 256 }).notNull(),
      lieu: varchar("lieu", { length: 256 }),
      adresse: text("adresse"),
      formateurNom: varchar("formateurNom", { length: 128 }),
      formateurTelephone: varchar("formateurTelephone", { length: 32 }),
      dureeCreneauMinutes: int("dureeCreneauMinutes").default(60).notNull(),
      // 1h par défaut
      dates: json("dates").$type().notNull(),
      // ["2026-01-10", "2026-01-17", "2026-01-24"]
      notes: text("notes"),
      archivedAt: timestamp("archivedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    creneauxPratiques = mysqlTable("creneaux_pratiques", {
      id: int("id").autoincrement().primaryKey(),
      planningPratiqueId: int("planningPratiqueId").notNull().references(() => planningsPratiques.id, { onDelete: "cascade" }),
      heureDebut: varchar("heureDebut", { length: 8 }).notNull(),
      // "09:00"
      heureFin: varchar("heureFin", { length: 8 }).notNull(),
      // "10:00"
      inscriptionSessionId: int("inscriptionSessionId").references(() => inscriptionsSessions.id, { onDelete: "set null" }),
      stagiaireId: int("stagiaireId").references(() => stagiaires.id, { onDelete: "set null" }),
      stagiaireNom: varchar("stagiaireNom", { length: 256 }),
      // dénormalisé pour affichage rapide
      stagiairePrenom: varchar("stagiairePrenom", { length: 256 }),
      intitule: mysqlEnum("intitule", ["vtc", "taxi", "taxi_vtc"]).default("vtc").notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    smtpConfig = mysqlTable("smtp_config", {
      id: int("id").autoincrement().primaryKey(),
      host: varchar("host", { length: 256 }).default("").notNull(),
      port: int("port").default(587).notNull(),
      secure: boolean("secure").default(true).notNull(),
      user: varchar("user", { length: 256 }).default("").notNull(),
      pass: varchar("pass", { length: 512 }).default("").notNull(),
      fromEmail: varchar("fromEmail", { length: 320 }).default("").notNull(),
      fromName: varchar("fromName", { length: 256 }).default("").notNull(),
      actif: boolean("actif").default(false).notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow()
    });
    smsConfig = mysqlTable("sms_config", {
      id: int("id").autoincrement().primaryKey(),
      provider: mysqlEnum("provider", ["twilio", "vonage", "ovh", "free_mobile"]).default("twilio").notNull(),
      apiKey: varchar("apiKey", { length: 512 }).default("").notNull(),
      apiSecret: varchar("apiSecret", { length: 512 }).default("").notNull(),
      senderNumber: varchar("senderNumber", { length: 32 }).default("").notNull(),
      actif: boolean("actif").default(false).notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow()
    });
    preferencesUtilisateur = mysqlTable("preferences_utilisateur", {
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
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow()
    });
    iaMemory = mysqlTable("ia_memory", {
      id: int("id").autoincrement().primaryKey(),
      categorie: mysqlEnum("categorie", [
        "process",
        // process métier appris (ex: "quand inscription, toujours faire convention + devis")
        "tarif",
        // tarifs et conditions commerciales
        "template",
        // préférences de templates documentaires
        "preference",
        // préférences générales de l'utilisateur
        "contact",
        // infos récurrentes sur des contacts
        "autre"
      ]).default("autre").notNull(),
      cle: varchar("cle", { length: 256 }).notNull(),
      // identifiant court (ex: "process_inscription")
      contenu: text("contenu").notNull(),
      // contenu détaillé en langage naturel
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    iaConversations = mysqlTable("ia_conversations", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
      role: mysqlEnum("role", ["user", "assistant", "system"]).notNull(),
      content: text("content").notNull(),
      metadata: json("metadata").$type(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    prospectDossierLinks = mysqlTable("prospect_dossier_links", {
      id: int("id").autoincrement().primaryKey(),
      prospectId: int("prospectId").notNull(),
      token: varchar("token", { length: 64 }).notNull().unique(),
      formation: varchar("formation", { length: 100 }),
      documentsRequis: json("documentsRequis").$type(),
      message: text("message"),
      flyerUrl: text("flyerUrl"),
      expiresAt: timestamp("expiresAt"),
      completedAt: timestamp("completedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    prospectDocuments = mysqlTable("prospect_documents", {
      id: int("id").autoincrement().primaryKey(),
      dossierId: int("dossierId").notNull().references(() => prospectDossierLinks.id, { onDelete: "cascade" }),
      prospectId: int("prospectId").notNull(),
      documentType: varchar("documentType", { length: 200 }).notNull(),
      fileName: varchar("fileName", { length: 255 }).notNull(),
      fileUrl: text("fileUrl").notNull(),
      fileKey: varchar("fileKey", { length: 500 }).notNull(),
      mimeType: varchar("mimeType", { length: 100 }),
      fileSize: int("fileSize"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    relanceHistory = mysqlTable("relance_history", {
      id: int("id").autoincrement().primaryKey(),
      prospectId: int("prospectId").notNull().references(() => prospects.id, { onDelete: "cascade" }),
      type: varchar("type", { length: 64 }).notNull(),
      // "telephone", "email", "sms", "courrier"
      motif: varchar("motif", { length: 200 }),
      // "documents_manquants", "financement", "relance_standard", "mise_a_jour_dossier"
      notes: text("notes"),
      resultat: varchar("resultat", { length: 64 }),
      // "repondu", "pas_repondu", "messagerie", "rappeler"
      rdvStatut: varchar("rdvStatut", { length: 32 }).default("prevu"),
      // "prevu" | "effectue" | "annule" | "archive"
      auteur: varchar("auteur", { length: 128 }),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    activityLog = mysqlTable("activity_log", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId"),
      userName: varchar("userName", { length: 128 }),
      action: varchar("action", { length: 64 }).notNull(),
      // "create", "update", "delete", "login", "logout"
      module: varchar("module", { length: 64 }).notNull(),
      // "prospects", "stagiaires", "sessions", "factures", "organisme", "utilisateurs"
      entityId: int("entityId"),
      entityLabel: varchar("entityLabel", { length: 256 }),
      details: text("details"),
      ipAddress: varchar("ipAddress", { length: 64 }),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    rdvNotifications = mysqlTable("rdv_notifications", {
      id: int("id").autoincrement().primaryKey(),
      relanceId: int("relanceId").notNull().references(() => relanceHistory.id, { onDelete: "cascade" }),
      prospectId: int("prospectId").notNull().references(() => prospects.id, { onDelete: "cascade" }),
      type: varchar("type", { length: 32 }).notNull(),
      // "email", "sms"
      status: varchar("status", { length: 32 }).notNull().default("pending"),
      // "pending", "sent", "failed", "cancelled"
      scheduledFor: timestamp("scheduledFor").notNull(),
      // When the notification should be sent (24h before RDV)
      sentAt: timestamp("sentAt"),
      // When it was actually sent
      errorMessage: text("errorMessage"),
      // Error details if failed
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    rdvStagiaires = mysqlTable("rdv_stagiaires", {
      id: int("id").autoincrement().primaryKey(),
      stagiaireId: int("stagiaireId").notNull().references(() => stagiaires.id, { onDelete: "cascade" }),
      date: varchar("date", { length: 20 }).notNull(),
      // "YYYY-MM-DD"
      heure: varchar("heure", { length: 10 }),
      // "HH:MM"
      type: varchar("type", { length: 64 }).notNull().default("telephone"),
      // "telephone", "email", "presentiel"
      notes: text("notes"),
      statut: varchar("statut", { length: 32 }).notNull().default("prevu"),
      // "prevu" | "effectue" | "annule"
      auteur: varchar("auteur", { length: 128 }),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    documentNumerotation = mysqlTable("document_numerotation", {
      id: int("id").autoincrement().primaryKey(),
      prefix: varchar("prefix", { length: 16 }).notNull(),
      // "CTR", "CONV", "ENT", "ATF", "PROG", "RI", "FAC", "DEV"
      annee: int("annee").notNull(),
      // 2026
      compteur: int("compteur").notNull().default(0),
      // dernier numéro utilisé
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    }, (t2) => ({
      uniqPrefixAnnee: { columns: [t2.prefix, t2.annee] }
    }));
  }
});

// server/_core/env.ts
var ENV;
var init_env = __esm({
  "server/_core/env.ts"() {
    "use strict";
    ENV = {
      appId: process.env.VITE_APP_ID ?? "",
      cookieSecret: process.env.JWT_SECRET ?? "",
      databaseUrl: process.env.DATABASE_URL ?? "",
      oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
      ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
      isProduction: process.env.NODE_ENV === "production",
      forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
      forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
    };
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  addActivityLog: () => addActivityLog,
  addIaConversation: () => addIaConversation,
  addProspectDocument: () => addProspectDocument,
  addRelance: () => addRelance,
  archiveEntity: () => archiveEntity,
  clearIaConversations: () => clearIaConversations,
  countActivityLogs: () => countActivityLogs,
  countInscriptionsBySession: () => countInscriptionsBySession,
  countUsers: () => countUsers,
  createCreneauTheorique: () => createCreneauTheorique,
  createCreneauxPratiquesBatch: () => createCreneauxPratiquesBatch,
  createCreneauxTheoriquesBatch: () => createCreneauxTheoriquesBatch,
  createDocument: () => createDocument,
  createDocumentTemplate: () => createDocumentTemplate,
  createDossierLink: () => createDossierLink,
  createFacture: () => createFacture,
  createFormateur: () => createFormateur,
  createFormation: () => createFormation,
  createGeneratedDocument: () => createGeneratedDocument,
  createLocalUser: () => createLocalUser,
  createPaiement: () => createPaiement,
  createPartenaire: () => createPartenaire,
  createPlanningPratique: () => createPlanningPratique,
  createPlanningTheorique: () => createPlanningTheorique,
  createProgramme: () => createProgramme,
  createProspect: () => createProspect,
  createQuestion: () => createQuestion,
  createRdvNotification: () => createRdvNotification,
  createRdvStagiaire: () => createRdvStagiaire,
  createSession: () => createSession,
  createSousFiche: () => createSousFiche,
  createStagiaire: () => createStagiaire,
  deleteCreneauxByPlanning: () => deleteCreneauxByPlanning,
  deleteCreneauxByPlanningPratique: () => deleteCreneauxByPlanningPratique,
  deleteDocumentTemplate: () => deleteDocumentTemplate,
  deleteFacture: () => deleteFacture,
  deleteFormateur: () => deleteFormateur,
  deleteFormation: () => deleteFormation,
  deleteGeneratedDocument: () => deleteGeneratedDocument,
  deleteIaMemory: () => deleteIaMemory,
  deletePaiement: () => deletePaiement,
  deletePartenaire: () => deletePartenaire,
  deletePermanently: () => deletePermanently,
  deletePlanningPratique: () => deletePlanningPratique,
  deletePlanningTheorique: () => deletePlanningTheorique,
  deleteProgramme: () => deleteProgramme,
  deleteProspect: () => deleteProspect,
  deleteQuestion: () => deleteQuestion,
  deleteRdvStagiaire: () => deleteRdvStagiaire,
  deleteSession: () => deleteSession,
  deleteStagiaire: () => deleteStagiaire,
  deleteUser: () => deleteUser,
  desinscrireStagiaire: () => desinscrireStagiaire,
  findInscriptionForStagiaireAndSession: () => findInscriptionForStagiaireAndSession,
  getCreneauxByPlanning: () => getCreneauxByPlanning,
  getCreneauxPratiquesByPlanning: () => getCreneauxPratiquesByPlanning,
  getDashboardStats: () => getDashboardStats,
  getDb: () => getDb,
  getDocumentTemplate: () => getDocumentTemplate,
  getDocumentTemplateBySlug: () => getDocumentTemplateBySlug,
  getDocuments: () => getDocuments,
  getDocumentsByProspect: () => getDocumentsByProspect,
  getDossierLinkByToken: () => getDossierLinkByToken,
  getDossierLinksByProspect: () => getDossierLinksByProspect,
  getFactureById: () => getFactureById,
  getFactureStats: () => getFactureStats,
  getFormationById: () => getFormationById,
  getFormationsCatalogue: () => getFormationsCatalogue,
  getGeneratedDocument: () => getGeneratedDocument,
  getIaMemoryByCategorie: () => getIaMemoryByCategorie,
  getInscriptionById: () => getInscriptionById,
  getNextDocumentNumero: () => getNextDocumentNumero,
  getNextNumeroContrat: () => getNextNumeroContrat,
  getNextNumeroFacture: () => getNextNumeroFacture,
  getNotificationsForProspect: () => getNotificationsForProspect,
  getOrganismeSettings: () => getOrganismeSettings,
  getPartenaireById: () => getPartenaireById,
  getPendingRdvNotifications: () => getPendingRdvNotifications,
  getPlanningPratiqueById: () => getPlanningPratiqueById,
  getPlanningTheoriqueById: () => getPlanningTheoriqueById,
  getPreferencesUtilisateur: () => getPreferencesUtilisateur,
  getProgrammesBySession: () => getProgrammesBySession,
  getProspectById: () => getProspectById,
  getProspectDocuments: () => getProspectDocuments,
  getProspectsParStatut: () => getProspectsParStatut,
  getProspectsSansRelance: () => getProspectsSansRelance,
  getQuestionsByProgramme: () => getQuestionsByProgramme,
  getRdvNotificationByRelanceId: () => getRdvNotificationByRelanceId,
  getRecentActivity: () => getRecentActivity,
  getRelancesAujourdhui: () => getRelancesAujourdhui,
  getRendezVousSemaine: () => getRendezVousSemaine,
  getSessionById: () => getSessionById,
  getSessionFlyer: () => getSessionFlyer,
  getSessionsByStagiaire: () => getSessionsByStagiaire,
  getSessionsParSemaine: () => getSessionsParSemaine,
  getSmsConfig: () => getSmsConfig,
  getSmtpConfig: () => getSmtpConfig,
  getSousFiches: () => getSousFiches,
  getSousFichesByStagiaire: () => getSousFichesByStagiaire,
  getStagiaireById: () => getStagiaireById,
  getStagiairesParFinancement: () => getStagiairesParFinancement,
  getUpcomingRdvWithoutNotification: () => getUpcomingRdvWithoutNotification,
  getUserByEmail: () => getUserByEmail,
  getUserById: () => getUserById,
  getUserByOpenId: () => getUserByOpenId,
  inscrireStagiaire: () => inscrireStagiaire,
  listActivityLogs: () => listActivityLogs,
  listActivityLogsByModule: () => listActivityLogsByModule,
  listAllUsers: () => listAllUsers,
  listArchived: () => listArchived,
  listDocumentTemplates: () => listDocumentTemplates,
  listFactures: () => listFactures,
  listFormateurs: () => listFormateurs,
  listGeneratedDocuments: () => listGeneratedDocuments,
  listIaConversations: () => listIaConversations,
  listIaMemory: () => listIaMemory,
  listInscriptionsBySession: () => listInscriptionsBySession,
  listInscriptionsByStagiaire: () => listInscriptionsByStagiaire,
  listPaiements: () => listPaiements,
  listPaiementsByStagiaire: () => listPaiementsByStagiaire,
  listPartenaires: () => listPartenaires,
  listPlanningsPratiques: () => listPlanningsPratiques,
  listPlanningsTheoriques: () => listPlanningsTheoriques,
  listProspects: () => listProspects,
  listRdvByStagiaire: () => listRdvByStagiaire,
  listRdvStagiairesWeek: () => listRdvStagiairesWeek,
  listRelancesByProspect: () => listRelancesByProspect,
  listSessions: () => listSessions,
  listSessionsDisponibles: () => listSessionsDisponibles,
  listStagiaires: () => listStagiaires,
  markDossierCompleted: () => markDossierCompleted,
  restoreEntity: () => restoreEntity,
  sumPaiementsByStagiaire: () => sumPaiementsByStagiaire,
  updateCreneauPratique: () => updateCreneauPratique,
  updateDocumentStatut: () => updateDocumentStatut,
  updateDocumentTemplate: () => updateDocumentTemplate,
  updateFacturePdfUrl: () => updateFacturePdfUrl,
  updateFactureStatut: () => updateFactureStatut,
  updateFormateur: () => updateFormateur,
  updateFormation: () => updateFormation,
  updatePaiement: () => updatePaiement,
  updatePartenaire: () => updatePartenaire,
  updatePlanningPratique: () => updatePlanningPratique,
  updatePlanningTheorique: () => updatePlanningTheorique,
  updatePresence: () => updatePresence,
  updateProgramme: () => updateProgramme,
  updateProspect: () => updateProspect,
  updateQuestion: () => updateQuestion,
  updateRdvNotificationStatus: () => updateRdvNotificationStatus,
  updateRdvStagiaire: () => updateRdvStagiaire,
  updateSession: () => updateSession,
  updateSessionFlyer: () => updateSessionFlyer,
  updateStagiaire: () => updateStagiaire,
  updateUserAvatar: () => updateUserAvatar,
  updateUserFull: () => updateUserFull,
  updateUserPassword: () => updateUserPassword,
  updateUserProfile: () => updateUserProfile,
  updateUserRole: () => updateUserRole,
  upsertIaMemory: () => upsertIaMemory,
  upsertOrganismeSettings: () => upsertOrganismeSettings,
  upsertPreferencesUtilisateur: () => upsertPreferencesUtilisateur,
  upsertSmsConfig: () => upsertSmsConfig,
  upsertSmtpConfig: () => upsertSmtpConfig,
  upsertUser: () => upsertUser
});
import { eq, desc, like, or, and, isNull, isNotNull, sql, gte, lt, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}
async function upsertUser(user) {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = { openId: user.openId };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) values.lastSignedIn = /* @__PURE__ */ new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function listProspects(search) {
  const db = await getDb();
  if (!db) return [];
  const notArchived = isNull(prospects.archivedAt);
  if (search && search.trim()) {
    const term = `%${search.trim().toLowerCase()}%`;
    return db.select().from(prospects).where(and(notArchived, or(
      like(sql`LOWER(${prospects.nom})`, term),
      like(sql`LOWER(${prospects.prenom})`, term),
      like(prospects.phone, term),
      like(sql`LOWER(${prospects.email})`, term)
    ))).orderBy(desc(prospects.createdAt));
  }
  return db.select().from(prospects).where(notArchived).orderBy(desc(prospects.createdAt));
}
async function createProspect(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(prospects).values(data);
  return { id: Number(result[0].insertId) };
}
async function updateProspect(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(prospects).set(data).where(eq(prospects.id, id));
}
async function deleteProspect(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(prospects).where(eq(prospects.id, id));
}
async function getProspectById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(prospects).where(eq(prospects.id, id)).limit(1);
  return result[0];
}
async function listStagiaires(search) {
  const db = await getDb();
  if (!db) return [];
  const notArchived = isNull(stagiaires.archivedAt);
  if (search && search.trim()) {
    const term = `%${search.trim().toLowerCase()}%`;
    return db.select().from(stagiaires).where(and(notArchived, or(
      like(sql`LOWER(${stagiaires.nom})`, term),
      like(sql`LOWER(${stagiaires.prenom})`, term),
      like(stagiaires.phone, term),
      like(sql`LOWER(${stagiaires.email})`, term)
    ))).orderBy(desc(stagiaires.createdAt));
  }
  return db.select().from(stagiaires).where(notArchived).orderBy(desc(stagiaires.createdAt));
}
async function createStagiaire(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(stagiaires).values(data);
  return { id: Number(result[0].insertId) };
}
async function updateStagiaire(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(stagiaires).set(data).where(eq(stagiaires.id, id));
}
async function deleteStagiaire(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(stagiaires).where(eq(stagiaires.id, id));
}
async function getStagiaireById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(stagiaires).where(eq(stagiaires.id, id)).limit(1);
  return result[0];
}
async function listPaiementsByStagiaire(stagiaireId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paiementsStagiaires).where(eq(paiementsStagiaires.stagiaireId, stagiaireId)).orderBy(desc(paiementsStagiaires.createdAt));
}
async function createPaiement(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(paiementsStagiaires).values(data);
  return { id: Number(result[0].insertId) };
}
async function updatePaiement(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(paiementsStagiaires).set(data).where(eq(paiementsStagiaires.id, id));
  return { success: true };
}
async function deletePaiement(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(paiementsStagiaires).where(eq(paiementsStagiaires.id, id));
  return { success: true };
}
async function sumPaiementsByStagiaire(stagiaireId) {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select().from(paiementsStagiaires).where(eq(paiementsStagiaires.stagiaireId, stagiaireId));
  return rows.reduce((sum, r) => sum + Number(r.montant), 0);
}
async function listPaiements(options) {
  const db = await getDb();
  if (!db) return [];
  if (options.inscriptionSessionId) {
    return db.select().from(paiementsStagiaires).where(eq(paiementsStagiaires.inscriptionSessionId, options.inscriptionSessionId)).orderBy(desc(paiementsStagiaires.createdAt));
  }
  if (options.stagiaireId) {
    return listPaiementsByStagiaire(options.stagiaireId);
  }
  return [];
}
async function getDashboardStats(period = "month") {
  const db = await getDb();
  if (!db) return {
    totalProspects: 0,
    prospectsActifs: 0,
    totalStagiaires: 0,
    cmaValides: 0,
    cmaEnAttente: 0,
    caEncaisse: 0,
    caTotal: 0,
    nouveauxProspectsMois: 0,
    nouveauxStagiairesMois: 0,
    period
  };
  const [allProspects, allStagiaires, allPaiements] = await Promise.all([
    db.select().from(prospects).orderBy(desc(prospects.createdAt)),
    db.select().from(stagiaires).orderBy(desc(stagiaires.createdAt)),
    db.select().from(paiementsStagiaires)
  ]);
  const now = /* @__PURE__ */ new Date();
  let periodStart;
  if (period === "day") {
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  } else if (period === "week") {
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
  } else {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  }
  const prospectsActifs = allProspects.filter(
    (p) => !["Inscrit", "Perdu", "Archiv\xE9"].includes(p.statut)
  ).length;
  const cmaValides = allStagiaires.filter((s) => s.statutCMA === "Valid\xE9 CMA").length;
  const cmaEnAttente = allStagiaires.filter(
    (s) => ["En attente", "Pay\xE9 traitement", "Dossier complexe"].includes(s.statutCMA ?? "")
  ).length;
  const periodPaiements = allPaiements.filter((p) => new Date(p.createdAt) >= periodStart);
  const caEncaisse = periodPaiements.reduce((sum, p) => sum + Number(p.montant), 0);
  const caTotal = allStagiaires.reduce((sum, s) => sum + Number(s.montantTotal ?? 0), 0);
  const nouveauxProspectsMois = allProspects.filter(
    (p) => new Date(p.createdAt) >= periodStart
  ).length;
  const nouveauxStagiairesMois = allStagiaires.filter(
    (s) => new Date(s.createdAt) >= periodStart
  ).length;
  return {
    totalProspects: allProspects.length,
    prospectsActifs,
    totalStagiaires: allStagiaires.length,
    cmaValides,
    cmaEnAttente,
    caEncaisse,
    caTotal,
    nouveauxProspectsMois,
    nouveauxStagiairesMois,
    period
  };
}
async function getRecentActivity(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  const [recentProspects, recentStagiaires] = await Promise.all([
    db.select().from(prospects).orderBy(desc(prospects.createdAt)).limit(limit),
    db.select().from(stagiaires).orderBy(desc(stagiaires.createdAt)).limit(limit)
  ]);
  const activities = [
    ...recentProspects.map((p) => ({
      id: p.id,
      type: "prospect",
      name: `${p.prenom ?? ""} ${p.nom}`.trim(),
      detail: p.source,
      statut: p.statut,
      date: p.createdAt
    })),
    ...recentStagiaires.map((s) => ({
      id: s.id,
      type: "stagiaire",
      name: `${s.prenom ?? ""} ${s.nom}`.trim(),
      detail: s.financement,
      statut: s.statutCMA ?? "Non initi\xE9",
      date: s.createdAt
    }))
  ];
  return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit);
}
async function getProspectsParStatut() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(prospects);
  const counts = {};
  for (const p of rows) {
    counts[p.statut] = (counts[p.statut] ?? 0) + 1;
  }
  return Object.entries(counts).map(([statut, count]) => ({ statut, count }));
}
async function getStagiairesParFinancement() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(stagiaires);
  const counts = {};
  for (const s of rows) {
    const f = s.financement ?? "\u2014";
    counts[f] = (counts[f] ?? 0) + 1;
  }
  return Object.entries(counts).map(([financement, count]) => ({ financement, count }));
}
async function getProspectsSansRelance() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(prospects).where(eq(prospects.relance, "Aujourd'hui")).orderBy(desc(prospects.createdAt)).limit(5);
  return rows.map((p) => ({
    id: p.id,
    name: `${p.prenom ?? ""} ${p.nom}`.trim(),
    phone: p.phone,
    statut: p.statut
  }));
}
async function getSessionsParSemaine() {
  const db = await getDb();
  if (!db) return [];
  const allSessions = await db.select().from(sessions).where(isNull(sessions.archivedAt));
  const weekCounts = {};
  for (const s of allSessions) {
    const d = new Date(s.dateDebut);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    const weekKey = monday.toISOString().slice(0, 10);
    weekCounts[weekKey] = (weekCounts[weekKey] ?? 0) + 1;
  }
  return Object.entries(weekCounts).sort(([a], [b]) => a.localeCompare(b)).slice(-8).map(([week, count]) => {
    const d = new Date(week);
    const label = `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}`;
    return { week, label, count };
  });
}
async function getRendezVousSemaine() {
  const db = await getDb();
  if (!db) return { sessions: [], rdvProspects: [] };
  const now = /* @__PURE__ */ new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  const mondayStr = monday.toISOString().slice(0, 10);
  const sundayStr = sunday.toISOString().slice(0, 10);
  const allSessions = await db.select().from(sessions).where(isNull(sessions.archivedAt)).orderBy(sessions.dateDebut);
  const sessionList = allSessions.filter((s) => s.dateDebut <= sundayStr && s.dateFin >= mondayStr).slice(0, 5).map((s) => ({
    id: s.id,
    titre: s.titre,
    typeFormation: s.typeFormation,
    dateDebut: s.dateDebut,
    dateFin: s.dateFin,
    heureDebut: s.heureDebut,
    lieu: s.lieu,
    statut: s.statut
  }));
  const allRdv = await db.select({
    id: relanceHistory.id,
    prospectId: relanceHistory.prospectId,
    notes: relanceHistory.notes,
    resultat: relanceHistory.resultat,
    rdvStatut: relanceHistory.rdvStatut,
    createdAt: relanceHistory.createdAt,
    prospectNom: prospects.nom,
    prospectPrenom: prospects.prenom,
    prospectPhone: prospects.phone
  }).from(relanceHistory).innerJoin(prospects, eq(relanceHistory.prospectId, prospects.id)).where(eq(relanceHistory.motif, "rdv_prevu")).orderBy(relanceHistory.createdAt);
  const rdvProspects = allRdv.filter((r) => {
    if (r.rdvStatut === "archive") return false;
    const isoM = r.notes?.match(/DATE_ISO:\s*(\d{4}-\d{2}-\d{2})/);
    if (isoM) return isoM[1] >= mondayStr && isoM[1] <= sundayStr;
    const legacyM = r.notes?.match(/Date:\s*(\d{4}-\d{2}-\d{2})/);
    if (legacyM) return legacyM[1] >= mondayStr && legacyM[1] <= sundayStr;
    return false;
  }).map((r) => {
    const isoM = r.notes?.match(/DATE_ISO:\s*(\d{4}-\d{2}-\d{2})/);
    const legacyM = r.notes?.match(/Date:\s*(\d{4}-\d{2}-\d{2})/);
    const dateM = isoM || legacyM;
    const heureM = r.notes?.match(/(?:Heure|à):\s*(\d{2}:\d{2})/) || r.notes?.match(/à\s+(\d{2}:\d{2})/);
    const typeM = r.notes?.match(/Type\s*:\s*([^\n]+)/);
    return {
      id: r.id,
      prospectId: r.prospectId,
      prospectNom: `${r.prospectPrenom || ""} ${r.prospectNom}`.trim(),
      date: dateM?.[1] || "",
      heure: heureM?.[1] || "",
      type: typeM?.[1]?.trim() || "Pr\xE9sentiel",
      statut: r.resultat || "Programm\xE9"
    };
  });
  return { sessions: sessionList, rdvProspects };
}
async function listSessions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sessions).where(isNull(sessions.archivedAt)).orderBy(desc(sessions.dateDebut));
}
async function createSession(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sessions).values(data);
  return { id: Number(result[0].insertId) };
}
async function updateSession(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sessions).set(data).where(eq(sessions.id, id));
}
async function deleteSession(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(sessions).where(eq(sessions.id, id));
}
async function getSessionById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
  return result[0];
}
async function getInscriptionById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const rows = await db.select({
    inscription: inscriptionsSessions,
    stagiaire: stagiaires,
    session: sessions
  }).from(inscriptionsSessions).innerJoin(stagiaires, eq(inscriptionsSessions.stagiaireId, stagiaires.id)).innerJoin(sessions, eq(inscriptionsSessions.sessionId, sessions.id)).where(eq(inscriptionsSessions.id, id)).limit(1);
  return rows[0];
}
async function listInscriptionsBySession(sessionId) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inscription: inscriptionsSessions,
    stagiaire: stagiaires
  }).from(inscriptionsSessions).innerJoin(stagiaires, eq(inscriptionsSessions.stagiaireId, stagiaires.id)).where(eq(inscriptionsSessions.sessionId, sessionId));
}
async function listInscriptionsByStagiaire(stagiaireId) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inscription: inscriptionsSessions,
    session: sessions
  }).from(inscriptionsSessions).innerJoin(sessions, eq(inscriptionsSessions.sessionId, sessions.id)).where(eq(inscriptionsSessions.stagiaireId, stagiaireId)).orderBy(desc(sessions.dateDebut));
}
async function inscrireStagiaire(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(inscriptionsSessions).values(data);
  return { id: Number(result[0].insertId) };
}
async function updatePresence(id, present, statutPresence) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(inscriptionsSessions).set({ present, statutPresence }).where(eq(inscriptionsSessions.id, id));
}
async function desinscrireStagiaire(inscriptionId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(inscriptionsSessions).where(eq(inscriptionsSessions.id, inscriptionId));
}
async function countInscriptionsBySession(sessionId) {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select().from(inscriptionsSessions).where(eq(inscriptionsSessions.sessionId, sessionId));
  return rows.length;
}
async function getSessionsByStagiaire(stagiaireId) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inscription: inscriptionsSessions,
    session: sessions
  }).from(inscriptionsSessions).innerJoin(sessions, eq(inscriptionsSessions.sessionId, sessions.id)).where(eq(inscriptionsSessions.stagiaireId, stagiaireId)).orderBy(desc(sessions.dateDebut));
}
async function findInscriptionForStagiaireAndSession(stagiaireId, sessionId) {
  const db = await getDb();
  if (!db) return void 0;
  const rows = await db.select().from(inscriptionsSessions).where(and(
    eq(inscriptionsSessions.stagiaireId, stagiaireId),
    eq(inscriptionsSessions.sessionId, sessionId)
  )).limit(1);
  return rows[0];
}
async function listSessionsDisponibles(stagiaireId) {
  const db = await getDb();
  if (!db) return [];
  const inscriptions = await db.select({ sessionId: inscriptionsSessions.sessionId }).from(inscriptionsSessions).where(eq(inscriptionsSessions.stagiaireId, stagiaireId));
  const inscritIds = inscriptions.map((i) => i.sessionId);
  const toutes = await db.select().from(sessions).orderBy(desc(sessions.dateDebut));
  return toutes.filter((s) => !inscritIds.includes(s.id));
}
async function listFactures() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(factures).where(isNull(factures.archivedAt)).orderBy(desc(factures.createdAt));
}
async function getFactureById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(factures).where(eq(factures.id, id)).limit(1);
  return result[0];
}
async function createFacture(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(factures).values(data);
  return { id: Number(result[0].insertId) };
}
async function updateFactureStatut(id, statut) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(factures).set({ statut }).where(eq(factures.id, id));
}
async function updateFacturePdfUrl(id, pdfUrl) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(factures).set({ pdfUrl }).where(eq(factures.id, id));
}
async function deleteFacture(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(factures).where(eq(factures.id, id));
}
async function getNextNumeroFacture(type) {
  const db = await getDb();
  const prefix = type === "facture" ? "FAC" : "DEV";
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  if (!db) return `${prefix}-${year}-001`;
  const rows = await db.select({ numero: factures.numero }).from(factures).where(eq(factures.type, type)).orderBy(desc(factures.numero));
  const matching = rows.map((r) => r.numero).filter((n) => n.startsWith(`${prefix}-${year}-`)).map((n) => parseInt(n.split("-")[2] || "0", 10)).filter((n) => !isNaN(n));
  const lastNum = matching.length > 0 ? Math.max(...matching) : 0;
  return `${prefix}-${year}-${String(lastNum + 1).padStart(3, "0")}`;
}
async function getNextDocumentNumero(prefix) {
  const db = await getDb();
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  if (!db) return `${prefix}-${year}-0001`;
  await db.execute(sql`
    INSERT INTO document_numerotation (prefix, annee, compteur)
    VALUES (${prefix}, ${year}, 1)
    ON DUPLICATE KEY UPDATE compteur = compteur + 1
  `);
  const rows = await db.select({ compteur: documentNumerotation.compteur }).from(documentNumerotation).where(and(eq(documentNumerotation.prefix, prefix), eq(documentNumerotation.annee, year))).limit(1);
  const num = rows[0]?.compteur ?? 1;
  return `${prefix}-${year}-${String(num).padStart(4, "0")}`;
}
async function getNextNumeroContrat() {
  const db = await getDb();
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  if (!db) return `CONT-${year}-001`;
  const rows = await db.select({ contratNumero: documents.contratNumero }).from(documents).where(eq(documents.type, "contrat")).orderBy(desc(documents.createdAt)).limit(1);
  if (rows.length === 0 || !rows[0].contratNumero) return `CONT-${year}-001`;
  const last = rows[0].contratNumero;
  const parts = last.split("-");
  const lastNum = parseInt(parts[parts.length - 1] || "0", 10);
  return `CONT-${year}-${String(lastNum + 1).padStart(3, "0")}`;
}
async function getFactureStats() {
  const db = await getDb();
  if (!db) return { totalFacture: 0, totalEncaisse: 0, totalEnAttente: 0, totalEnRetard: 0 };
  const rows = await db.select().from(factures);
  const today2 = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  return {
    totalFacture: rows.reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
    totalEncaisse: rows.filter((f) => f.statut === "Pay\xE9").reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
    totalEnAttente: rows.filter((f) => f.statut === "Envoy\xE9").reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
    totalEnRetard: rows.filter((f) => f.statut === "Envoy\xE9" && f.dateEcheance && f.dateEcheance < today2).reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0)
  };
}
async function getOrganismeSettings() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(organismeSettings).limit(1);
  return result[0] ?? null;
}
async function upsertOrganismeSettings(data) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(organismeSettings).limit(1);
  if (existing.length > 0) {
    await db.update(organismeSettings).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(organismeSettings.id, existing[0].id));
  } else {
    await db.insert(organismeSettings).values({ ...data });
  }
}
async function getDocuments(filters) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (filters?.inscriptionSessionId) conditions.push(eq(documents.inscriptionSessionId, filters.inscriptionSessionId));
  if (filters?.stagiaireId) conditions.push(eq(documents.stagiaireId, filters.stagiaireId));
  if (filters?.sessionId) conditions.push(eq(documents.sessionId, filters.sessionId));
  if (filters?.type) conditions.push(eq(documents.type, filters.type));
  const query = db.select().from(documents).orderBy(desc(documents.createdAt));
  return conditions.length > 0 ? query.where(and(...conditions)) : query;
}
async function createDocument(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(documents).values(data);
  return result;
}
async function updateDocumentStatut(id, statut) {
  const db = await getDb();
  if (!db) return;
  await db.update(documents).set({ statut, updatedAt: /* @__PURE__ */ new Date() }).where(eq(documents.id, id));
}
async function getProgrammesBySession(sessionId) {
  const db = await getDb();
  if (!db) return [];
  if (sessionId === 0) {
    return db.select().from(programmesSessions).orderBy(desc(programmesSessions.createdAt));
  }
  return db.select().from(programmesSessions).where(eq(programmesSessions.sessionId, sessionId));
}
async function createProgramme(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(programmesSessions).values(data);
  return result;
}
async function updateProgramme(id, data) {
  const db = await getDb();
  if (!db) return;
  await db.update(programmesSessions).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(programmesSessions.id, id));
}
async function deleteProgramme(id) {
  const db = await getDb();
  if (!db) return;
  await db.delete(programmesSessions).where(eq(programmesSessions.id, id));
}
async function getQuestionsByProgramme(programmeId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(questionsQcm).where(eq(questionsQcm.programmeId, programmeId));
}
async function createQuestion(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(questionsQcm).values(data);
  return result;
}
async function updateQuestion(id, data) {
  const db = await getDb();
  if (!db) return;
  await db.update(questionsQcm).set(data).where(eq(questionsQcm.id, id));
}
async function deleteQuestion(id) {
  const db = await getDb();
  if (!db) return;
  await db.delete(questionsQcm).where(eq(questionsQcm.id, id));
}
async function getSousFichesByStagiaire(stagiaireId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sousFichesStagiaires).where(eq(sousFichesStagiaires.stagiaireId, stagiaireId)).orderBy(desc(sousFichesStagiaires.passedAt));
}
async function createSousFiche(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(sousFichesStagiaires).values(data);
  return result;
}
async function getSousFiches(options) {
  const db = await getDb();
  if (!db) return [];
  if (options.inscriptionSessionId) {
    return db.select().from(sousFichesStagiaires).where(eq(sousFichesStagiaires.inscriptionSessionId, options.inscriptionSessionId)).orderBy(desc(sousFichesStagiaires.passedAt));
  }
  if (options.stagiaireId) {
    return getSousFichesByStagiaire(options.stagiaireId);
  }
  return [];
}
async function getFormationsCatalogue(opts) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(formationsCatalogue).where(isNull(formationsCatalogue.archivedAt)).orderBy(desc(formationsCatalogue.createdAt));
  if (opts?.actifOnly) return rows.filter((r) => r.actif);
  return rows;
}
async function getFormationById(id) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(formationsCatalogue).where(eq(formationsCatalogue.id, id)).limit(1);
  return rows[0] ?? null;
}
async function createFormation(data) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(formationsCatalogue).values({
    nom: data.nom,
    type: data.type,
    dureeHeures: data.dureeHeures,
    prixHT: data.prixHT,
    description: data.description ?? null,
    prerequis: data.prerequis ?? null,
    modalite: data.modalite ?? "presentiel",
    objectifs: data.objectifs ?? null,
    certificationVisee: data.certificationVisee ?? null,
    actif: true
  });
}
async function updateFormation(id, data) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(formationsCatalogue).set(data).where(eq(formationsCatalogue.id, id));
}
async function deleteFormation(id) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(formationsCatalogue).where(eq(formationsCatalogue.id, id));
}
async function listPartenaires(filters) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [isNull(partenaires.archivedAt)];
  if (filters?.actifOnly) conditions.push(eq(partenaires.actif, true));
  if (filters?.categorie) conditions.push(eq(partenaires.categorie, filters.categorie));
  if (filters?.search) {
    const term = `%${filters.search.trim()}%`;
    const searchCond = or(like(partenaires.nom, term), like(partenaires.ville, term), like(partenaires.specialite, term));
    if (searchCond) conditions.push(searchCond);
  }
  return db.select().from(partenaires).where(and(...conditions)).orderBy(desc(partenaires.createdAt));
}
async function createPartenaire(data) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(partenaires).values(data);
  return { id: Number(result[0].insertId) };
}
async function updatePartenaire(id, data) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(partenaires).set(data).where(eq(partenaires.id, id));
}
async function deletePartenaire(id) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(partenaires).where(eq(partenaires.id, id));
}
async function getPartenaireById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(partenaires).where(eq(partenaires.id, id)).limit(1);
  return result[0];
}
async function archiveEntity(entity, id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const table = ENTITY_TABLE_MAP[entity];
  await db.update(table).set({ archivedAt: /* @__PURE__ */ new Date() }).where(eq(table.id, id));
}
async function restoreEntity(entity, id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const table = ENTITY_TABLE_MAP[entity];
  await db.update(table).set({ archivedAt: null }).where(eq(table.id, id));
}
async function deletePermanently(entity, id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const table = ENTITY_TABLE_MAP[entity];
  await db.delete(table).where(eq(table.id, id));
}
async function listArchived() {
  const db = await getDb();
  if (!db) return [];
  const results = [];
  const archivedProspects = await db.select().from(prospects).where(isNotNull(prospects.archivedAt));
  for (const p of archivedProspects) {
    results.push({
      entity: "prospect",
      id: p.id,
      label: `${p.prenom ?? ""} ${p.nom}`.trim(),
      detail: `Source: ${p.source} | Statut: ${p.statut}`,
      archivedAt: p.archivedAt
    });
  }
  const archivedStagiaires = await db.select().from(stagiaires).where(isNotNull(stagiaires.archivedAt));
  for (const s of archivedStagiaires) {
    results.push({
      entity: "stagiaire",
      id: s.id,
      label: `${s.prenom ?? ""} ${s.nom}`.trim(),
      detail: `Formation: ${s.formation ?? "\u2014"} | Financement: ${s.financement}`,
      archivedAt: s.archivedAt
    });
  }
  const archivedSessions = await db.select().from(sessions).where(isNotNull(sessions.archivedAt));
  for (const s of archivedSessions) {
    results.push({
      entity: "session",
      id: s.id,
      label: s.titre,
      detail: `${s.typeFormation} | ${s.dateDebut} \u2192 ${s.dateFin}`,
      archivedAt: s.archivedAt
    });
  }
  const archivedFactures = await db.select().from(factures).where(isNotNull(factures.archivedAt));
  for (const f of archivedFactures) {
    results.push({
      entity: "facture",
      id: f.id,
      label: `${f.numero} \u2014 ${f.nomClient}`,
      detail: `${f.type} | ${f.statut} | ${f.totalTTC} \u20AC TTC`,
      archivedAt: f.archivedAt
    });
  }
  const archivedPartenaires = await db.select().from(partenaires).where(isNotNull(partenaires.archivedAt));
  for (const p of archivedPartenaires) {
    results.push({
      entity: "partenaire",
      id: p.id,
      label: p.nom,
      detail: `${p.categorie} | ${p.ville ?? "\u2014"}`,
      archivedAt: p.archivedAt
    });
  }
  const archivedFormations = await db.select().from(formationsCatalogue).where(isNotNull(formationsCatalogue.archivedAt));
  for (const f of archivedFormations) {
    results.push({
      entity: "formation",
      id: f.id,
      label: f.nom,
      detail: `${f.type} | ${f.dureeHeures}h | ${f.prixHT} \u20AC HT`,
      archivedAt: f.archivedAt
    });
  }
  const archivedProgrammes = await db.select().from(programmesSessions).where(isNotNull(programmesSessions.archivedAt));
  for (const p of archivedProgrammes) {
    results.push({
      entity: "programme",
      id: p.id,
      label: p.titre,
      detail: `${p.typeFormation} | ${p.dureeHeures ?? 0}h`,
      archivedAt: p.archivedAt
    });
  }
  const archivedDocuments = await db.select().from(documents).where(isNotNull(documents.archivedAt));
  for (const d of archivedDocuments) {
    results.push({
      entity: "document",
      id: d.id,
      label: d.titre,
      detail: `${d.type} | ${d.statut}`,
      archivedAt: d.archivedAt
    });
  }
  return results.sort((a, b) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime());
}
async function listFormateurs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(formateurs).where(eq(formateurs.actif, true)).orderBy(formateurs.nom);
}
async function createFormateur(data) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(formateurs).values(data);
  return result.insertId;
}
async function updateFormateur(id, data) {
  const db = await getDb();
  if (!db) return;
  await db.update(formateurs).set(data).where(eq(formateurs.id, id));
}
async function deleteFormateur(id) {
  const db = await getDb();
  if (!db) return;
  await db.delete(formateurs).where(eq(formateurs.id, id));
}
async function listPlanningsTheoriques() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(planningsTheoriques).where(isNull(planningsTheoriques.archivedAt)).orderBy(desc(planningsTheoriques.dateDebut));
}
async function getPlanningTheoriqueById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(planningsTheoriques).where(eq(planningsTheoriques.id, id)).limit(1);
  return result[0];
}
async function createPlanningTheorique(data) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(planningsTheoriques).values(data);
  return result.insertId;
}
async function updatePlanningTheorique(id, data) {
  const db = await getDb();
  if (!db) return;
  await db.update(planningsTheoriques).set(data).where(eq(planningsTheoriques.id, id));
}
async function deletePlanningTheorique(id) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxTheoriques).where(eq(creneauxTheoriques.planningId, id));
  await db.delete(planningsTheoriques).where(eq(planningsTheoriques.id, id));
}
async function getCreneauxByPlanning(planningId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(creneauxTheoriques).where(eq(creneauxTheoriques.planningId, planningId)).orderBy(creneauxTheoriques.date);
}
async function createCreneauTheorique(data) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(creneauxTheoriques).values(data);
  return result.insertId;
}
async function createCreneauxTheoriquesBatch(data) {
  const db = await getDb();
  if (!db) return;
  if (data.length === 0) return;
  await db.insert(creneauxTheoriques).values(data);
}
async function deleteCreneauxByPlanning(planningId) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxTheoriques).where(eq(creneauxTheoriques.planningId, planningId));
}
async function listPlanningsPratiques() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(planningsPratiques).where(isNull(planningsPratiques.archivedAt)).orderBy(desc(planningsPratiques.createdAt));
}
async function getPlanningPratiqueById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(planningsPratiques).where(eq(planningsPratiques.id, id)).limit(1);
  return result[0];
}
async function createPlanningPratique(data) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(planningsPratiques).values(data);
  return result.insertId;
}
async function updatePlanningPratique(id, data) {
  const db = await getDb();
  if (!db) return;
  await db.update(planningsPratiques).set(data).where(eq(planningsPratiques.id, id));
}
async function deletePlanningPratique(id) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxPratiques).where(eq(creneauxPratiques.planningPratiqueId, id));
  await db.delete(planningsPratiques).where(eq(planningsPratiques.id, id));
}
async function getCreneauxPratiquesByPlanning(planningPratiqueId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(creneauxPratiques).where(eq(creneauxPratiques.planningPratiqueId, planningPratiqueId)).orderBy(creneauxPratiques.heureDebut);
}
async function createCreneauxPratiquesBatch(data) {
  const db = await getDb();
  if (!db) return;
  if (data.length === 0) return;
  await db.insert(creneauxPratiques).values(data);
}
async function updateCreneauPratique(id, data) {
  const db = await getDb();
  if (!db) return;
  await db.update(creneauxPratiques).set(data).where(eq(creneauxPratiques.id, id));
}
async function deleteCreneauxByPlanningPratique(planningPratiqueId) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxPratiques).where(eq(creneauxPratiques.planningPratiqueId, planningPratiqueId));
}
async function getSmtpConfig() {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(smtpConfig).limit(1);
  return rows[0] || null;
}
async function upsertSmtpConfig(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(smtpConfig).limit(1);
  if (existing.length === 0) {
    await db.insert(smtpConfig).values(data);
  } else {
    await db.update(smtpConfig).set(data).where(eq(smtpConfig.id, existing[0].id));
  }
  const updated = await db.select().from(smtpConfig).limit(1);
  return updated[0];
}
async function getSmsConfig() {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(smsConfig).limit(1);
  return rows[0] || null;
}
async function upsertSmsConfig(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(smsConfig).limit(1);
  if (existing.length === 0) {
    await db.insert(smsConfig).values(data);
  } else {
    await db.update(smsConfig).set(data).where(eq(smsConfig.id, existing[0].id));
  }
  const updated = await db.select().from(smsConfig).limit(1);
  return updated[0];
}
async function listAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: users.id,
    openId: users.openId,
    name: users.name,
    email: users.email,
    role: users.role,
    createdAt: users.createdAt,
    lastSignedIn: users.lastSignedIn,
    avatar: users.avatar,
    phone: users.phone,
    poste: users.poste
  }).from(users).orderBy(desc(users.createdAt));
}
async function countUsers() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql`count(*)` }).from(users);
  return result[0]?.count || 0;
}
async function updateUserRole(userId, role) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}
async function deleteUser(userId) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(users).where(eq(users.id, userId));
}
async function getUserById(userId) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return rows[0] || null;
}
async function updateUserProfile(userId, data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set(data).where(eq(users.id, userId));
}
async function updateUserAvatar(userId, avatarUrl) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set({ avatar: avatarUrl }).where(eq(users.id, userId));
}
async function getPreferencesUtilisateur(userId) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  return rows[0] || null;
}
async function upsertPreferencesUtilisateur(userId, data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  if (existing.length === 0) {
    await db.insert(preferencesUtilisateur).values({ ...data, userId });
  } else {
    await db.update(preferencesUtilisateur).set(data).where(eq(preferencesUtilisateur.userId, userId));
  }
  const updated = await db.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  return updated[0];
}
async function listIaMemory() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iaMemory).orderBy(desc(iaMemory.updatedAt));
}
async function getIaMemoryByCategorie(categorie) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iaMemory).where(eq(iaMemory.categorie, categorie));
}
async function upsertIaMemory(cle, contenu, categorie = "autre") {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(iaMemory).where(eq(iaMemory.cle, cle)).limit(1);
  if (existing.length === 0) {
    await db.insert(iaMemory).values({ cle, contenu, categorie });
  } else {
    await db.update(iaMemory).set({ contenu, categorie }).where(eq(iaMemory.cle, cle));
  }
  return db.select().from(iaMemory).where(eq(iaMemory.cle, cle)).limit(1).then((r) => r[0]);
}
async function deleteIaMemory(id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(iaMemory).where(eq(iaMemory.id, id));
}
async function listIaConversations(userId, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iaConversations).where(eq(iaConversations.userId, userId)).orderBy(desc(iaConversations.createdAt)).limit(limit);
}
async function addIaConversation(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(iaConversations).values(data);
}
async function clearIaConversations(userId) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(iaConversations).where(eq(iaConversations.userId, userId));
}
async function updateSessionFlyer(sessionId, flyerUrl) {
  const db = await getDb();
  await db.update(sessions).set({ flyerUrl }).where(eq(sessions.id, sessionId));
}
async function getSessionFlyer(sessionId) {
  const db = await getDb();
  const result = await db.select({ flyerUrl: sessions.flyerUrl }).from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  return result[0]?.flyerUrl ?? null;
}
async function createDossierLink(data) {
  const db = await getDb();
  const result = await db.insert(prospectDossierLinks).values(data);
  return result[0].insertId;
}
async function getDossierLinkByToken(token) {
  const db = await getDb();
  const rows = await db.select().from(prospectDossierLinks).where(eq(prospectDossierLinks.token, token)).limit(1);
  return rows[0] ?? null;
}
async function getDossierLinksByProspect(prospectId) {
  const db = await getDb();
  return db.select().from(prospectDossierLinks).where(eq(prospectDossierLinks.prospectId, prospectId)).orderBy(desc(prospectDossierLinks.createdAt));
}
async function markDossierCompleted(dossierId) {
  const db = await getDb();
  await db.update(prospectDossierLinks).set({ completedAt: /* @__PURE__ */ new Date() }).where(eq(prospectDossierLinks.id, dossierId));
}
async function addProspectDocument(data) {
  const db = await getDb();
  const result = await db.insert(prospectDocuments).values(data);
  return result[0].insertId;
}
async function getProspectDocuments(dossierId) {
  const db = await getDb();
  return db.select().from(prospectDocuments).where(eq(prospectDocuments.dossierId, dossierId)).orderBy(prospectDocuments.createdAt);
}
async function getDocumentsByProspect(prospectId) {
  const db = await getDb();
  return db.select().from(prospectDocuments).where(eq(prospectDocuments.prospectId, prospectId)).orderBy(desc(prospectDocuments.createdAt));
}
async function listDocumentTemplates(bloc) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  if (bloc) {
    return db.select().from(documentTemplates).where(eq(documentTemplates.bloc, bloc)).orderBy(documentTemplates.ordre);
  }
  return db.select().from(documentTemplates).orderBy(documentTemplates.bloc, documentTemplates.ordre);
}
async function getDocumentTemplate(id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const rows = await db.select().from(documentTemplates).where(eq(documentTemplates.id, id)).limit(1);
  return rows[0] ?? null;
}
async function getDocumentTemplateBySlug(slug) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const rows = await db.select().from(documentTemplates).where(eq(documentTemplates.slug, slug)).limit(1);
  return rows[0] ?? null;
}
async function createDocumentTemplate(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(documentTemplates).values(data);
  return result[0].insertId;
}
async function updateDocumentTemplate(id, data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(documentTemplates).set(data).where(eq(documentTemplates.id, id));
}
async function deleteDocumentTemplate(id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(documentTemplates).where(eq(documentTemplates.id, id));
}
async function listGeneratedDocuments(filters) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const conditions = [];
  if (filters?.inscriptionSessionId) conditions.push(eq(documents.inscriptionSessionId, filters.inscriptionSessionId));
  if (filters?.stagiaireId) conditions.push(eq(documents.stagiaireId, filters.stagiaireId));
  if (filters?.sessionId) conditions.push(eq(documents.sessionId, filters.sessionId));
  if (filters?.bloc) conditions.push(eq(documents.bloc, filters.bloc));
  if (conditions.length > 0) {
    return db.select().from(documents).where(and(...conditions)).orderBy(desc(documents.createdAt));
  }
  return db.select().from(documents).orderBy(desc(documents.createdAt));
}
async function createGeneratedDocument(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(documents).values(data);
  return result[0].insertId;
}
async function deleteGeneratedDocument(id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(documents).where(eq(documents.id, id));
}
async function getGeneratedDocument(id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const rows = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  return rows[0] ?? null;
}
async function addRelance(data) {
  const db = await getDb();
  if (!db) return { id: 0 };
  const [result] = await db.insert(relanceHistory).values(data);
  await db.update(prospects).set({ nbRelances: sql`nbRelances + 1`, relance: "Fait" }).where(eq(prospects.id, data.prospectId));
  return { id: result.insertId };
}
async function listRelancesByProspect(prospectId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(relanceHistory).where(eq(relanceHistory.prospectId, prospectId)).orderBy(desc(relanceHistory.createdAt));
}
async function getRelancesAujourdhui() {
  const db = await getDb();
  if (!db) return [];
  const today2 = /* @__PURE__ */ new Date();
  today2.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today2);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return db.select().from(relanceHistory).where(and(
    gte(relanceHistory.createdAt, today2),
    lt(relanceHistory.createdAt, tomorrow)
  ));
}
async function addActivityLog(data) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(activityLog).values(data);
  } catch (e) {
    console.warn("[ActivityLog] Failed to log activity:", e);
  }
}
async function listActivityLogs(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(limit).offset(offset);
}
async function countActivityLogs() {
  const db = await getDb();
  if (!db) return 0;
  const [row] = await db.select({ count: sql`count(*)` }).from(activityLog);
  return row?.count ?? 0;
}
async function listActivityLogsByModule(module, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activityLog).where(eq(activityLog.module, module)).orderBy(desc(activityLog.createdAt)).limit(limit);
}
async function createRdvNotification(data) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(rdvNotifications).values(data).$returningId();
  return result;
}
async function getRdvNotificationByRelanceId(relanceId) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(rdvNotifications).where(eq(rdvNotifications.relanceId, relanceId)).limit(1);
  return rows[0] ?? null;
}
async function getPendingRdvNotifications() {
  const db = await getDb();
  if (!db) return [];
  const now = /* @__PURE__ */ new Date();
  return db.select().from(rdvNotifications).where(and(
    eq(rdvNotifications.status, "pending"),
    lte(rdvNotifications.scheduledFor, now)
  )).orderBy(rdvNotifications.scheduledFor);
}
async function updateRdvNotificationStatus(id, status, errorMessage) {
  const db = await getDb();
  if (!db) return;
  const updateData = { status };
  if (status === "sent") updateData.sentAt = /* @__PURE__ */ new Date();
  if (errorMessage) updateData.errorMessage = errorMessage;
  await db.update(rdvNotifications).set(updateData).where(eq(rdvNotifications.id, id));
}
async function getNotificationsForProspect(prospectId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(rdvNotifications).where(eq(rdvNotifications.prospectId, prospectId)).orderBy(desc(rdvNotifications.createdAt));
}
async function getUpcomingRdvWithoutNotification() {
  const db = await getDb();
  if (!db) return [];
  const allRdvRelances = await db.select().from(relanceHistory).where(eq(relanceHistory.motif, "rdv_prevu"));
  const existingNotifRelanceIds = (await db.select({ relanceId: rdvNotifications.relanceId }).from(rdvNotifications)).map((n) => n.relanceId);
  return allRdvRelances.filter((r) => !existingNotifRelanceIds.includes(r.id));
}
async function getUserByEmail(email) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return rows[0] || null;
}
async function createLocalUser(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const openId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  await db.insert(users).values({
    openId,
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    loginMethod: "local",
    role: data.role || "user",
    phone: data.phone || null,
    poste: data.poste || null,
    lastSignedIn: /* @__PURE__ */ new Date()
  });
  return getUserByEmail(data.email);
}
async function updateUserPassword(userId, passwordHash) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}
async function updateUserFull(userId, data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const updateData = {};
  if (data.name !== void 0) updateData.name = data.name;
  if (data.email !== void 0) updateData.email = data.email;
  if (data.phone !== void 0) updateData.phone = data.phone;
  if (data.poste !== void 0) updateData.poste = data.poste;
  if (data.role !== void 0) updateData.role = data.role;
  if (data.passwordHash !== void 0) updateData.passwordHash = data.passwordHash;
  if (Object.keys(updateData).length > 0) {
    await db.update(users).set(updateData).where(eq(users.id, userId));
  }
}
async function listRdvByStagiaire(stagiaireId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(rdvStagiaires).where(eq(rdvStagiaires.stagiaireId, stagiaireId)).orderBy(rdvStagiaires.date);
}
async function createRdvStagiaire(data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(rdvStagiaires).values(data);
  return result.insertId;
}
async function updateRdvStagiaire(id, data) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(rdvStagiaires).set(data).where(eq(rdvStagiaires.id, id));
}
async function deleteRdvStagiaire(id) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(rdvStagiaires).where(eq(rdvStagiaires.id, id));
}
async function listRdvStagiairesWeek(startDate, endDate) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: rdvStagiaires.id,
    stagiaireId: rdvStagiaires.stagiaireId,
    date: rdvStagiaires.date,
    heure: rdvStagiaires.heure,
    type: rdvStagiaires.type,
    notes: rdvStagiaires.notes,
    statut: rdvStagiaires.statut,
    auteur: rdvStagiaires.auteur,
    createdAt: rdvStagiaires.createdAt,
    stagiaireNom: stagiaires.nom,
    stagiairePrenom: stagiaires.prenom
  }).from(rdvStagiaires).leftJoin(stagiaires, eq(rdvStagiaires.stagiaireId, stagiaires.id)).where(and(gte(rdvStagiaires.date, startDate), lte(rdvStagiaires.date, endDate)));
  return rows;
}
var _db, ENTITY_TABLE_MAP;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    init_env();
    _db = null;
    ENTITY_TABLE_MAP = {
      prospect: prospects,
      stagiaire: stagiaires,
      session: sessions,
      facture: factures,
      partenaire: partenaires,
      formation: formationsCatalogue,
      programme: programmesSessions,
      document: documents
    };
  }
});

// server/documentTemplate.ts
var documentTemplate_exports = {};
__export(documentTemplate_exports, {
  PDF_COLORS: () => PDF_COLORS,
  PDF_FONTS: () => PDF_FONTS,
  PDF_LAYOUT: () => PDF_LAYOUT,
  buildPdfColors: () => buildPdfColors,
  checkPageBreak: () => checkPageBreak,
  createPdfDocument: () => createPdfDocument,
  drawDocumentFooter: () => drawDocumentFooter,
  drawDocumentHeader: () => drawDocumentHeader,
  drawInfoBox: () => drawInfoBox,
  drawSectionTitle: () => drawSectionTitle,
  drawSignatureBlock: () => drawSignatureBlock,
  ensureSignatureSpace: () => ensureSignatureSpace,
  formatDateFrTemplate: () => formatDateFrTemplate,
  loadOrganismeCachet: () => loadOrganismeCachet,
  loadOrganismeLogo: () => loadOrganismeLogo,
  removeTrailingBlankPages: () => removeTrailingBlankPages,
  todayFr: () => todayFr
});
import PDFDocument from "pdfkit";
import https from "https";
import http from "http";
function buildPdfColors(org) {
  if (org?.couleurPrincipale) {
    return { ...PDF_COLORS, navy: org.couleurPrincipale };
  }
  return PDF_COLORS;
}
function formatDateFrTemplate(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return dateStr;
  }
}
function todayFr() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}
async function fetchImageBuffer(url) {
  return new Promise((resolve) => {
    try {
      const protocol = url.startsWith("https") ? https : http;
      const req = protocol.get(url, (res) => {
        if (res.statusCode !== 200) {
          resolve(null);
          return;
        }
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve(Buffer.concat(chunks)));
        res.on("error", () => resolve(null));
      });
      req.on("error", () => resolve(null));
      req.setTimeout(5e3, () => {
        req.destroy();
        resolve(null);
      });
    } catch {
      resolve(null);
    }
  });
}
function drawDocumentHeader(doc, org, docTitle, docSubtitle, logoBuffer) {
  const { pageWidth, headerHeight, margin, contentWidth } = PDF_LAYOUT;
  const colors = buildPdfColors(org);
  doc.rect(0, 0, pageWidth, headerHeight).fill(colors.navy);
  const logoMaxW = 80;
  const logoMaxH = 80;
  const logoX = margin;
  const logoY = Math.floor((headerHeight - logoMaxH) / 2);
  let textStartX = margin;
  if (logoBuffer) {
    try {
      doc.image(logoBuffer, logoX, logoY, { fit: [logoMaxW, logoMaxH] });
      textStartX = logoX + logoMaxW + 14;
    } catch {
    }
  }
  const leftColWidth = 290 - (textStartX - margin);
  let leftY = 14;
  doc.fillColor(colors.white).fontSize(PDF_FONTS.orgName).font("Helvetica-Bold").text(org.nom || "", textStartX, leftY, { width: leftColWidth, lineBreak: false });
  leftY += 20;
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.small).font("Helvetica").text("Centre de Formation Agr\xE9\xE9", textStartX, leftY, { width: leftColWidth, lineBreak: false });
  leftY += 13;
  const siretNda = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica").text(siretNda.join("  |  "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }
  const adresseParts = [org.adresse, org.codePostal, org.ville].filter(Boolean);
  if (adresseParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica").text(adresseParts.join(" \u2014 "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }
  const contactParts = [org.telephone, org.email].filter(Boolean);
  if (contactParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica").text(contactParts.join("  |  "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }
  if (org.siteWeb) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica").text(org.siteWeb, textStartX, leftY, { width: leftColWidth, lineBreak: false });
  }
  const rightX = 355;
  const rightWidth = pageWidth - rightX - margin;
  doc.fillColor(colors.white).fontSize(PDF_FONTS.docTitle).font("Helvetica-Bold").text(docTitle, rightX, 16, { width: rightWidth, align: "right" });
  if (docSubtitle) {
    const titleLines = docTitle.split("\n").length;
    const subtitleY = 16 + titleLines * 17 + 4;
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.subtitle).font("Helvetica").text(docSubtitle, rightX, subtitleY, { width: rightWidth, align: "right", lineBreak: false });
  }
  doc.fillColor(colors.gold).fontSize(6).font("Helvetica").text(
    "Cet enregistrement ne vaut pas agr\xE9ment de l'\xC9tat",
    rightX,
    headerHeight - 14,
    { width: rightWidth, align: "right", lineBreak: false }
  );
  doc._y = headerHeight + 10;
}
function drawDocumentFooter(doc, org, mention) {
  const { pageWidth, footerHeight, margin, contentWidth } = PDF_LAYOUT;
  const pageH = doc.page?.height ?? 842;
  const footerY = pageH - footerHeight;
  const colors = buildPdfColors(org);
  const maxCursorY = footerY - 10;
  if (doc._y !== void 0 && doc._y > maxCursorY) {
    doc._y = maxCursorY;
  } else if (doc.y > maxCursorY) {
    doc.y = maxCursorY;
  }
  doc.save();
  doc.rect(0, footerY, pageWidth, footerHeight).fill(colors.navy);
  const orgNom = org.nom || "";
  const line1 = mention && orgNom ? `${orgNom}  \u2014  ${mention}` : mention || orgNom;
  if (line1) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica-Bold").text(line1, margin, footerY + 10, { width: contentWidth, align: "center", lineBreak: false });
  }
  const siretNda = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica").text(siretNda.join("  |  "), margin, footerY + 24, { width: contentWidth, align: "center", lineBreak: false });
  }
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica").text("www.institut-taxi.fr", margin, footerY + 38, { width: contentWidth, align: "center", lineBreak: false });
  doc.restore();
}
function drawSectionTitle(doc, y, title, colors) {
  const { margin, contentWidth, afterSectionTitle } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;
  const titleH = 22;
  doc.rect(margin, y, contentWidth, titleH).fill(c.navy);
  doc.fillColor(c.white).fontSize(PDF_FONTS.sectionTitle).font("Helvetica-Bold").text(title, margin + 10, y + 6, { width: contentWidth - 20, lineBreak: false });
  return y + titleH + afterSectionTitle;
}
function drawInfoBox(doc, y, lines, colors) {
  const { margin, contentWidth, fieldLineHeight, fieldPaddingV, blockGap } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;
  const labelWidth = 130;
  const valueWidth = contentWidth - labelWidth - 20;
  const paddingTop = Math.floor(fieldPaddingV / 2);
  const boxH = lines.length * fieldLineHeight + fieldPaddingV;
  doc.rect(margin, y, contentWidth, boxH).fill(c.light);
  doc.rect(margin, y, contentWidth, boxH).stroke(c.border);
  lines.forEach((line, i) => {
    const lineY = y + paddingTop + i * fieldLineHeight;
    const labelX = margin + 10;
    const valueX = margin + 10 + labelWidth + 5;
    doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold").text(`${line.label} :`, labelX, lineY + 2, { width: labelWidth, lineBreak: false });
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica").text(line.value || "\u2014", valueX, lineY + 2, { width: valueWidth, lineBreak: false });
  });
  return y + boxH + blockGap;
}
function drawSignatureBlock(doc, y, left, right, colors, cachetBuffer) {
  const { margin, contentWidth, signatureGap } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;
  const colWidth = Math.floor(contentWidth / 2) - 10;
  const leftX = margin;
  const rightX = margin + colWidth + 20;
  const boxH = 80;
  let curY = y + signatureGap;
  doc.fillColor(c.gray).fontSize(PDF_FONTS.body).font("Helvetica").text(`Fait le : ${todayFr()}`, leftX, curY, { width: contentWidth, lineBreak: false });
  curY += 20;
  doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold").text(left.title, leftX, curY, { width: colWidth, lineBreak: false });
  doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold").text(right.title, rightX, curY, { width: colWidth, lineBreak: false });
  curY += 14;
  if (left.name || right.name) {
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica").text(left.name || "", leftX, curY, { width: colWidth, lineBreak: false });
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica").text(right.name || "", rightX, curY, { width: colWidth, lineBreak: false });
    curY += 14;
  }
  if (left.mention || right.mention) {
    doc.fillColor(c.gray).fontSize(PDF_FONTS.small).font("Helvetica").text(left.mention || "", leftX, curY, { width: colWidth, lineBreak: false });
    doc.fillColor(c.gray).fontSize(PDF_FONTS.small).font("Helvetica").text(right.mention || "", rightX, curY, { width: colWidth, lineBreak: false });
    curY += 12;
  }
  doc.rect(leftX, curY, colWidth, boxH).stroke(c.border);
  doc.rect(rightX, curY, colWidth, boxH).stroke(c.border);
  if (cachetBuffer) {
    try {
      const cachetMaxW = Math.min(120, colWidth - 16);
      const cachetMaxH = boxH - 12;
      doc.image(cachetBuffer, rightX + 8, curY + 6, { fit: [cachetMaxW, cachetMaxH] });
    } catch {
    }
  }
  return curY + boxH + 10;
}
function createPdfDocument(options) {
  const chunks = [];
  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    layout: options?.layout ?? "portrait",
    autoFirstPage: true,
    bufferPages: true
  });
  doc.on("data", (chunk) => chunks.push(chunk));
  function injectPageNumbers() {
    try {
      const range = doc.bufferedPageRange();
      const total = range.count;
      if (total <= 0) return;
      for (let i = 0; i < total; i++) {
        doc.switchToPage(range.start + i);
        const pageH = doc.page.height;
        const footerY = pageH - PDF_LAYOUT.footerHeight;
        doc.save();
        doc.fillColor(PDF_COLORS.white).fontSize(PDF_FONTS.tiny).font("Helvetica").text(
          `Page ${i + 1} / ${total}`,
          PDF_LAYOUT.margin,
          footerY + 52,
          { width: PDF_LAYOUT.contentWidth, align: "center", lineBreak: false }
        );
        doc.restore();
      }
    } catch {
    }
  }
  const getBuffer = () => new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    injectPageNumbers();
  });
  return { doc, getBuffer };
}
function removeTrailingBlankPages(doc) {
  try {
    const range = doc.bufferedPageRange();
    if (!range || range.count <= 1) return;
    for (let i = range.start + range.count - 1; i > range.start; i--) {
      doc.switchToPage(i);
      const startY = PDF_LAYOUT.margin;
      if (doc.y <= startY + 5) {
        const d = doc;
        if (d._root?.data?.Pages?.data?.Kids) {
          d._root.data.Pages.data.Kids.splice(i, 1);
          d._root.data.Pages.data.Count--;
        }
      } else {
        break;
      }
    }
    doc.switchToPage(range.start + range.count - 1);
  } catch {
  }
}
function checkPageBreak(doc, y, neededHeight = 60) {
  if (y + neededHeight > PDF_LAYOUT.maxContentY) {
    doc.addPage();
    return PDF_LAYOUT.contentStartY;
  }
  return y;
}
function ensureSignatureSpace(doc, y, org, docTitle, footerMention, logoBuffer, _cachetBuffer, neededHeight = 196) {
  if (y + neededHeight > PDF_LAYOUT.maxContentY) {
    drawDocumentFooter(doc, org, footerMention);
    doc.addPage();
    drawDocumentHeader(doc, org, docTitle, void 0, logoBuffer);
    drawDocumentFooter(doc, org, footerMention);
    return PDF_LAYOUT.contentStartY;
  }
  return y;
}
async function loadOrganismeLogo(org) {
  if (!org?.logoUrl) return null;
  return fetchImageBuffer(org.logoUrl);
}
async function loadOrganismeCachet(org) {
  if (!org?.cachetUrl) return null;
  return fetchImageBuffer(org.cachetUrl);
}
var PDF_COLORS, PDF_FONTS, PDF_LAYOUT;
var init_documentTemplate = __esm({
  "server/documentTemplate.ts"() {
    "use strict";
    PDF_COLORS = {
      navy: "#1e2d5a",
      gold: "#f0b429",
      gray: "#6b7280",
      light: "#f9fafb",
      dark: "#111827",
      white: "#ffffff",
      lightBlue: "#f0f4ff",
      border: "#e5e7eb"
    };
    PDF_FONTS = {
      orgName: 16,
      docTitle: 13,
      sectionTitle: 9,
      body: 9,
      small: 8,
      tiny: 7,
      subtitle: 9
    };
    PDF_LAYOUT = {
      pageWidth: 595,
      pageHeight: 842,
      margin: 50,
      contentWidth: 495,
      headerHeight: 115,
      contentStartY: 130,
      footerHeight: 67,
      get footerY() {
        return this.pageHeight - this.footerHeight;
      },
      // 775
      get maxContentY() {
        return this.pageHeight - this.footerHeight - 20;
      },
      // 755
      sectionGap: 14,
      afterSectionTitle: 6,
      fieldLineHeight: 18,
      fieldPaddingV: 10,
      blockGap: 12,
      paraLineHeight: 14,
      signatureGap: 20
    };
  }
});

// server/storage.ts
var storage_exports = {};
__export(storage_exports, {
  storageGet: () => storageGet,
  storagePut: () => storagePut
});
function getStorageConfig() {
  const baseUrl = ENV.forgeApiUrl;
  const apiKey = ENV.forgeApiKey;
  if (!baseUrl || !apiKey) {
    throw new Error(
      "Storage proxy credentials missing: set BUILT_IN_FORGE_API_URL and BUILT_IN_FORGE_API_KEY"
    );
  }
  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}
function buildUploadUrl(baseUrl, relKey) {
  const url = new URL("v1/storage/upload", ensureTrailingSlash(baseUrl));
  url.searchParams.set("path", normalizeKey(relKey));
  return url;
}
async function buildDownloadUrl(baseUrl, relKey, apiKey) {
  const downloadApiUrl = new URL(
    "v1/storage/downloadUrl",
    ensureTrailingSlash(baseUrl)
  );
  downloadApiUrl.searchParams.set("path", normalizeKey(relKey));
  const response = await fetch(downloadApiUrl, {
    method: "GET",
    headers: buildAuthHeaders(apiKey)
  });
  return (await response.json()).url;
}
function ensureTrailingSlash(value) {
  return value.endsWith("/") ? value : `${value}/`;
}
function normalizeKey(relKey) {
  return relKey.replace(/^\/+/, "");
}
function toFormData(data, contentType, fileName) {
  const blob = typeof data === "string" ? new Blob([data], { type: contentType }) : new Blob([data], { type: contentType });
  const form = new FormData();
  form.append("file", blob, fileName || "file");
  return form;
}
function buildAuthHeaders(apiKey) {
  return { Authorization: `Bearer ${apiKey}` };
}
async function storagePut(relKey, data, contentType = "application/octet-stream") {
  const { baseUrl, apiKey } = getStorageConfig();
  const key = normalizeKey(relKey);
  const uploadUrl = buildUploadUrl(baseUrl, key);
  const formData = toFormData(data, contentType, key.split("/").pop() ?? key);
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: buildAuthHeaders(apiKey),
    body: formData
  });
  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(
      `Storage upload failed (${response.status} ${response.statusText}): ${message}`
    );
  }
  const url = (await response.json()).url;
  return { key, url };
}
async function storageGet(relKey) {
  const { baseUrl, apiKey } = getStorageConfig();
  const key = normalizeKey(relKey);
  return {
    key,
    url: await buildDownloadUrl(baseUrl, key, apiKey)
  };
}
var init_storage = __esm({
  "server/storage.ts"() {
    "use strict";
    init_env();
  }
});

// server/emailService.ts
var emailService_exports = {};
__export(emailService_exports, {
  buildPartenairesEmailHtml: () => buildPartenairesEmailHtml,
  sendEmail: () => sendEmail
});
import nodemailer from "nodemailer";
function createTransporter() {
  const host = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT ?? "465", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    throw new Error("SMTP_USER et SMTP_PASS sont requis pour l'envoi d'emails");
  }
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
}
async function sendEmail(options) {
  const from = process.env.SMTP_FROM ?? `"Institut Taxi" <${process.env.SMTP_USER ?? "taxi.institut@gmail.com"}>`;
  const transporter = createTransporter();
  await transporter.sendMail({
    from,
    to: options.to,
    subject: options.subject,
    html: options.html,
    ...options.replyTo ? { replyTo: options.replyTo } : {},
    attachments: options.attachments?.map((a) => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType
    }))
  });
  return { success: true };
}
function buildPartenairesEmailHtml(stagiaireNom, organismeNom) {
  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 24px;">\u{1F4CB} Annuaire Partenaires</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${organismeNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${stagiaireNom}</strong>,</p>
    <p style="line-height: 1.6;">
      Veuillez trouver ci-joint notre <strong>annuaire de partenaires professionnels</strong> qui pourront vous accompagner 
      dans vos d\xE9marches (cabinet comptable, assurance, m\xE9decin agr\xE9\xE9, pr\xE9fecture, etc.).
    </p>
    <p style="line-height: 1.6;">
      Ce document contient les coordonn\xE9es compl\xE8tes de chaque partenaire. N'h\xE9sitez pas \xE0 les contacter 
      de notre part pour b\xE9n\xE9ficier de nos recommandations.
    </p>
    <div style="background: #f8f9fa; border-left: 4px solid #f0b429; padding: 15px; border-radius: 4px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #666;">
        \u{1F4CE} <strong>Pi\xE8ce jointe :</strong> Annuaire des partenaires (PDF)
      </p>
    </div>
    <p style="line-height: 1.6;">
      Nous restons \xE0 votre disposition pour toute question.
    </p>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">
      Cordialement,<br>
      <strong>L'\xE9quipe ${organismeNom}</strong>
    </p>
  </div>
  <p style="text-align: center; font-size: 11px; color: #999; margin-top: 20px;">
    Cet email a \xE9t\xE9 envoy\xE9 automatiquement depuis le CRM ${organismeNom}.
  </p>
</body>
</html>`;
}
var init_emailService = __esm({
  "server/emailService.ts"() {
    "use strict";
  }
});

// server/rappelRdvService.ts
var rappelRdvService_exports = {};
__export(rappelRdvService_exports, {
  processRdvReminders: () => processRdvReminders,
  scheduleRdvNotifications: () => scheduleRdvNotifications,
  sendPendingRdvNotifications: () => sendPendingRdvNotifications
});
import { eq as eq2 } from "drizzle-orm";
function parseRdvDateFromNotes(notes) {
  const dateMatch = notes.match(/(\d{1,2})\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+(\d{4})\s+à\s+(\d{1,2}):(\d{2})/i);
  if (!dateMatch) return null;
  const months = {
    "janvier": 0,
    "f\xE9vrier": 1,
    "mars": 2,
    "avril": 3,
    "mai": 4,
    "juin": 5,
    "juillet": 6,
    "ao\xFBt": 7,
    "septembre": 8,
    "octobre": 9,
    "novembre": 10,
    "d\xE9cembre": 11
  };
  const day = parseInt(dateMatch[1]);
  const month = months[dateMatch[2].toLowerCase()];
  const year = parseInt(dateMatch[3]);
  const hour = parseInt(dateMatch[4]);
  const minute = parseInt(dateMatch[5]);
  if (month === void 0) return null;
  return new Date(year, month, day, hour, minute);
}
function buildReminderEmailHtml(prospectName, rdvDate, rdvHeure, rdvType, formation, organismeNom, notes) {
  const typeLabel = rdvType === "presentiel" ? "en pr\xE9sentiel" : rdvType === "telephone" || rdvType === "T\xE9l\xE9phonique" ? "par t\xE9l\xE9phone" : rdvType === "visio" || rdvType === "Visioconf\xE9rence" ? "en visioconf\xE9rence" : rdvType;
  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 24px;">\u{1F4C5} Rappel de rendez-vous</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${organismeNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${prospectName}</strong>,</p>
    <p style="line-height: 1.6;">
      Nous vous rappelons que vous avez un <strong>rendez-vous pr\xE9vu demain</strong> :
    </p>
    <div style="background: #f0f7ff; border-left: 4px solid #1e2d5a; padding: 20px; border-radius: 4px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a; width: 120px;">\u{1F4C5} Date</td>
          <td style="padding: 8px 0;">${rdvDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a;">\u{1F550} Heure</td>
          <td style="padding: 8px 0;">${rdvHeure}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a;">\u{1F4CD} Type</td>
          <td style="padding: 8px 0;">${typeLabel}</td>
        </tr>
        ${formation ? `<tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a;">\u{1F393} Formation</td>
          <td style="padding: 8px 0;">${formation}</td>
        </tr>` : ""}
      </table>
    </div>
    ${notes ? `<p style="line-height: 1.6; color: #666;"><em>Notes : ${notes}</em></p>` : ""}
    <p style="line-height: 1.6;">
      En cas d'emp\xEAchement, merci de nous pr\xE9venir le plus t\xF4t possible afin que nous puissions r\xE9organiser votre rendez-vous.
    </p>
    <div style="text-align: center; margin: 25px 0;">
      <a href="tel:+33612345678" style="display: inline-block; background: #1e2d5a; color: #fff; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        \u{1F4DE} Nous contacter
      </a>
    </div>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">
      Cordialement,<br>
      <strong>L'\xE9quipe ${organismeNom}</strong>
    </p>
  </div>
  <p style="text-align: center; font-size: 11px; color: #999; margin-top: 20px;">
    Cet email a \xE9t\xE9 envoy\xE9 automatiquement depuis le CRM ${organismeNom}.<br>
    Rappel automatique 24h avant votre rendez-vous.
  </p>
</body>
</html>`;
}
function extractRdvDetails(notes) {
  const lines = notes.split("\n");
  let date = "";
  let heure = "";
  let type = "";
  let extraNotes = "";
  for (const line of lines) {
    if (line.startsWith("\u{1F4C5}")) {
      const match = line.match(/📅\s+(.+?)\s+à\s+(\d{1,2}:\d{2})/);
      if (match) {
        date = match[1];
        heure = match[2];
      }
    } else if (line.startsWith("Type :")) {
      type = line.replace("Type :", "").trim();
    } else if (line.startsWith("Notes :")) {
      extraNotes = line.replace("Notes :", "").trim();
    }
  }
  return { date, heure, type, extraNotes };
}
async function scheduleRdvNotifications() {
  const unscheduledRdvs = await getUpcomingRdvWithoutNotification();
  let scheduled = 0;
  for (const rdv of unscheduledRdvs) {
    const rdvDate = parseRdvDateFromNotes(rdv.notes || "");
    if (!rdvDate) continue;
    const scheduledFor = new Date(rdvDate.getTime() - 24 * 60 * 60 * 1e3);
    if (scheduledFor > /* @__PURE__ */ new Date()) {
      await createRdvNotification({
        relanceId: rdv.id,
        prospectId: rdv.prospectId,
        type: "email",
        status: "pending",
        scheduledFor
      });
      scheduled++;
    }
  }
  return scheduled;
}
async function sendPendingRdvNotifications() {
  const pending = await getPendingRdvNotifications();
  const orgSettings = await getOrganismeSettings();
  const organismeNom = orgSettings?.nom || "Institut Taxi";
  let sent = 0;
  let failed = 0;
  for (const notif of pending) {
    try {
      const db = await getDb();
      if (!db) {
        failed++;
        continue;
      }
      const [prospect] = await db.select().from(prospects).where(eq2(prospects.id, notif.prospectId)).limit(1);
      if (!prospect || !prospect.email) {
        await updateRdvNotificationStatus(notif.id, "failed", "Prospect introuvable ou sans email");
        failed++;
        continue;
      }
      const { relanceHistory: relanceHistory2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const [relance] = await db.select().from(relanceHistory2).where(eq2(relanceHistory2.id, notif.relanceId)).limit(1);
      if (!relance) {
        await updateRdvNotificationStatus(notif.id, "failed", "Relance RDV introuvable");
        failed++;
        continue;
      }
      const { date, heure, type, extraNotes } = extractRdvDetails(relance.notes || "");
      const prospectName = `${prospect.prenom || ""} ${prospect.nom}`.trim();
      const formation = prospect.formation || "";
      const html = buildReminderEmailHtml(
        prospectName,
        date,
        heure,
        type,
        formation,
        organismeNom,
        extraNotes
      );
      await sendEmail({
        to: prospect.email,
        subject: `\u{1F4C5} Rappel : Votre rendez-vous demain \u2014 ${organismeNom}`,
        html
      });
      await updateRdvNotificationStatus(notif.id, "sent");
      sent++;
    } catch (error) {
      await updateRdvNotificationStatus(notif.id, "failed", error.message || "Erreur inconnue");
      failed++;
    }
  }
  return { sent, failed };
}
async function processRdvReminders() {
  const scheduled = await scheduleRdvNotifications();
  const { sent, failed } = await sendPendingRdvNotifications();
  if (scheduled > 0 || sent > 0 || failed > 0) {
    console.log(`[RDV Rappels] Programm\xE9s: ${scheduled}, Envoy\xE9s: ${sent}, \xC9chou\xE9s: ${failed}`);
  }
  return { scheduled, sent, failed };
}
var init_rappelRdvService = __esm({
  "server/rappelRdvService.ts"() {
    "use strict";
    init_db();
    init_emailService();
    init_db();
    init_schema();
  }
});

// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// server/_core/oauth.ts
init_db();

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
init_db();
init_env();
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
      );
    }
  }
  decodeState(state) {
    const redirectUri = atob(state);
    return redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || !isNonEmptyString(appId) || !isNonEmptyString(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionCookie = cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app) {
  app.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/localAuth.ts
import bcrypt from "bcryptjs";
import { SignJWT as SignJWT2 } from "jose";
init_db();
var SALT_ROUNDS = 10;
function getJwtSecret() {
  const secret = process.env.JWT_SECRET ?? "default-secret";
  return new TextEncoder().encode(secret);
}
async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}
async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}
async function createLocalSessionToken(user) {
  const secretKey = getJwtSecret();
  const expiresInMs = ONE_YEAR_MS;
  const expirationSeconds = Math.floor((Date.now() + expiresInMs) / 1e3);
  return new SignJWT2({
    openId: user.openId,
    appId: process.env.VITE_APP_ID || "local",
    name: user.name || ""
  }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
}
function registerLocalAuthRoutes(app) {
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: "Email et mot de passe requis" });
        return;
      }
      const user = await getUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: "Email ou mot de passe incorrect" });
        return;
      }
      if (!user.passwordHash) {
        res.status(401).json({ error: "Ce compte utilise une autre m\xE9thode de connexion. Contactez l'administrateur pour d\xE9finir un mot de passe." });
        return;
      }
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: "Email ou mot de passe incorrect" });
        return;
      }
      await upsertUser({ openId: user.openId, lastSignedIn: /* @__PURE__ */ new Date() });
      const token = await createLocalSessionToken(user);
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error("[Auth] Login failed:", error);
      res.status(500).json({ error: "Erreur lors de la connexion" });
    }
  });
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password, role, phone, poste } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: "Nom, email et mot de passe requis" });
        return;
      }
      const existing = await getUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: "Un utilisateur avec cet email existe d\xE9j\xE0" });
        return;
      }
      const passwordHash = await hashPassword(password);
      const user = await createLocalUser({
        name,
        email,
        passwordHash,
        role: role || "user",
        phone,
        poste
      });
      res.json({ success: true, user });
    } catch (error) {
      console.error("[Auth] Register failed:", error);
      res.status(500).json({ error: "Erreur lors de la cr\xE9ation du compte" });
    }
  });
  seedDefaultAdmin();
}
async function seedDefaultAdmin() {
  try {
    const count = await countUsers();
    if (count === 0) {
      const passwordHash = await hashPassword("admin123");
      await createLocalUser({
        name: "Administrateur",
        email: "admin@institut-taxi.fr",
        passwordHash,
        role: "admin"
      });
      console.log("[Auth] Compte admin par d\xE9faut cr\xE9\xE9: admin@institut-taxi.fr / admin123");
    }
  } catch (error) {
    console.error("[Auth] Failed to seed default admin:", error);
  }
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
init_env();
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
init_db();
import { TRPCError as TRPCError3 } from "@trpc/server";
import { z as z2 } from "zod";

// server/pdfService.ts
init_documentTemplate();
import PDFDocument2 from "pdfkit";
var CATEGORIE_LABELS = {
  cabinet_comptable: "Cabinets comptables",
  assurance: "Assurances",
  medecin: "M\xE9decins (visites m\xE9dicales)",
  prefecture: "Pr\xE9fectures",
  auto_ecole: "Auto-\xE9coles",
  banque: "Banques",
  avocat: "Avocats",
  autre: "Autres partenaires"
};
var CATEGORIE_COLORS = {
  cabinet_comptable: "#3b82f6",
  assurance: "#22c55e",
  medecin: "#ef4444",
  prefecture: "#8b5cf6",
  auto_ecole: "#f59e0b",
  banque: "#06b6d4",
  avocat: "#ec4899",
  autre: "#6b7280"
};
var FORMULE_COLORS = {
  jour: { bg: "#fef3c7", text: "#92400e" },
  soir: { bg: "#e0e7ff", text: "#3730a3" },
  weekend: { bg: "#d1fae5", text: "#065f46" }
};
var FORMATION_BG = {
  taxi_vtc: "#dbeafe",
  taxi: "#fef9c3",
  vtc: "#cffafe",
  passerelle: "#ede9fe"
};
function formatDateFrPdf(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}
async function generateFacturePdf(facture, organisme) {
  const logoBuffer = await loadOrganismeLogo(organisme);
  const cachetBuffer = organisme?.cachetUrl ? await (async () => {
    const { loadOrganismeCachet: loadOrganismeCachet2 } = await Promise.resolve().then(() => (init_documentTemplate(), documentTemplate_exports));
    return loadOrganismeCachet2(organisme);
  })() : null;
  const { doc, getBuffer } = createPdfDocument();
  const bufferPromise = getBuffer();
  const colors = buildPdfColors(organisme);
  const lignes = facture.lignes || [];
  const totalHT = parseFloat(String(facture.totalHT) || "0");
  const totalTVA = parseFloat(String(facture.totalTVA) || "0");
  const totalTTC = parseFloat(String(facture.totalTTC) || "0");
  const remise = parseFloat(String(facture.remise) || "0");
  const docLabel = facture.type === "devis" ? "DEVIS" : "FACTURE";
  drawDocumentHeader(doc, organisme ?? {}, docLabel, facture.numero, logoBuffer);
  const infoY = 118;
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Date d'\xE9mission :", 50, infoY, { width: 110, lineBreak: false });
  doc.fillColor(colors.dark).fontSize(8).font("Helvetica").text(facture.dateEmission, 165, infoY, { lineBreak: false });
  if (facture.dateEcheance) {
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Date d'\xE9ch\xE9ance :", 50, infoY + 13, { width: 110, lineBreak: false });
    doc.fillColor(colors.dark).fontSize(8).font("Helvetica").text(facture.dateEcheance, 165, infoY + 13, { lineBreak: false });
  }
  if (facture.statut && facture.statut !== "Brouillon") {
    const statutColors = {
      Envoy\u00E9: "#2563eb",
      Pay\u00E9: "#16a34a",
      Annul\u00E9: "#dc2626"
    };
    const statutColor = statutColors[facture.statut] || colors.gray;
    doc.roundedRect(400, infoY - 2, 145, 20, 4).fill(statutColor);
    doc.fillColor(colors.white).fontSize(9).font("Helvetica-Bold").text(facture.statut, 400, infoY + 4, { align: "center", width: 145, lineBreak: false });
  }
  const clientY = 150;
  const clientBoxH = facture.adresseClient ? 90 : 76;
  doc.rect(50, clientY, 495, clientBoxH).fill(colors.light);
  doc.rect(50, clientY, 495, clientBoxH).stroke(colors.border);
  doc.rect(50, clientY, 4, clientBoxH).fill(colors.navy);
  doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("DESTINATAIRE", 62, clientY + 8, { lineBreak: false });
  doc.fillColor(colors.dark).fontSize(10).font("Helvetica-Bold").text(facture.nomClient, 62, clientY + 22, { lineBreak: false });
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica");
  if (facture.emailClient) doc.text(facture.emailClient, 62, clientY + 38, { lineBreak: false });
  if (facture.adresseClient) doc.text(facture.adresseClient, 62, clientY + 52, { width: 460, lineBreak: false });
  const tableY = 242;
  const colWidths = [245, 45, 80, 50, 75];
  const colX = [50, 295, 340, 420, 470];
  const headers = ["Description", "Qt\xE9", "Prix HT", "TVA", "Total"];
  doc.rect(50, tableY, 495, 20).fill(colors.navy);
  doc.fillColor(colors.white).fontSize(8).font("Helvetica-Bold");
  headers.forEach((h, i) => {
    const align = i === 0 ? "left" : i === 1 ? "center" : "right";
    doc.text(h, colX[i], tableY + 5, { width: colWidths[i], align, lineBreak: false });
  });
  let rowY = tableY + 20;
  lignes.forEach((ligne, idx) => {
    const bg = idx % 2 === 0 ? colors.white : colors.light;
    doc.rect(50, rowY, 495, 20).fill(bg);
    const ligneHT = ligne.quantite * ligne.prixUnitaire;
    doc.fillColor(colors.dark).fontSize(8).font("Helvetica");
    doc.text(ligne.description, colX[0], rowY + 5, { width: colWidths[0], align: "left", lineBreak: false });
    doc.text(String(ligne.quantite), colX[1], rowY + 5, { width: colWidths[1], align: "center", lineBreak: false });
    doc.text(`${ligne.prixUnitaire.toFixed(2)} \u20AC`, colX[2], rowY + 5, { width: colWidths[2], align: "right", lineBreak: false });
    doc.text(`${ligne.tva}%`, colX[3], rowY + 5, { width: colWidths[3], align: "right", lineBreak: false });
    doc.text(`${ligneHT.toFixed(2)} \u20AC`, colX[4], rowY + 5, { width: colWidths[4], align: "right", lineBreak: false });
    rowY += 20;
  });
  doc.rect(50, tableY, 495, rowY - tableY).stroke(colors.border);
  const totauxX = 350;
  let totauxY = rowY + 14;
  const addTotalLine = (label, value, bold = false, color = colors.dark) => {
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(label, totauxX, totauxY, { width: 120, lineBreak: false });
    doc.fillColor(color).fontSize(8).font(bold ? "Helvetica-Bold" : "Helvetica").text(value, totauxX + 120, totauxY, { width: 75, align: "right", lineBreak: false });
    totauxY += 14;
  };
  addTotalLine("Sous-total HT", `${totalHT.toFixed(2)} \u20AC`);
  if (remise > 0) addTotalLine(`Remise (${remise}%)`, `-${(totalHT * remise / 100).toFixed(2)} \u20AC`, false, "#dc2626");
  addTotalLine("TVA", `${totalTVA.toFixed(2)} \u20AC`);
  doc.moveTo(totauxX, totauxY).lineTo(totauxX + 195, totauxY).stroke(colors.navy);
  totauxY += 6;
  doc.rect(totauxX - 5, totauxY - 3, 200, 24).fill(colors.navy);
  doc.fillColor(colors.white).fontSize(10).font("Helvetica-Bold").text("TOTAL TTC", totauxX, totauxY + 3, { width: 120, lineBreak: false });
  doc.fillColor(colors.gold).fontSize(12).font("Helvetica-Bold").text(`${totalTTC.toFixed(2)} \u20AC`, totauxX + 120, totauxY + 2, { width: 75, align: "right", lineBreak: false });
  let infoBlockY = totauxY + 28;
  doc.rect(50, infoBlockY, 495, 1).fill(colors.border);
  infoBlockY += 6;
  doc.fillColor(colors.gray).fontSize(7).font("Helvetica-Oblique").text(
    "TVA non applicable \u2013 article 261-4-4\xB0 du CGI. Organisme de formation exon\xE9r\xE9 de TVA.",
    50,
    infoBlockY,
    { width: 495, lineBreak: false }
  );
  infoBlockY += 14;
  if (organisme?.iban || organisme?.bic) {
    doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("COORDONN\xC9ES BANCAIRES", 50, infoBlockY, { lineBreak: false });
    infoBlockY += 11;
    if (organisme.iban) {
      doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("IBAN :", 50, infoBlockY, { lineBreak: false });
      doc.fillColor(colors.dark).fontSize(7).font("Helvetica").text(organisme.iban, 85, infoBlockY, { lineBreak: false });
      infoBlockY += 11;
    }
    if (organisme.bic) {
      doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("BIC :", 50, infoBlockY, { lineBreak: false });
      doc.fillColor(colors.dark).fontSize(7).font("Helvetica").text(organisme.bic, 85, infoBlockY, { lineBreak: false });
      infoBlockY += 11;
    }
  }
  const conditionsPaiement = facture.conditionsPaiement;
  if (conditionsPaiement) {
    doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("Conditions de paiement :", 50, infoBlockY, { lineBreak: false });
    doc.fillColor(colors.dark).fontSize(7).font("Helvetica").text(conditionsPaiement, 175, infoBlockY, { lineBreak: false });
    infoBlockY += 11;
  }
  if (facture.notes) {
    const notesY = infoBlockY + 6;
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Notes :", 50, notesY, { lineBreak: false });
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(facture.notes, 50, notesY + 13, { width: 495, lineBreak: false });
    infoBlockY = notesY + 26;
  }
  const cachetY = infoBlockY + 10;
  if (cachetBuffer) {
    doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("Cachet et signature de l'organisme", 50, cachetY, { lineBreak: false });
    try {
      doc.image(cachetBuffer, 50, cachetY + 10, { fit: [120, 60] });
    } catch {
    }
  }
  drawDocumentFooter(doc, organisme ?? {}, "Merci de votre confiance");
  doc.end();
  return bufferPromise;
}
async function generateEmargementPdf(session, stagiaires2, organisme) {
  const logoBuffer = await loadOrganismeLogo(organisme);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument2({ size: "A4", margin: 40, layout: "portrait" });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    const colors = buildPdfColors(organisme);
    drawDocumentHeader(doc, organisme ?? {}, "FEUILLE\nD'\xC9MARGEMENT", "\xC0 signer par les stagiaires", logoBuffer);
    let y = 115;
    doc.rect(40, y, 515, 90).fill("#f0f4ff").stroke(colors.navy);
    y += 10;
    doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text(session.titre, 50, y, { width: 505 });
    y += 18;
    doc.fillColor(colors.gray).fontSize(9).font("Helvetica");
    const dateStr = session.dateDebut === session.dateFin ? `Le ${session.dateDebut}` : `Du ${session.dateDebut} au ${session.dateFin}`;
    const heuresStr = session.heureDebut && session.heureFin ? `  -  ${session.heureDebut} - ${session.heureFin}` : "";
    doc.text(`Date : ${dateStr}${heuresStr}`, 50, y, { width: 250 });
    if (session.lieu) doc.text(`Lieu : ${session.lieu}`, 310, y, { width: 245 });
    y += 16;
    doc.text(`Type : ${session.typeFormation}`, 50, y, { width: 250 });
    if (session.formateur) doc.text(`Formateur : ${session.formateur}`, 310, y, { width: 245 });
    y += 16;
    doc.text(`Nombre de stagiaires : ${stagiaires2.length}`, 50, y, { width: 505 });
    y += 30;
    const colWidths = [30, 155, 110, 85, 55, 55, 25];
    const colX = [40, 70, 225, 335, 420, 475, 530];
    const tableHeaders = ["N", "Nom complet", "Formation", "Financement", "Matin", "Apres-midi", ""];
    const drawHeaders = (yy) => {
      doc.rect(40, yy, 515, 22).fill(colors.navy);
      doc.fillColor(colors.white).fontSize(8).font("Helvetica-Bold");
      tableHeaders.forEach((h, i) => {
        const align = i >= 4 ? "center" : "left";
        doc.text(h, colX[i], yy + 7, { width: colWidths[i], align });
      });
    };
    drawHeaders(y);
    y += 22;
    stagiaires2.forEach((s, idx) => {
      const rowH = 28;
      const bg = idx % 2 === 0 ? colors.white : "#f8faff";
      doc.rect(40, y, 515, rowH).fill(bg).stroke(colors.border);
      const fullName2 = `${(s.prenom ?? "").trim()} ${s.nom.trim()}`.trim().toUpperCase();
      const formation = s.formation ?? "-";
      const financement = s.financement ?? "-";
      doc.fillColor(colors.dark).fontSize(8).font("Helvetica");
      doc.text(String(idx + 1), colX[0], y + 10, { width: colWidths[0], align: "center" });
      doc.text(fullName2, colX[1], y + 10, { width: colWidths[1] - 4 });
      doc.text(formation, colX[2], y + 10, { width: colWidths[2] - 4 });
      doc.text(financement, colX[3], y + 10, { width: colWidths[3] - 4 });
      [colX[4], colX[5]].forEach((cx) => {
        doc.rect(cx + 15, y + 8, 12, 12).stroke(colors.navy);
      });
      doc.moveTo(colX[6] + 2, y + 22).lineTo(colX[6] + colWidths[6] - 2, y + 22).stroke(colors.gray);
      y += rowH;
      if (y > 750 && idx < stagiaires2.length - 1) {
        doc.addPage();
        y = 40;
        drawHeaders(y);
        y += 22;
      }
    });
    y += 20;
    if (y > 700) {
      doc.addPage();
      y = 40;
    }
    doc.rect(40, y, 515, 70).fill("#fffbeb").stroke(colors.gold);
    y += 10;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text("Signature du formateur / responsable pedagogique :", 50, y, { width: 505 });
    y += 14;
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("Nom et prenom : ______________________________________", 50, y, { width: 250 });
    doc.text("Date : ______________________________", 310, y, { width: 245 });
    y += 20;
    doc.text("Signature :", 50, y, { width: 100 });
    doc.moveTo(120, y + 14).lineTo(340, y + 14).stroke(colors.gray);
    drawDocumentFooter(doc, organisme ?? {}, "Conforme aux exigences Qualiopi");
    doc.end();
  });
}
async function generatePartenairesPdf(partenaires2, organisme) {
  const logoBuffer = await loadOrganismeLogo(organisme);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument2({ size: "A4", margin: 40, layout: "portrait" });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    const colors = buildPdfColors(organisme);
    drawDocumentHeader(doc, organisme ?? {}, "ANNUAIRE\nPARTENAIRES", `${partenaires2.length} contact${partenaires2.length > 1 ? "s" : ""}`, logoBuffer);
    let y = 120;
    doc.rect(40, y, 515, 40).fill("#f0f4ff");
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica").text(
      "Voici une s\xE9lection de partenaires professionnels que nous recommandons pour vous accompagner dans vos d\xE9marches. N'h\xE9sitez pas \xE0 les contacter de notre part.",
      50,
      y + 10,
      { width: 495, align: "center" }
    );
    y += 55;
    const grouped = {};
    for (const p of partenaires2) {
      if (!grouped[p.categorie]) grouped[p.categorie] = [];
      grouped[p.categorie].push(p);
    }
    const orderedCats = [
      "cabinet_comptable",
      "assurance",
      "medecin",
      "prefecture",
      "auto_ecole",
      "banque",
      "avocat",
      "autre"
    ].filter((cat) => grouped[cat]?.length);
    for (const cat of orderedCats) {
      const items = grouped[cat];
      const catLabel = CATEGORIE_LABELS[cat] ?? cat;
      const catColor = CATEGORIE_COLORS[cat] ?? colors.gray;
      if (y > 680) {
        doc.addPage();
        y = 40;
      }
      doc.rect(40, y, 515, 24).fill(catColor);
      doc.fillColor(colors.white).fontSize(11).font("Helvetica-Bold").text(`${catLabel}  (${items.length})`, 50, y + 6, { width: 495 });
      y += 32;
      for (const p of items) {
        let cardH = 60;
        if (p.adresse || p.ville) cardH += 14;
        if (p.horaires) cardH += 14;
        if (p.tarifs) cardH += 14;
        if (p.notes) cardH += 14;
        if (y + cardH > 760) {
          doc.addPage();
          y = 40;
        }
        const cardTop = y;
        doc.rect(40, y, 515, cardH).fill("#fafafa").stroke(colors.border);
        doc.rect(40, y, 4, cardH).fill(catColor);
        y += 8;
        doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text(p.nom, 54, y, { width: 350 });
        if (p.recommande) {
          doc.fillColor(colors.gold).fontSize(8).font("Helvetica-Bold").text("\u2605 RECOMMAND\xC9", 420, y + 2, { width: 130, align: "right" });
        }
        y += 16;
        const infoParts = [];
        if (p.contact) infoParts.push(`Contact : ${p.contact}`);
        if (p.specialite) infoParts.push(p.specialite);
        if (infoParts.length) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(infoParts.join("  |  "), 54, y, { width: 495 });
          y += 14;
        }
        const contactParts = [];
        if (p.telephone) contactParts.push(`T\xE9l : ${p.telephone}`);
        if (p.email) contactParts.push(`Email : ${p.email}`);
        if (contactParts.length) {
          doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(contactParts.join("     "), 54, y, { width: 495 });
          y += 14;
        }
        if (p.adresse || p.ville) {
          const addr = [p.adresse, p.codePostal, p.ville].filter(Boolean).join(", ");
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`Adresse : ${addr}`, 54, y, { width: 495 });
          y += 14;
        }
        if (p.siteWeb) {
          doc.fillColor("#2563eb").fontSize(8).font("Helvetica").text(`Web : ${p.siteWeb}`, 54, y, { width: 495 });
          y += 14;
        }
        if (p.horaires) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`Horaires : ${p.horaires}`, 54, y, { width: 495 });
          y += 14;
        }
        if (p.tarifs) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`Tarifs : ${p.tarifs}`, 54, y, { width: 495 });
          y += 14;
        }
        if (p.notes) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica-Oblique").text(p.notes, 54, y, { width: 495 });
          y += 14;
        }
        y = cardTop + cardH + 8;
      }
      y += 8;
    }
    drawDocumentFooter(doc, organisme ?? {}, "Document confidentiel");
    doc.end();
  });
}
async function generatePlanningTheoriquePdf(data) {
  const logoBuffer = await loadOrganismeLogo(data.organisme);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument2({ size: "A4", layout: "landscape", margin: 30 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    const colors = buildPdfColors(data.organisme);
    const pageW = 842;
    const margin = 30;
    const contentW = pageW - margin * 2;
    doc.rect(0, 0, pageW, 80).fill(colors.navy);
    doc.fillColor(colors.white).fontSize(18).font("Helvetica-Bold").text(data.titre.toUpperCase(), margin, 15, { width: contentW, align: "center" });
    const formuleLabel = data.formule === "jour" ? "JOUR" : data.formule === "soir" ? "SOIR" : "WEEKEND";
    const formuleColor = FORMULE_COLORS[data.formule] ?? FORMULE_COLORS.jour;
    doc.fillColor(formuleColor.text).fontSize(12).text(`FORMULE ${formuleLabel} \u2014 ${data.heureDebut} \xE0 ${data.heureFin}`, margin, 42, { width: contentW, align: "center" });
    doc.fillColor("#d1d5db").fontSize(9).text(`Du ${formatDateFrPdf(data.dateDebut)} au ${formatDateFrPdf(data.dateFin)}`, margin, 58, { width: contentW, align: "center" });
    if (data.organisme?.nom) {
      doc.fillColor("#9ca3af").fontSize(8).text(data.organisme.nom, margin, 68, { width: contentW, align: "center" });
    }
    let y = 95;
    const allDates = Array.from(new Set(data.creneaux.map((c) => c.date))).sort();
    const weeks = [];
    let currentWeek = [];
    allDates.forEach((d, i) => {
      currentWeek.push(d);
      const dayOfWeek = new Date(d).getDay();
      const nextDate = allDates[i + 1];
      if (!nextDate || dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6) {
        weeks.push(currentWeek);
        currentWeek = [];
      } else {
        const nextDay = new Date(nextDate).getDay();
        if (nextDay <= dayOfWeek && nextDay !== 0) {
          weeks.push(currentWeek);
          currentWeek = [];
        }
      }
    });
    if (currentWeek.length > 0) weeks.push(currentWeek);
    weeks.forEach((week, wi) => {
      const weekCreneaux = data.creneaux.filter((c) => week.includes(c.date));
      const hasSecondaire = weekCreneaux.some((c) => c.colonne === "secondaire");
      const mainType = weekCreneaux.find((c) => c.colonne === "principale")?.formationType ?? "taxi_vtc";
      const mainLabel = mainType === "taxi_vtc" ? "TAXI/VTC" : mainType === "passerelle" ? "PASSERELLE" : mainType.toUpperCase();
      const tableHeight = 25 + week.length * 22;
      if (y + tableHeight + 30 > 560) {
        doc.addPage({ size: "A4", layout: "landscape", margin: 30 });
        y = 30;
      }
      const bgColor = FORMATION_BG[mainType] ?? FORMATION_BG.taxi_vtc;
      doc.rect(margin, y, contentW, 22).fill(bgColor);
      doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text(`${mainLabel} \u2014 Semaine ${wi + 1} (${formatDateFrPdf(week[0])} au ${formatDateFrPdf(week[week.length - 1])})`, margin + 8, y + 5);
      y += 22;
      const colWidths = hasSecondaire ? [80, 80, 200, 120, 200, 100] : [80, 100, 350, 150];
      doc.rect(margin, y, contentW, 20).fill("#f3f4f6");
      doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
      let x = margin + 5;
      const weekHeaders = hasSecondaire ? ["Jour", "Date", "Module", "Formateur", "Module (2)", "Formateur (2)"] : ["Jour", "Date", "Module", "Formateur"];
      weekHeaders.forEach((h, i) => {
        doc.text(h, x, y + 5, { width: colWidths[i] });
        x += colWidths[i];
      });
      y += 20;
      week.forEach((date, ri) => {
        const principal = weekCreneaux.find((c) => c.date === date && c.colonne === "principale");
        const secondaire = weekCreneaux.find((c) => c.date === date && c.colonne === "secondaire");
        const d = new Date(date);
        const jourName = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"][d.getDay()];
        if (ri % 2 === 0) doc.rect(margin, y, contentW, 20).fill("#fafafa");
        else doc.rect(margin, y, contentW, 20).fill(colors.white);
        doc.fillColor("#374151").fontSize(8).font("Helvetica-Oblique");
        x = margin + 5;
        doc.text(jourName, x, y + 5, { width: colWidths[0] });
        x += colWidths[0];
        doc.font("Helvetica").text(formatDateFrPdf(date), x, y + 5, { width: colWidths[1] });
        x += colWidths[1];
        if (principal) {
          const modBg = FORMATION_BG[principal.formationType] ?? "#dbeafe";
          doc.rect(x, y + 2, colWidths[2] - 10, 16).fillAndStroke(modBg, modBg);
          doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(principal.module, x + 4, y + 5, { width: colWidths[2] - 15 });
          x += colWidths[2];
          doc.fillColor("#374151").font("Helvetica").text(principal.formateur, x, y + 5, { width: colWidths[3] });
          x += colWidths[3];
        } else {
          doc.fillColor("#d1d5db").text("\u2014", x, y + 5);
          x += colWidths[2] + colWidths[3];
        }
        if (hasSecondaire) {
          if (secondaire) {
            const modBg = FORMATION_BG[secondaire.formationType] ?? "#cffafe";
            doc.rect(x, y + 2, colWidths[4] - 10, 16).fillAndStroke(modBg, modBg);
            doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(secondaire.module, x + 4, y + 5, { width: colWidths[4] - 15 });
            x += colWidths[4];
            doc.fillColor("#374151").font("Helvetica").text(secondaire.formateur, x, y + 5, { width: colWidths[5] });
          } else {
            doc.fillColor("#d1d5db").text("\u2014", x, y + 5);
          }
        }
        y += 20;
      });
      y += 10;
    });
    doc.rect(0, 560, pageW, 35).fill(colors.navy);
    const orgNom = data.organisme?.nom || "";
    doc.fillColor(colors.white).fontSize(7).font("Helvetica").text(orgNom ? `${orgNom} \u2014 Planning th\xE9orique` : "Planning th\xE9orique", margin, 568, { width: contentW, align: "center" });
    const contact = [data.organisme?.telephone, data.organisme?.email].filter(Boolean).join(" | ");
    if (contact) {
      doc.fillColor(colors.gold).fontSize(7).text(contact, margin, 578, { width: contentW, align: "center" });
    }
    doc.end();
  });
}
async function generatePlanningPratiquePdf(data) {
  const logoBuffer = await loadOrganismeLogo(data.organisme);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument2({ size: "A4", layout: "landscape", margin: 25 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    const colors = buildPdfColors(data.organisme);
    const pageW = 842;
    const margin = 25;
    const contentW = pageW - margin * 2;
    doc.rect(0, 0, pageW, 85).fill(colors.navy);
    doc.fillColor(colors.white).fontSize(16).font("Helvetica-Bold").text(data.titre.toUpperCase(), margin, 12, { width: contentW, align: "center" });
    const datesLabel = data.dates.map((d) => {
      const dt = new Date(d);
      return dt.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }).join(" / ");
    doc.fillColor(colors.gold).fontSize(10).font("Helvetica-Bold").text(datesLabel, margin, 35, { width: contentW, align: "center" });
    let infoLine = "";
    if (data.adresse) infoLine += `\u{1F4CD} ${data.adresse}`;
    if (data.formateurNom) infoLine += `  |  Formateur : ${data.formateurNom}`;
    if (data.formateurTelephone) infoLine += ` (${data.formateurTelephone})`;
    if (infoLine) {
      doc.fillColor("#d1d5db").fontSize(8).font("Helvetica").text(infoLine, margin, 52, { width: contentW, align: "center" });
    }
    if (data.organisme?.nom) {
      doc.fillColor("#9ca3af").fontSize(8).text(data.organisme.nom, margin, 65, { width: contentW, align: "center" });
    }
    let y = 95;
    const sigCols = data.dates.length;
    const fixedW = 60 + 120 + 100 + 80;
    const sigColW = Math.min(90, (contentW - fixedW) / Math.max(sigCols, 1));
    const colWidths = [60, 120, 100, 80, ...data.dates.map(() => sigColW)];
    doc.rect(margin, y, contentW, 28).fill(colors.gold);
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
    let x = margin + 4;
    const tableHeaders = ["INTITUL\xC9", "NOM", "PR\xC9NOM", "HORAIRES"];
    data.dates.forEach((d) => {
      tableHeaders.push(`SIGNATURE
${formatDateFrPdf(d)}`);
    });
    tableHeaders.forEach((h, i) => {
      doc.text(h, x, y + 4, { width: colWidths[i], align: "center" });
      x += colWidths[i];
    });
    y += 28;
    data.creneaux.forEach((c, ri) => {
      if (y + 22 > 560) {
        doc.addPage({ size: "A4", layout: "landscape", margin: 25 });
        y = 30;
        doc.rect(margin, y, contentW, 28).fill(colors.gold);
        doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
        x = margin + 4;
        tableHeaders.forEach((h, i) => {
          doc.text(h, x, y + 4, { width: colWidths[i], align: "center" });
          x += colWidths[i];
        });
        y += 28;
      }
      const rowBg = ri % 2 === 0 ? colors.white : "#f9fafb";
      doc.rect(margin, y, contentW, 20).fill(rowBg);
      doc.moveTo(margin, y + 20).lineTo(margin + contentW, y + 20).strokeColor(colors.border).lineWidth(0.5).stroke();
      x = margin + 4;
      doc.fontSize(8).font("Helvetica");
      const intBg = c.intitule === "vtc" ? "#cffafe" : c.intitule === "taxi" ? "#fef9c3" : "#dbeafe";
      const intColor = c.intitule === "vtc" ? "#0e7490" : c.intitule === "taxi" ? "#92400e" : "#1e40af";
      doc.rect(x, y + 3, colWidths[0] - 8, 14).fillAndStroke(intBg, intBg);
      doc.fillColor(intColor).font("Helvetica-Bold").text(c.intitule?.toUpperCase() ?? "", x + 2, y + 5, { width: colWidths[0] - 10, align: "center" });
      x += colWidths[0];
      doc.fillColor(colors.dark).font("Helvetica-Bold").text(c.stagiaireNom ?? "\u2014", x, y + 5, { width: colWidths[1] });
      x += colWidths[1];
      doc.fillColor("#374151").font("Helvetica").text(c.stagiairePrenom ?? "\u2014", x, y + 5, { width: colWidths[2] });
      x += colWidths[2];
      doc.fillColor(colors.gray).font("Helvetica").text(`${c.heureDebut} \xE0 ${c.heureFin}`, x, y + 5, { width: colWidths[3], align: "center" });
      x += colWidths[3];
      data.dates.forEach((_, si) => {
        doc.rect(x + 4, y + 3, colWidths[4 + si] - 8, 14).strokeColor("#d1d5db").lineWidth(0.5).stroke();
        x += colWidths[4 + si];
      });
      y += 20;
    });
    const footerY = Math.max(y + 15, 560);
    doc.rect(0, footerY, pageW, 35).fill(colors.navy);
    const orgNom = data.organisme?.nom || "";
    doc.fillColor(colors.white).fontSize(7).font("Helvetica").text(orgNom ? `${orgNom} \u2014 Planning pratique` : "Planning pratique", margin, footerY + 8, { width: contentW, align: "center" });
    const contact = [data.organisme?.telephone, data.organisme?.email].filter(Boolean).join(" | ");
    if (contact) {
      doc.fillColor(colors.gold).fontSize(7).text(contact, margin, footerY + 18, { width: contentW, align: "center" });
    }
    doc.end();
  });
}

// server/qualiopiDocService.ts
init_documentTemplate();
var FORMULES_DUREES = {
  "Initiale Jour": 90,
  "Initiale Soir": 60,
  "Initiale Week-end": 60,
  "Passerelle": 30,
  "Mobilit\xE9": 35,
  "Formation Continue": 14
};
function resolveDureeFormation(stagiaire, sessionDureeHeures) {
  if (stagiaire.dureePersonnalisee && stagiaire.dureePersonnalisee > 0) {
    return { duree: stagiaire.dureePersonnalisee, formuleNom: stagiaire.formule ?? null };
  }
  if (stagiaire.formule && FORMULES_DUREES[stagiaire.formule]) {
    return { duree: FORMULES_DUREES[stagiaire.formule], formuleNom: stagiaire.formule };
  }
  if (sessionDureeHeures && sessionDureeHeures > 0) {
    return { duree: sessionDureeHeures, formuleNom: null };
  }
  return { duree: null, formuleNom: null };
}
function formatDateFr(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return dateStr;
  }
}
function fullName(s) {
  return `${(s.prenom ?? "").trim()} ${s.nom.trim()}`.trim();
}
function today() {
  return todayFr();
}
function drawHeader(doc, org, docTitle, logoBuffer) {
  drawDocumentHeader(doc, org, docTitle, void 0, logoBuffer);
}
function drawFooter(doc, org, mention) {
  drawDocumentFooter(doc, org, mention || "Document conforme aux exigences Qualiopi");
}
function drawSectionTitle2(doc, y, title) {
  return drawSectionTitle(doc, y, title);
}
function drawInfoBox2(doc, y, lines, colors) {
  return drawInfoBox(doc, y, lines, colors);
}
async function generateBulletinInscription(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "BULLETIN\nD'INSCRIPTION", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "INFORMATIONS DU CANDIDAT");
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Pr\xE9nom", value: stagiaire.prenom || "\u2014" },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone },
    { label: "Email", value: stagiaire.email || "\u2014" },
    ...stagiaire.adresse ? [{ label: "Adresse", value: stagiaire.adresse }] : [],
    ...stagiaire.codePostal || stagiaire.ville ? [{ label: "Code postal / Ville", value: `${stagiaire.codePostal || ""} ${stagiaire.ville || ""}`.trim() }] : []
  ]);
  y = drawSectionTitle2(doc, y, "FORMATION CHOISIE");
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: stagiaire.formation || "\u2014" },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Type de formation", value: session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : []
  ]);
  y = drawSectionTitle2(doc, y, "MODE DE FINANCEMENT");
  y = drawInfoBox2(doc, y, [
    { label: "Financement", value: stagiaire.financement || "\u2014" },
    { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} \u20AC` : "\u2014" }
  ]);
  y += 10;
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text("En signant ce bulletin, je d\xE9clare avoir pris connaissance des conditions g\xE9n\xE9rales de vente et du r\xE8glement int\xE9rieur.", 50, y, { width: 495, lineBreak: false });
  y += 20;
  y = ensureSignatureSpace(doc, y, org, "BULLETIN\nD'INSCRIPTION", "Bulletin d'inscription \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du candidat", name: fullName(stagiaire), mention: "(pr\xE9c\xE9d\xE9e de la mention \xAB Lu et approuv\xE9 \xBB)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Bulletin d'inscription \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateConventionFormation(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "CONVENTION\nDE FORMATION", logoBuffer);
  let y = 125;
  const convYear = (/* @__PURE__ */ new Date()).getFullYear();
  const convNumero = `CONV-${convYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica").text(`Convention n\xB0 : ${convNumero}`, 50, y);
  y += 20;
  y = drawSectionTitle2(doc, y, "ARTICLE 1 \u2014 OBJET");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text(`La pr\xE9sente convention a pour objet la r\xE9alisation de l'action de formation suivante, conform\xE9ment aux dispositions de l'article L.6353-1 du Code du travail :`, 50, y, { width: 495, lineBreak: false });
  y += 30;
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: stagiaire.formation || "\u2014" },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Type", value: session.typeFormation },
    { label: "Objectifs", value: "Acquisition des comp\xE9tences n\xE9cessaires \xE0 l'exercice de la profession" },
    { label: "Contenu", value: "Programme conforme \xE0 la r\xE9glementation en vigueur" },
    { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 2 \u2014 DUR\xC9E ET DATES");
  const { duree: convDuree, formuleNom: convFormule } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const modaliteLabel = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Pr\xE9sentiel";
  const convRows = [
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    { label: "Modalit\xE9", value: modaliteLabel }
  ];
  if (convDuree) convRows.unshift({ label: "Dur\xE9e totale", value: `${convDuree} heures` });
  if (convFormule) convRows.splice(convDuree ? 1 : 0, 0, { label: "Formule", value: convFormule });
  if (session.formateur) convRows.push({ label: "Formateur", value: session.formateur });
  y = drawInfoBox2(doc, y, convRows);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 3 \u2014 MOYENS P\xC9DAGOGIQUES ET TECHNIQUES");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 Supports de cours remis aux stagiaires\n\u2022 Exercices pratiques et mises en situation\n\u2022 Salle de formation \xE9quip\xE9e\n\u2022 V\xE9hicule(s) de formation pour la pratique", 60, y, { width: 485, lineBreak: false });
  y += 55;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 4 \u2014 MODALIT\xC9S D'\xC9VALUATION");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 \xC9valuation de positionnement en d\xE9but de formation\n\u2022 \xC9valuations interm\xE9diaires en cours de formation\n\u2022 \xC9valuation finale des acquis\n\u2022 Attestation de fin de formation remise au stagiaire", 60, y, { width: 485, lineBreak: false });
  y += 55;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 5 \u2014 PRIX ET MODALIT\xC9S DE R\xC8GLEMENT");
  y = drawInfoBox2(doc, y, [
    { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} \u20AC TTC` : "Selon devis" },
    { label: "Financement", value: stagiaire.financement || "\u2014" },
    ...stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N\xB0 dossier CPF", value: stagiaire.numeroCMA }] : [],
    { label: "Modalit\xE9s", value: "Selon conditions g\xE9n\xE9rales de vente" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 6 \u2014 CONDITIONS DE R\xC9TRACTATION");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Le stagiaire dispose d'un d\xE9lai de r\xE9tractation de 14 jours \xE0 compter de la signature de la pr\xE9sente convention, conform\xE9ment \xE0 l'article L.6353-5 du Code du travail.", 50, y, { width: 495, lineBreak: false });
  y += 30;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 7 \u2014 SANCTION DE LA FORMATION");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\xC0 l'issue de la formation, une attestation de fin de formation sera remise au stagiaire, mentionnant les objectifs, la nature et la dur\xE9e de l'action ainsi que les r\xE9sultats de l'\xE9valuation des acquis.", 50, y, { width: 495, lineBreak: false });
  y += 40;
  y = ensureSignatureSpace(doc, y, org, "CONVENTION\nDE FORMATION", "Convention de formation \u2014 Art. L.6353-1 Code du travail \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  y += 10;
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text("Fait en deux exemplaires originaux.", 50, y, { lineBreak: false, width: 495 });
  y += 16;
  drawSignatureBlock(
    doc,
    y,
    { title: "Le stagiaire", name: fullName(stagiaire), mention: "(pr\xE9c\xE9d\xE9e de \xAB Lu et approuv\xE9 \xBB)" },
    { title: "Pour l'organisme de formation", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Convention de formation \u2014 Art. L.6353-1 Code du travail \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateContratFormation(stagiaire, session, org, contratNumeroParam) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;
  drawHeader(doc, org, "CONTRAT DE\nFORMATION PROFESSIONNELLE", logoBuffer);
  let y = PDF_LAYOUT.contentStartY;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text(`Pr\xE9paration \xE0 l'examen : ${stagiaire.formation || session.titre}`, margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 16;
  const resolvedContratNumero = contratNumeroParam || `CONT-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(stagiaire.id).padStart(3, "0")}-${String(session.id).padStart(3, "0")}`;
  doc.fillColor(colors.gold).fontSize(9).font("Helvetica-Bold").text(`N\xB0 ${resolvedContratNumero}`, margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 14;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("(Articles L.6353-3 \xE0 L.6353-7 du Code du travail \u2014 Financement personnel)", margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 16;
  y = drawSectionTitle2(doc, y, "SECTION 1 \u2014 IDENTIFICATION DU STAGIAIRE");
  const adresseComplete = [stagiaire.adresse, [stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(" ")].filter(Boolean).join(" \u2014 ") || "\u2014";
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: fullName(stagiaire) },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone || "\u2014" },
    { label: "Email", value: stagiaire.email || "\u2014" },
    { label: "Adresse", value: adresseComplete },
    { label: "Mode de financement", value: stagiaire.financement || "\u2014" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "SECTION 2 \u2014 OBJET DU CONTRAT");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    `Le pr\xE9sent contrat a pour objet la participation du stagiaire \xE0 la formation : ${stagiaire.formation || session.titre}.
Objectif : pr\xE9parer le stagiaire \xE0 l'examen d'acc\xE8s \xE0 la profession conform\xE9ment \xE0 la r\xE9glementation en vigueur.`,
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "SECTION 3 \u2014 DUR\xC9E ET ORGANISATION");
  const { duree: dureeResolue, formuleNom } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const dureeLabel = dureeResolue ? `${dureeResolue} heures` : "\u2014";
  const section3Rows = [
    { label: "Dur\xE9e totale", value: dureeLabel },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Lieu", value: session.lieu || [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") || "\u2014" }
  ];
  if (formuleNom) section3Rows.splice(1, 0, { label: "Formule", value: formuleNom });
  y = drawInfoBox2(doc, y, section3Rows, colors);
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 4 \u2014 D\xC9LAI D'ACC\xC8S");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    `L'entr\xE9e en formation intervient le ${formatDateFr(session.dateDebut)}, sous r\xE9serve de validation du dossier administratif et de la disponibilit\xE9 des places.`,
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 50);
  y = drawSectionTitle2(doc, y, "SECTION 5 \u2014 PROGRAMME");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("Le programme d\xE9taill\xE9 de la formation est remis au stagiaire avant l'entr\xE9e en formation.", margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "SECTION 6 \u2014 MOYENS P\xC9DAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "La formation est dispens\xE9e par des formateurs qualifi\xE9s. Les moyens p\xE9dagogiques comprennent :\n\u2022 Supports p\xE9dagogiques  \u2022 QCM  \u2022 Examens blancs  \u2022 Salles \xE9quip\xE9es  \u2022 Vid\xE9oprojecteur",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "SECTION 7 \u2014 MODALIT\xC9S DE SUIVI");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Le suivi est assur\xE9 par : feuilles d'\xE9margement, \xE9valuations p\xE9dagogiques, examens blancs.\nUne attestation de fin de formation est remise au stagiaire.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 8 \u2014 PRIX DE LA FORMATION");
  y = drawInfoBox2(doc, y, [
    { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} \u20AC` : "Selon devis" }
  ], colors);
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 9 \u2014 MODALIT\xC9S DE PAIEMENT");
  y = drawInfoBox2(doc, y, [
    { label: "Modalit\xE9", value: stagiaire.financement || "\u2014" }
  ], colors);
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 10 \u2014 D\xC9LAI DE R\xC9TRACTATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Le stagiaire dispose d'un d\xE9lai de 14 jours \xE0 compter de la signature du pr\xE9sent contrat pour exercer son droit de r\xE9tractation, conform\xE9ment \xE0 l'article L.6353-5 du Code du travail.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 11 \u2014 ABANDON OU R\xC9SILIATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "En cas d'abandon de la formation par le stagiaire, seules les prestations effectivement dispens\xE9es sont dues au prorata temporis.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = ensureSignatureSpace(doc, y, org, "CONTRAT DE\nFORMATION", "Contrat de formation professionnelle \u2014 Art. L.6353-3 \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`Fait \xE0 ${org.ville || "\u2014"}, le ${today()}`, margin, y, { width: contentWidth, lineBreak: false });
  y += 16;
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: '(pr\xE9c\xE9d\xE9e de la mention "Lu et approuv\xE9")' },
    { title: "Cachet et signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Contrat de formation professionnelle \u2014 Art. L.6353-3 Code du travail \u2014 Conforme Qualiopi & DREETS");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateConvocation(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "CONVOCATION\n\xC0 LA FORMATION", logoBuffer);
  let y = 125;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text(`${fullName(stagiaire)}`, 50, y);
  y += 14;
  doc.fillColor(colors.gray).fontSize(9).font("Helvetica");
  if (stagiaire.ville) {
    doc.text(stagiaire.ville, 50, y, { lineBreak: false });
    y += 14;
  }
  if (stagiaire.email) {
    doc.text(stagiaire.email, 50, y, { lineBreak: false });
    y += 14;
  }
  if (stagiaire.phone) {
    doc.text(stagiaire.phone, 50, y, { lineBreak: false });
    y += 14;
  }
  y += 15;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text(`Objet : Convocation \xE0 la formation \xAB ${session.titre} \xBB`, 50, y, { width: 495, lineBreak: false });
  y += 25;
  doc.text(`Madame, Monsieur ${fullName(stagiaire)},`, 50, y, { width: 495, lineBreak: false });
  y += 20;
  doc.text(`Nous avons le plaisir de vous confirmer votre inscription \xE0 la formation suivante :`, 50, y, { width: 495, lineBreak: false });
  y += 20;
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: stagiaire.formation || "\u2014" },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Type", value: session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Dur\xE9e totale", value: (() => {
      const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
      return duree ? `${duree} heures` : "\u2014";
    })() },
    { label: "Lieu", value: session.lieu || "\xC0 confirmer" },
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : []
  ]);
  y += 5;
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text("Documents \xE0 apporter le jour de la formation :", 50, y);
  y += 16;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 Pi\xE8ce d'identit\xE9 en cours de validit\xE9\n\u2022 Permis de conduire\n\u2022 Photo d'identit\xE9\n\u2022 Justificatif de domicile de moins de 3 mois\n\u2022 Tout document relatif \xE0 votre financement", 60, y, { width: 485, lineBreak: false });
  y += 70;
  doc.text("Nous vous prions de bien vouloir confirmer votre pr\xE9sence en retournant ce document sign\xE9.", 50, y, { width: 495, lineBreak: false });
  y += 25;
  doc.fillColor("#111827").text(`Cordialement,
${org.nom}`, 50, y);
  y += 35;
  y = ensureSignatureSpace(doc, y, org, "CONVOCATION", "Convocation \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire) },
    { title: "Cachet de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Convocation \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateReglementInterieur(session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "R\xC8GLEMENT\nINT\xC9RIEUR", logoBuffer);
  let y = 125;
  doc.rect(50, y, 495, 22).fill(colors.light);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("R\xE9f\xE9rence l\xE9gale : Articles L.6352-3 et L.6352-4 du Code du travail", 60, y + 7, { width: 475, lineBreak: false });
  y += 30;
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text(`Le pr\xE9sent r\xE8glement int\xE9rieur s'applique \xE0 l'ensemble des stagiaires inscrits aux formations dispens\xE9es par ${org.nom} (ci-apr\xE8s d\xE9nomm\xE9 \xAB l'organisme \xBB). Il d\xE9finit les r\xE8gles relatives \xE0 l'hygi\xE8ne, la s\xE9curit\xE9, la discipline et les sanctions applicables.`, 50, y, { width: 495, lineBreak: false });
  y += 35;
  y = drawSectionTitle2(doc, y, "ARTICLE 1 \u2014 OBJET ET CHAMP D'APPLICATION");
  y = drawInfoBox2(doc, y, [
    { label: "Champ d'application", value: `Toute personne inscrite \xE0 une formation dispens\xE9e par ${org.nom}` },
    { label: "Entr\xE9e en vigueur", value: "D\xE8s la signature du bulletin d'inscription" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 2 \u2014 HYGI\xC8NE ET S\xC9CURIT\xC9");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text([
    "\u2022 Respecter les consignes de s\xE9curit\xE9 affich\xE9es dans les locaux.",
    "\u2022 Il est interdit de fumer dans les locaux de formation.",
    "\u2022 Signaler imm\xE9diatement tout incident ou accident au responsable de formation.",
    "\u2022 L'acc\xE8s aux locaux est strictement r\xE9serv\xE9 aux heures de formation.",
    "\u2022 Respecter les r\xE8gles d'hygi\xE8ne \xE9l\xE9mentaires en toutes circonstances."
  ].join("\n"), 60, y, { width: 480, lineBreak: false });
  y += 72;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 3 \u2014 DISCIPLINE G\xC9N\xC9RALE");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text([
    "\u2022 Respecter scrupuleusement les horaires de formation.",
    "\u2022 Toute absence doit \xEAtre justifi\xE9e et signal\xE9e au plus t\xF4t \xE0 l'organisme.",
    "\u2022 L'utilisation du t\xE9l\xE9phone portable est interdite pendant les cours.",
    "\u2022 Adopter un comportement respectueux envers les formateurs et les autres stagiaires.",
    "\u2022 Toute forme de harc\xE8lement ou de discrimination est strictement interdite."
  ].join("\n"), 60, y, { width: 480, lineBreak: false });
  y += 72;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 4 \u2014 SANCTIONS DISCIPLINAIRES");
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text("En cas de manquement au pr\xE9sent r\xE8glement, les sanctions suivantes peuvent \xEAtre appliqu\xE9es, par ordre croissant de gravit\xE9 :", 50, y, { width: 495, lineBreak: false });
  y += 16;
  const sanctions = ["Avertissement oral", "Avertissement \xE9crit", "Exclusion temporaire de la formation", "Exclusion d\xE9finitive de la formation"];
  sanctions.forEach((s, i) => {
    doc.rect(50, y, 495, 18).fill(i % 2 === 0 ? colors.light : "white");
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${i + 1}.`, 58, y + 5, { width: 20, lineBreak: false });
    doc.fillColor("#111827").fontSize(8).font("Helvetica").text(s, 78, y + 5, { width: 460, lineBreak: false });
    y += 18;
  });
  y += 6;
  doc.fillColor("#374151").fontSize(8).font("Helvetica-Oblique").text("Toute sanction est notifi\xE9e par \xE9crit au stagiaire, qui dispose d'un droit de r\xE9ponse.", 50, y, { width: 495, lineBreak: false });
  y += 18;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 5 \u2014 REPR\xC9SENTATION DES STAGIAIRES");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Pour les formations d'une dur\xE9e sup\xE9rieure \xE0 500 heures, les stagiaires \xE9lisent un d\xE9l\xE9gu\xE9 titulaire et un d\xE9l\xE9gu\xE9 suppl\xE9ant. Les d\xE9l\xE9gu\xE9s sont les interlocuteurs des stagiaires aupr\xE8s de l'organisme de formation.", 50, y, { width: 495, lineBreak: false });
  y += 35;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 6 \u2014 PUBLICIT\xC9 DU R\xC8GLEMENT");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Le pr\xE9sent r\xE8glement int\xE9rieur est remis \xE0 chaque stagiaire avant le d\xE9but de la formation. Un exemplaire est affich\xE9 dans les locaux de formation.", 50, y, { width: 495, lineBreak: false });
  y += 30;
  y = ensureSignatureSpace(doc, y, org, "R\xC8GLEMENT\nINT\xC9RIEUR", "R\xE8glement int\xE9rieur \u2014 Art. L.6352-3 Code du travail \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer, 128);
  doc.rect(50, y, 495, 1).fill(colors.navy);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text("ACCUS\xC9 DE R\xC9CEPTION \u2014 SIGNATURE DU STAGIAIRE", 50, y, { width: 495, align: "center" });
  y += 18;
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) ____________________________________________ reconnais avoir pris connaissance du pr\xE9sent r\xE8glement int\xE9rieur et m'engage \xE0 en respecter les dispositions.", 50, y, { width: 495 });
  y += 24;
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text("Date : ___________________________", 50, y, { width: 240, lineBreak: false });
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text("Lieu : ___________________________", 310, y, { width: 235, lineBreak: false });
  y += 20;
  doc.rect(50, y, 220, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Signature du stagiaire :", 58, y + 6, { width: 200, lineBreak: false });
  doc.rect(310, y, 235, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${org.nom} \u2014 Cachet et signature :`, 318, y + 6, { width: 215, lineBreak: false });
  if (cachetBuffer) {
    try {
      doc.image(cachetBuffer, 360, y + 12, { width: 60, height: 35 });
    } catch {
    }
  }
  drawFooter(doc, org, "R\xE8glement int\xE9rieur \u2014 Art. L.6352-3 Code du travail \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateProgrammeFormation(session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "PROGRAMME\nDE FORMATION", logoBuffer);
  let y = 125;
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: "\u2014" },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Type", value: session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Dur\xE9e", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    { label: "Formateur", value: session.formateur || "\u2014" },
    { label: "Modalit\xE9", value: "Pr\xE9sentiel" }
  ]);
  y = drawSectionTitle2(doc, y, "OBJECTIFS P\xC9DAGOGIQUES");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 Acqu\xE9rir les connaissances r\xE9glementaires n\xE9cessaires \xE0 l'exercice de la profession\n\u2022 Ma\xEEtriser les r\xE8gles de s\xE9curit\xE9 routi\xE8re et de conduite professionnelle\n\u2022 Conna\xEEtre la r\xE9glementation sp\xE9cifique au transport de personnes\n\u2022 D\xE9velopper les comp\xE9tences en gestion d'entreprise et relation client\n\u2022 Pr\xE9parer l'examen professionnel", 60, y, { width: 485, lineBreak: false });
  y += 75;
  y = drawSectionTitle2(doc, y, "PUBLIC VIS\xC9 ET PR\xC9REQUIS");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 Public : Toute personne souhaitant exercer la profession de conducteur de taxi, VTC ou VMDTR\n\u2022 Pr\xE9requis : Permis de conduire B en cours de validit\xE9, aptitude m\xE9dicale", 60, y, { width: 485, lineBreak: false });
  y += 35;
  y = drawSectionTitle2(doc, y, "M\xC9THODES P\xC9DAGOGIQUES");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 Cours magistraux et expos\xE9s interactifs\n\u2022 \xC9tudes de cas et mises en situation\n\u2022 Travaux pratiques sur v\xE9hicule\n\u2022 Supports p\xE9dagogiques num\xE9riques et papier\n\u2022 QCM d'entra\xEEnement", 60, y, { width: 485, lineBreak: false });
  y += 75;
  y = drawSectionTitle2(doc, y, "MODALIT\xC9S D'\xC9VALUATION");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 \xC9valuation de positionnement en d\xE9but de formation\n\u2022 \xC9valuations formatives en cours de formation (QCM, exercices)\n\u2022 \xC9valuation sommative en fin de formation\n\u2022 Attestation de fin de formation", 60, y, { width: 485, lineBreak: false });
  drawFooter(doc, org, "Programme de formation \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateLivretAccueil(session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "LIVRET\nD'ACCUEIL", logoBuffer);
  let y = 125;
  doc.fillColor(colors.navy).fontSize(12).font("Helvetica-Bold").text(`Bienvenue chez ${org.nom} !`, 50, y, { width: 495, align: "center", lineBreak: false });
  y += 30;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text(`Nous sommes heureux de vous accueillir pour votre formation \xAB ${session.titre} \xBB. Ce livret contient toutes les informations pratiques pour le bon d\xE9roulement de votre parcours.`, 50, y, { width: 495, lineBreak: false });
  y += 35;
  y = drawSectionTitle2(doc, y, "VOTRE FORMATION");
  const attDuree = session.dureeHeures || null;
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: session.titre },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Dur\xE9e", value: attDuree ? `${attDuree} heures` : "\u2014" },
    { label: "Lieu", value: session.lieu || "\u2014" }
  ]);
  y = drawSectionTitle2(doc, y, "INFORMATIONS PRATIQUES");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("\u2022 Accueil : Pr\xE9sentez-vous 15 minutes avant le d\xE9but de la formation\n\u2022 Pause d\xE9jeuner : 12h30 \u2014 13h30 (restauration \xE0 proximit\xE9)\n\u2022 Stationnement : Parking gratuit disponible\n\u2022 Wi-Fi : R\xE9seau disponible dans les locaux\n\u2022 Mat\xE9riel : Un support de cours vous sera remis", 60, y, { width: 485, lineBreak: false });
  y += 75;
  y = drawSectionTitle2(doc, y, "VOS CONTACTS");
  y = drawInfoBox2(doc, y, [
    { label: "Accueil", value: org.telephone || "\u2014" },
    { label: "Email", value: org.email || "\u2014" },
    { label: "Adresse", value: [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") },
    { label: "Site web", value: org.siteWeb || "\u2014" }
  ]);
  y = drawSectionTitle2(doc, y, "ENGAGEMENT QUALIT\xC9");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text(`${org.nom} est engag\xE9 dans une d\xE9marche qualit\xE9 conforme au r\xE9f\xE9rentiel national Qualiopi. Votre satisfaction est notre priorit\xE9. N'h\xE9sitez pas \xE0 nous faire part de vos remarques.`, 50, y, { width: 495, lineBreak: false });
  y += 30;
  doc.rect(50, y, 495, 1).fill(colors.navy);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text("SIGNATURE DU STAGIAIRE", 50, y, { width: 495, align: "center" });
  y += 18;
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) ____________________________________________ atteste avoir re\xE7u et pris connaissance du pr\xE9sent livret d'accueil.", 50, y, { width: 495 });
  y += 20;
  doc.fillColor("#374151").fontSize(9).font("Helvetica").text("Date : ___________________________", 50, y, { width: 240, lineBreak: false });
  y += 20;
  doc.rect(50, y, 220, 50).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Signature stagiaire :", 58, y + 6, { width: 200, lineBreak: false });
  drawFooter(doc, org, "Livret d'accueil \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateEvaluationIntermediaire(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "\xC9VALUATION\nINTERM\xC9DIAIRE", logoBuffer);
  let y = 125;
  y = drawInfoBox2(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    { label: "Formation", value: stagiaire.formation || session.titre },
    { label: "Date de l'\xE9valuation", value: today() },
    ...session.formateur ? [{ label: "Nom du formateur", value: session.formateur }] : []
  ]);
  y = drawSectionTitle2(doc, y, "\xC9VALUATION DES ACQUIS EN COURS DE FORMATION");
  ;
  const competences = [
    "R\xE9glementation du transport de personnes",
    "S\xE9curit\xE9 routi\xE8re",
    "Gestion d'entreprise",
    "Relation client et communication",
    "Connaissance du territoire",
    "Conduite professionnelle"
  ];
  const niveaux = ["Non acquis", "En cours", "Acquis", "Ma\xEEtris\xE9"];
  const colW = [220, 65, 65, 65, 65];
  const colX = [50, 270, 335, 400, 465];
  doc.rect(50, y, 495, 20).fill(colors.navy);
  doc.fillColor("white").fontSize(8).font("Helvetica-Bold");
  doc.text("Comp\xE9tence", colX[0] + 5, y + 5, { width: colW[0], lineBreak: false });
  niveaux.forEach((n, i) => {
    doc.text(n, colX[i + 1], y + 5, { width: colW[i + 1], align: "center", lineBreak: false });
  });
  y += 20;
  competences.forEach((comp, idx) => {
    const bg = idx % 2 === 0 ? "white" : colors.light;
    doc.rect(50, y, 495, 22).fill(bg).stroke("#e5e7eb");
    doc.fillColor("#111827").fontSize(9).font("Helvetica").text(comp, colX[0] + 5, y + 6, { width: colW[0], lineBreak: false });
    niveaux.forEach((_, i) => {
      doc.rect(colX[i + 1] + 22, y + 4, 14, 14).stroke(colors.navy);
    });
    y += 22;
  });
  y += 20;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "OBSERVATIONS DU FORMATEUR");
  doc.rect(50, y, 495, 80).stroke("#e5e7eb");
  y += 90;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "PLAN D'ACTION / AXES D'AM\xC9LIORATION");
  doc.rect(50, y, 495, 60).stroke("#e5e7eb");
  y += 70;
  y = ensureSignatureSpace(doc, y, org, "\xC9VALUATION\nINTERM\xC9DIAIRE", "\xC9valuation interm\xE9diaire \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du formateur" },
    { title: "Signature du stagiaire", name: fullName(stagiaire) },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "\xC9valuation interm\xE9diairee \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationAssiduite(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION\nD'ASSIDU\xCFT\xC9", logoBuffer);
  let y = 125;
  const assidYear = (/* @__PURE__ */ new Date()).getFullYear();
  const assidNumero = `ASSID-${assidYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`R\xE9f. : ${assidNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
  y += 20;
  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text("ATTESTATION D'ASSIDU\xCFT\xC9", 50, y, { width: 495, align: "center", lineBreak: false });
  y += 30;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text(`Je soussign\xE9(e), repr\xE9sentant(e) de ${org.nom}, organisme de formation d\xE9clar\xE9 sous le num\xE9ro ${org.nda}, certifie que :`, 50, y, { width: 495, lineBreak: false });
  y += 35;
  const { duree: assidDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const assidModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Pr\xE9sentiel";
  y = drawInfoBox2(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    { label: "Formation", value: stagiaire.formation || "\u2014" },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
    { label: "Type", value: session.typeFormation },
    { label: "Modalit\xE9", value: assidModalite },
    ...assidDuree ? [{ label: "Dur\xE9e totale", value: `${assidDuree} heures` }] : [],
    { label: "P\xE9riode", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : [],
    ...stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N\xB0 dossier CPF", value: stagiaire.numeroCMA }] : []
  ]);
  y += 10;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text("a suivi la formation avec assiduit\xE9 sur l'ensemble de la p\xE9riode indiqu\xE9e.", 50, y, { width: 495, lineBreak: false });
  y += 25;
  doc.text("Cette attestation est d\xE9livr\xE9e pour servir et valoir ce que de droit.", 50, y, { width: 495, lineBreak: false });
  y += 40;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION\nD'ASSIDUIT\xC9", "Attestation d'assiduit\xE9 \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Stagiaire", name: fullName(stagiaire) },
    { title: `Pour ${org.nom}`, name: "Le Directeur / Responsable p\xE9dagogique" },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation d'assiduit\xE9\xE9 \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationFinFormation(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION DE\nFIN DE FORMATION", logoBuffer);
  let y = 125;
  const attfinYear = (/* @__PURE__ */ new Date()).getFullYear();
  const attfinNumero = `ATTFIN-${attfinYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`R\xE9f. : ${attfinNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
  y += 20;
  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text("ATTESTATION DE FIN DE FORMATION", 50, y, { width: 495, align: "center", lineBreak: false });
  y += 30;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text(`Je soussign\xE9(e), repr\xE9sentant(e) de ${org.nom}, organisme de formation enregistr\xE9 sous le num\xE9ro de d\xE9claration d'activit\xE9 ${org.nda}, certifie que :`, 50, y, { width: 495, lineBreak: false });
  y += 40;
  const { duree: attfinDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const attfinModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Pr\xE9sentiel";
  y = drawInfoBox2(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    { label: "Formation", value: stagiaire.formation || session.titre },
    { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
    { label: "Type", value: session.typeFormation },
    { label: "Modalit\xE9", value: attfinModalite },
    ...attfinDuree ? [{ label: "Dur\xE9e totale", value: `${attfinDuree} heures` }] : [],
    { label: "P\xE9riode", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : [],
    ...stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N\xB0 dossier CPF", value: stagiaire.numeroCMA }] : []
  ]);
  y = checkPageBreak(doc, y, 80);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "OBJECTIFS DE LA FORMATION");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Acquisition des comp\xE9tences n\xE9cessaires \xE0 l'exercice de la profession de conducteur de taxi / VTC / VMDTR, conform\xE9ment \xE0 la r\xE9glementation en vigueur.", 50, y, { width: 495, lineBreak: false });
  y += 30;
  y = checkPageBreak(doc, y, 80);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "R\xC9SULTATS DE L'\xC9VALUATION DES ACQUIS");
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Le stagiaire a \xE9t\xE9 \xE9valu\xE9 sur l'ensemble des comp\xE9tences vis\xE9es par la formation.", 50, y, { width: 495, lineBreak: false });
  y += 16;
  doc.text("R\xE9sultat global :   \u2610 Acquis     \u2610 Partiellement acquis     \u2610 Non acquis", 50, y, { lineBreak: false });
  y += 30;
  doc.text("Observations : _______________________________________________________________", 50, y, { width: 495, lineBreak: false });
  y += 35;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION\nFIN DE FORMATION", "Attestation de fin de formation \u2014 Mentions obligatoires Art. L.6353-1 \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Stagiaire", name: fullName(stagiaire) },
    { title: `Pour ${org.nom}`, name: "Le Directeur / Responsable p\xE9dagogique" },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de fin de formation \u2014 Mentions obligatoires Art. L.6353-1 \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationCompetences(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION DE\nCOMP\xC9TENCES", logoBuffer);
  let y = 140;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text(`Je soussign\xE9(e), repr\xE9sentant(e) de ${org.nom}, atteste que :`, 50, y, { width: 495, lineBreak: false });
  y += 25;
  y = drawInfoBox2(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    { label: "Formation", value: stagiaire.formation || session.titre },
    { label: "P\xE9riode", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` }
  ]);
  y = drawSectionTitle2(doc, y, "COMP\xC9TENCES ACQUISES");
  const competences = [
    "R\xE9glementation du transport de personnes",
    "S\xE9curit\xE9 routi\xE8re et pr\xE9vention des risques",
    "Gestion d'entreprise et comptabilit\xE9",
    "Relation client et qualit\xE9 de service",
    "Connaissance du territoire et navigation",
    "Conduite professionnelle et \xE9co-conduite",
    "Langue fran\xE7aise et communication"
  ];
  competences.forEach((comp, idx) => {
    const bg = idx % 2 === 0 ? "white" : colors.light;
    doc.rect(50, y, 495, 20).fill(bg);
    doc.fillColor("#111827").fontSize(9).font("Helvetica").text(`\u2022 ${comp}`, 60, y + 5, { width: 350, lineBreak: false });
    doc.text("\u2610 Acquis   \u2610 Non acquis", 420, y + 5, { width: 120, lineBreak: false });
    y += 20;
  });
  y += 20;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION DE\nCOMP\xC9TENCES", "Attestation de comp\xE9tences \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Stagiaire", name: fullName(stagiaire) },
    { title: "Cachet et signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de comp\xE9tences \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateCertificatRealisation(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "CERTIFICAT DE\nR\xC9ALISATION", logoBuffer);
  let y = 140;
  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text("CERTIFICAT DE R\xC9ALISATION", 50, y, { width: 495, align: "center", lineBreak: false });
  y += 25;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("(Conform\xE9ment aux exigences de tra\xE7abilit\xE9 des actions de formation)", 50, y, { width: 495, align: "center", lineBreak: false });
  y += 25;
  y = drawSectionTitle2(doc, y, "ORGANISME DE FORMATION");
  y = drawInfoBox2(doc, y, [
    { label: "Raison sociale", value: org.nom },
    { label: "N\xB0 SIRET", value: org.siret },
    { label: "N\xB0 d\xE9claration d'activit\xE9", value: org.nda }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "STAGIAIRE");
  y = drawInfoBox2(doc, y, [
    { label: "Nom et pr\xE9nom", value: fullName(stagiaire) },
    ...stagiaire.adresse ? [{ label: "Adresse", value: stagiaire.adresse }] : [],
    ...stagiaire.codePostal || stagiaire.ville ? [{ label: "Code postal / Ville", value: `${stagiaire.codePostal || ""} ${stagiaire.ville || ""}`.trim() }] : [],
    ...stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N\xB0 dossier CPF", value: stagiaire.numeroCMA }] : []
  ]);
  const { duree: certDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const certModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Pr\xE9sentiel";
  const certYear = (/* @__PURE__ */ new Date()).getFullYear();
  const certNumero = `CERT-${certYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`R\xE9f. : ${certNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
  y += 12;
  y = checkPageBreak(doc, y, 80);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ACTION DE FORMATION");
  y = drawInfoBox2(doc, y, [
    { label: "Intitul\xE9", value: stagiaire.formation || session.titre },
    { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1)" },
    { label: "Type", value: session.typeFormation },
    { label: "Modalit\xE9", value: certModalite },
    { label: "Date de d\xE9but", value: formatDateFr(session.dateDebut) },
    { label: "Date de fin", value: formatDateFr(session.dateFin) },
    ...certDuree ? [{ label: "Dur\xE9e effective", value: `${certDuree} heures` }] : [],
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : []
  ]);
  y += 10;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text("Je certifie que l'action de formation d\xE9crite ci-dessus a bien \xE9t\xE9 r\xE9alis\xE9e.", 50, y, { width: 495, lineBreak: false });
  y += 30;
  y = ensureSignatureSpace(doc, y, org, "CERTIFICAT DE\nR\xC9ALISATION", "Certificat de r\xE9alisation \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Stagiaire", name: fullName(stagiaire) },
    { title: "Le repr\xE9sentant de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Certificat de r\xE9alisation \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateQuestionnaireSatisfaction(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "QUESTIONNAIRE\nDE SATISFACTION", logoBuffer);
  let y = 125;
  y = drawInfoBox2(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    { label: "Formation", value: stagiaire.formation || session.titre },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` }
  ]);
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica").text("Merci de r\xE9pondre \xE0 ce questionnaire afin de nous aider \xE0 am\xE9liorer nos formations.", 50, y, { lineBreak: false });
  y += 20;
  const questions = [
    { q: "1. La formation a-t-elle r\xE9pondu \xE0 vos attentes ?", type: "scale" },
    { q: "2. Le contenu \xE9tait-il adapt\xE9 \xE0 vos besoins ?", type: "scale" },
    { q: "3. Les m\xE9thodes p\xE9dagogiques \xE9taient-elles adapt\xE9es ?", type: "scale" },
    { q: "4. Le formateur ma\xEEtrisait-il le sujet ?", type: "scale" },
    { q: "5. Les conditions mat\xE9rielles \xE9taient-elles satisfaisantes ?", type: "scale" },
    { q: "6. La dur\xE9e de la formation \xE9tait-elle adapt\xE9e ?", type: "scale" },
    { q: "7. Les supports de cours \xE9taient-ils de qualit\xE9 ?", type: "scale" },
    { q: "8. Recommanderiez-vous cette formation ?", type: "yesno" }
  ];
  const scaleLabels = ["Pas du tout", "Peu", "Moyennement", "Satisfait", "Tr\xE8s satisfait"];
  questions.forEach((item) => {
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text(item.q, 50, y, { width: 495, lineBreak: false });
    y += 16;
    if (item.type === "scale") {
      scaleLabels.forEach((label, i) => {
        const x = 60 + i * 95;
        doc.rect(x, y, 12, 12).stroke(colors.navy);
        doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(label, x + 16, y + 1, { lineBreak: false });
      });
      y += 20;
    } else {
      doc.rect(60, y, 12, 12).stroke(colors.navy);
      doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("Oui", 76, y + 1, { lineBreak: false });
      doc.rect(130, y, 12, 12).stroke(colors.navy);
      doc.text("Non", 146, y + 1, { lineBreak: false });
      y += 20;
    }
    y += 5;
  });
  y += 5;
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text("9. Commentaires et suggestions :", 50, y, { lineBreak: false });
  y += 16;
  doc.rect(50, y, 495, 60).stroke("#e5e7eb");
  y += 70;
  y = ensureSignatureSpace(doc, y, org, "QUESTIONNAIRE DE\nSATISFACTION", "Questionnaire de satisfaction \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire (facultative)", name: fullName(stagiaire) },
    { title: "Cachet de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Questionnaire de satisfactionn \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateBilanPedagogique(session, org, nbStagiaires) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "BILAN\nP\xC9DAGOGIQUE", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "INFORMATIONS G\xC9N\xC9RALES");
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: session.titre },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Type", value: session.typeFormation },
    { label: "P\xE9riode", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    { label: "Formateur", value: session.formateur || "\u2014" },
    { label: "Nombre de stagiaires", value: String(nbStagiaires) }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "D\xC9ROULEMENT DE LA FORMATION");
  doc.rect(50, y, 495, 60).stroke("#e5e7eb");
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("(\xC0 compl\xE9ter par le formateur)", 55, y + 5, { lineBreak: false });
  y += 68;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "TAUX DE R\xC9USSITE / R\xC9SULTATS");
  const rows = [
    ["Nombre de stagiaires inscrits", String(nbStagiaires)],
    ["Nombre de stagiaires ayant termin\xE9", "___"],
    ["Taux de compl\xE9tion", "___  %"],
    ["Taux de r\xE9ussite \xE0 l'\xE9valuation", "___  %"],
    ["Taux de satisfaction global", "___  / 5"]
  ];
  rows.forEach((row, idx) => {
    const bg = idx % 2 === 0 ? "white" : colors.light;
    doc.rect(50, y, 495, 20).fill(bg);
    doc.fillColor("#111827").fontSize(9).font("Helvetica").text(row[0], 60, y + 5, { width: 350, lineBreak: false });
    doc.fillColor(colors.navy).font("Helvetica-Bold").text(row[1], 420, y + 5, { width: 120, align: "right", lineBreak: false });
    y += 20;
  });
  y += 15;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "POINTS FORTS / AXES D'AM\xC9LIORATION");
  doc.rect(50, y, 495, 60).stroke("#e5e7eb");
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("(\xC0 compl\xE9ter)", 55, y + 5, { lineBreak: false });
  y += 68;
  y = ensureSignatureSpace(doc, y, org, "BILAN\nP\xC9DAGOGIQUE", "Bilan p\xE9dagogique \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du formateur" },
    { title: "Signature du responsable", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Bilan p\xE9dagogique \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationEntreeFormation(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION\nD'ENTR\xC9E EN FORMATION", logoBuffer);
  let y = 125;
  const entreeYear = (/* @__PURE__ */ new Date()).getFullYear();
  const entreeNumero = `ATTENT-${entreeYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`R\xE9f. : ${entreeNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
  y += 20;
  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text("ATTESTATION D'ENTR\xC9E EN FORMATION", 50, y, { width: 495, align: "center", lineBreak: false });
  y += 30;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text(`Je soussign\xE9(e), repr\xE9sentant(e) de ${org.nom}, organisme de formation d\xE9clar\xE9 sous le num\xE9ro ${org.nda}, atteste que :`, 50, y, { width: 495, lineBreak: false });
  y += 35;
  const { duree: entreeDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const entreeModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Pr\xE9sentiel";
  y = drawInfoBox2(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    ...stagiaire.adresse ? [{ label: "Adresse", value: stagiaire.adresse }] : [],
    ...stagiaire.codePostal || stagiaire.ville ? [{ label: "Code postal / Ville", value: `${stagiaire.codePostal || ""} ${stagiaire.ville || ""}`.trim() }] : [],
    { label: "Formation", value: stagiaire.formation || session.titre },
    { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
    { label: "Type", value: session.typeFormation },
    { label: "Modalit\xE9", value: entreeModalite },
    ...entreeDuree ? [{ label: "Dur\xE9e totale", value: `${entreeDuree} heures` }] : [],
    { label: "Date de d\xE9but", value: formatDateFr(session.dateDebut) },
    { label: "Date de fin pr\xE9vue", value: formatDateFr(session.dateFin) },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : [],
    ...stagiaire.financement ? [{ label: "Financement", value: stagiaire.financement }] : [],
    ...stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N\xB0 dossier CPF", value: stagiaire.numeroCMA }] : []
  ]);
  y += 10;
  doc.fillColor("#111827").fontSize(10).font("Helvetica").text("est bien entr\xE9(e) en formation \xE0 la date indiqu\xE9e ci-dessus.", 50, y, { width: 495, lineBreak: false });
  y += 25;
  doc.text("Cette attestation est d\xE9livr\xE9e pour servir et valoir ce que de droit, notamment pour les organismes financeurs.", 50, y, { width: 495, lineBreak: false });
  y += 40;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION D'ENTR\xC9E\nEN FORMATION", "Attestation d'entr\xE9e en formation \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: '(pr\xE9c\xE9d\xE9e de la mention "Lu et approuv\xE9")' },
    { title: `Pour ${org.nom}`, name: "Le Directeur / Responsable p\xE9dagogique" },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation d'entr\xE9e en formationn \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
var DOC_TYPE_INFO = {
  bulletin_inscription: { label: "Bulletin d'inscription", bloc: "inscription", needsStagiaire: true },
  convention: { label: "Convention de formation", bloc: "inscription", needsStagiaire: true },
  contrat: { label: "Contrat de formation", bloc: "inscription", needsStagiaire: true },
  convocation: { label: "Convocation \xE0 la formation", bloc: "inscription", needsStagiaire: true },
  reglement_interieur: { label: "R\xE8glement int\xE9rieur", bloc: "inscription", needsStagiaire: false },
  programme: { label: "Programme de formation", bloc: "inscription", needsStagiaire: false },
  livret_accueil: { label: "Livret d'accueil", bloc: "inscription", needsStagiaire: false },
  evaluation: { label: "\xC9valuation interm\xE9diaire", bloc: "intermediaire", needsStagiaire: true },
  attestation_assiduite: { label: "Attestation d'assiduit\xE9", bloc: "intermediaire", needsStagiaire: true },
  attestation: { label: "Attestation de fin de formation", bloc: "final", needsStagiaire: true },
  attestation_competences: { label: "Attestation de comp\xE9tences", bloc: "final", needsStagiaire: true },
  certificat_realisation: { label: "Certificat de r\xE9alisation", bloc: "final", needsStagiaire: true },
  questionnaire_satisfaction: { label: "Questionnaire de satisfaction", bloc: "final", needsStagiaire: true },
  bilan_pedagogique: { label: "Bilan p\xE9dagogique", bloc: "final", needsStagiaire: false },
  attestation_entree: { label: "Attestation d'entr\xE9e en formation", bloc: "inscription", needsStagiaire: true },
  attestation_entree_fco: { label: "Attestation d'entr\xE9e FCO", bloc: "inscription", needsStagiaire: true },
  attestation_fin_fco: { label: "Attestation de fin FCO", bloc: "final", needsStagiaire: true },
  convocation_fco: { label: "Convocation FCO/Mobilit\xE9", bloc: "inscription", needsStagiaire: true },
  emargement_fco: { label: "Feuille d'\xE9margement FCO", bloc: "intermediaire", needsStagiaire: false },
  attestation_fco_taxi: { label: "Attestation FCO TAXI", bloc: "final", needsStagiaire: true },
  attestation_fco_vtc: { label: "Attestation FCO VTC", bloc: "final", needsStagiaire: true },
  attestation_mobilite: { label: "Attestation Mobilit\xE9 75", bloc: "final", needsStagiaire: true },
  attestation_mobilite_92: { label: "Attestation Mobilit\xE9 92", bloc: "final", needsStagiaire: true },
  contrat_fco_taxi: { label: "Contrat FCO TAXI", bloc: "inscription", needsStagiaire: true },
  contrat_fco_vtc: { label: "Contrat FCO VTC", bloc: "inscription", needsStagiaire: true },
  contrat_mobilite_75: { label: "Contrat Mobilit\xE9 75", bloc: "inscription", needsStagiaire: true },
  contrat_mobilite_92: { label: "Contrat Mobilit\xE9 92", bloc: "inscription", needsStagiaire: true },
  programme_fco_taxi: { label: "Programme d\xE9taill\xE9 FCO TAXI", bloc: "inscription", needsStagiaire: false },
  programme_fco_vtc: { label: "Programme d\xE9taill\xE9 FCO VTC", bloc: "inscription", needsStagiaire: false },
  programme_mobilite_75: { label: "Programme d\xE9taill\xE9 Mobilit\xE9 75", bloc: "inscription", needsStagiaire: false },
  programme_mobilite_92: { label: "Programme d\xE9taill\xE9 Mobilit\xE9 92", bloc: "inscription", needsStagiaire: false },
  reglement_interieur_fco: { label: "R\xE8glement int\xE9rieur FCO/Mobilit\xE9", bloc: "inscription", needsStagiaire: false }
};
async function generateQualiopiDocument(type, stagiaire, session, org, nbStagiaires, contratNumeroParam) {
  switch (type) {
    case "bulletin_inscription":
      return generateBulletinInscription(stagiaire, session, org);
    case "convention":
      return generateConventionFormation(stagiaire, session, org);
    case "contrat":
      return generateContratFormation(stagiaire, session, org, contratNumeroParam);
    case "convocation":
      return generateConvocation(stagiaire, session, org);
    case "reglement_interieur":
      return generateReglementInterieur(session, org);
    case "programme":
      return generateProgrammeFormation(session, org);
    case "livret_accueil":
      return generateLivretAccueil(session, org);
    case "evaluation":
      return generateEvaluationIntermediaire(stagiaire, session, org);
    case "attestation_assiduite":
      return generateAttestationAssiduite(stagiaire, session, org);
    case "attestation":
      return generateAttestationFinFormation(stagiaire, session, org);
    case "attestation_competences":
      return generateAttestationCompetences(stagiaire, session, org);
    case "certificat_realisation":
      return generateCertificatRealisation(stagiaire, session, org);
    case "questionnaire_satisfaction":
      return generateQuestionnaireSatisfaction(stagiaire, session, org);
    case "bilan_pedagogique":
      return generateBilanPedagogique(session, org, nbStagiaires ?? 0);
    case "attestation_entree":
      return generateAttestationEntreeFormation(stagiaire, session, org);
    case "attestation_entree_fco":
      return generateAttestationEntreeFCO(stagiaire, session, org);
    case "attestation_fin_fco":
      return generateAttestationFinFCO(stagiaire, session, org);
    case "convocation_fco":
      return generateConvocationFCO(stagiaire, session, org);
    case "emargement_fco":
      return generateFeuilleEmargementFCO([], session, org);
    case "attestation_fco_taxi":
      return generateAttestationFCOTaxi(stagiaire, session, org);
    case "attestation_fco_vtc":
      return generateAttestationFCOVtc(stagiaire, session, org);
    case "attestation_mobilite":
      return generateAttestationMobilite(stagiaire, session, org);
    case "attestation_mobilite_92":
      return generateAttestationMobilite92(stagiaire, session, org);
    case "contrat_fco_taxi":
      return generateContratFCO(stagiaire, session, org, "FCO TAXI", 14, contratNumeroParam);
    case "contrat_fco_vtc":
      return generateContratFCO(stagiaire, session, org, "FCO VTC", 14, contratNumeroParam);
    case "contrat_mobilite_75":
      return generateContratFCO(stagiaire, session, org, "Mobilit\xE9 TAXI 75", 35, contratNumeroParam);
    case "contrat_mobilite_92":
      return generateContratFCO(stagiaire, session, org, "Mobilit\xE9 TAXI 92", 14, contratNumeroParam);
    case "programme_fco_taxi":
      return generateProgrammeFCO(session, org, "FCO TAXI", 14, [
        "Module A : R\xE9glementation T3P",
        "Module B : Gestion",
        "Module C : S\xE9curit\xE9 routi\xE8re",
        "Module G : R\xE9glementation nationale Taxi"
      ]);
    case "programme_fco_vtc":
      return generateProgrammeFCO(session, org, "FCO VTC", 14, [
        "Module A : R\xE9glementation T3P",
        "Module B : Gestion",
        "Module C : S\xE9curit\xE9 routi\xE8re",
        "Module G : R\xE9glementation nationale VTC"
      ]);
    case "programme_mobilite_75":
      return generateProgrammeFCO(session, org, "Mobilit\xE9 TAXI 75", 35, [
        "Module F : R\xE9glementation locale Taxi 75",
        "Module G : R\xE9glementation nationale Taxi"
      ]);
    case "programme_mobilite_92":
      return generateProgrammeFCO(session, org, "Mobilit\xE9 TAXI 92", 14, [
        "Module F : R\xE9glementation locale Taxi 92",
        "Module G : R\xE9glementation nationale Taxi"
      ]);
    case "reglement_interieur_fco":
      return generateReglementInterieurFCO(session, org);
    default:
      throw new Error(`Type de document inconnu : ${type}`);
  }
}
async function generateSituationFinanciere(stagiaire, session, org, paiements, montantTotal) {
  const logoBuffer = await loadOrganismeLogo(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "SITUATION\nFINANCI\xC8RE", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "STAGIAIRE");
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Pr\xE9nom", value: stagiaire.prenom || "\u2014" },
    { label: "Formation", value: stagiaire.formation || "\u2014" },
    { label: "Session", value: session.titre },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Prix total formation", value: montantTotal > 0 ? `${montantTotal.toLocaleString("fr-FR")} \u20AC` : "\u2014" }
  ]);
  y = drawSectionTitle2(doc, y, "HISTORIQUE DES PAIEMENTS");
  const rowH = 20;
  doc.rect(50, y, 495, rowH).fill(colors.navy);
  doc.fillColor(colors.white).fontSize(9).font("Helvetica-Bold").text("Date", 55, y + 5, { width: 140, lineBreak: false }).text("Montant", 205, y + 5, { width: 100, lineBreak: false }).text("Mode", 315, y + 5, { width: 80, lineBreak: false }).text("R\xE9f\xE9rence", 405, y + 5, { width: 90, lineBreak: false });
  y += rowH;
  let totalPaye = 0;
  paiements.forEach((p, i) => {
    const bg = i % 2 === 0 ? colors.light : colors.white;
    doc.rect(50, y, 495, rowH).fill(bg).stroke(colors.border);
    doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(p.date, 55, y + 5, { width: 140, lineBreak: false }).text(`${Number(p.montant).toLocaleString("fr-FR")} \u20AC`, 205, y + 5, { width: 100, lineBreak: false }).text(p.mode || "\u2014", 315, y + 5, { width: 80, lineBreak: false }).text(p.ref || "\u2014", 405, y + 5, { width: 90, lineBreak: false });
    totalPaye += Number(p.montant);
    y += rowH;
  });
  if (paiements.length === 0) {
    doc.rect(50, y, 495, rowH).fill(colors.light).stroke(colors.border);
    doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("Aucun paiement enregistr\xE9", 55, y + 5, { width: 485, lineBreak: false });
    y += rowH;
  }
  y += 10;
  const resteAPayer = Math.max(0, montantTotal - totalPaye);
  y = drawSectionTitle2(doc, y, "R\xC9CAPITULATIF");
  y = drawInfoBox2(doc, y, [
    { label: "Total formation", value: montantTotal > 0 ? `${montantTotal.toLocaleString("fr-FR")} \u20AC` : "\u2014" },
    { label: "Total pay\xE9", value: `${totalPaye.toLocaleString("fr-FR")} \u20AC` },
    { label: "Reste \xE0 payer", value: `${resteAPayer.toLocaleString("fr-FR")} \u20AC` },
    { label: "Date de g\xE9n\xE9ration", value: today() }
  ]);
  if (y > 660) y = 660;
  doc._y = y;
  drawFooter(doc, org, "Situation financi\xE8re stagiaire \u2014 Document interne");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationEntreeFCO(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION\nD'ENTR\xC9E EN FORMATION", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "IDENTIFICATION DU STAGIAIRE");
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Pr\xE9nom", value: stagiaire.prenom || "\u2014" },
    ...stagiaire.dateNaissance ? [{ label: "Date de naissance", value: stagiaire.dateNaissance }] : [],
    ...stagiaire.lieuNaissance ? [{ label: "Lieu de naissance", value: stagiaire.lieuNaissance }] : [],
    ...stagiaire.numCarteProf ? [{ label: "N\xB0 carte professionnelle", value: stagiaire.numCarteProf }] : [],
    ...stagiaire.prefectureDelivrance ? [{ label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance }] : []
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "FORMATION");
  const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Intitul\xE9", value: session.titre },
    { label: "Type", value: stagiaire.typeFormationFCO || session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...duree ? [{ label: "Dur\xE9e", value: `${duree} heures` }] : [],
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : []
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) certifie l'entr\xE9e en formation du stagiaire d\xE9sign\xE9 ci-dessus \xE0 la date indiqu\xE9e.", 50, y, { width: 495, lineBreak: false });
  y += 20;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION\nD'ENTR\xC9E EN FORMATION", "Attestation entr\xE9e FCO \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuv\xE9)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation d'entr\xE9e en formation FCO \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationFinFCO(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION\nDE FIN DE FORMATION", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "IDENTIFICATION DU STAGIAIRE");
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Pr\xE9nom", value: stagiaire.prenom || "\u2014" },
    ...stagiaire.dateNaissance ? [{ label: "Date de naissance", value: stagiaire.dateNaissance }] : [],
    ...stagiaire.lieuNaissance ? [{ label: "Lieu de naissance", value: stagiaire.lieuNaissance }] : [],
    ...stagiaire.numCarteProf ? [{ label: "N\xB0 carte professionnelle", value: stagiaire.numCarteProf }] : [],
    ...stagiaire.prefectureDelivrance ? [{ label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance }] : []
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "FORMATION SUIVIE");
  const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Intitul\xE9", value: session.titre },
    { label: "Type", value: stagiaire.typeFormationFCO || session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...duree ? [{ label: "Dur\xE9e", value: `${duree} heures` }] : [],
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : [],
    ...stagiaire.dateAttestationFCO ? [{ label: "Date d'attestation FCO", value: stagiaire.dateAttestationFCO }] : []
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) certifie que le stagiaire d\xE9sign\xE9 ci-dessus a suivi et valid\xE9 l'int\xE9gralit\xE9 de la formation indiqu\xE9e.", 50, y, { width: 495, lineBreak: false });
  y += 20;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION\nDE FIN DE FORMATION", "Attestation fin FCO \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuv\xE9)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de fin de formation FCO \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateConvocationFCO(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "CONVOCATION\nFCO / MOBILIT\xC9", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "STAGIAIRE CONVOQU\xC9");
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Pr\xE9nom", value: stagiaire.prenom || "\u2014" },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone },
    { label: "Email", value: stagiaire.email || "\u2014" },
    ...stagiaire.numCarteProf ? [{ label: "N\xB0 carte professionnelle", value: stagiaire.numCarteProf }] : []
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "D\xC9TAILS DE LA FORMATION");
  const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Intitul\xE9", value: session.titre },
    { label: "Type", value: stagiaire.typeFormationFCO || session.typeFormation },
    { label: "Date", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...duree ? [{ label: "Dur\xE9e", value: `${duree} heures` }] : [],
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : []
  ]);
  y = checkPageBreak(doc, y, 80);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text("DOCUMENTS \xC0 APPORTER LE JOUR DE LA FORMATION", 50, y, { width: 495, lineBreak: false });
  y += 18;
  const docs = [
    "Carte professionnelle de conducteur de taxi ou VTC",
    "Pi\xE8ce d'identit\xE9 en cours de validit\xE9",
    "Permis de conduire",
    "Justificatif de domicile de moins de 3 mois",
    "Attestation FCO pr\xE9c\xE9dente (si renouvellement)"
  ];
  docs.forEach((d) => {
    y = checkPageBreak(doc, y, 18);
    doc.fillColor("#111827").fontSize(9).font("Helvetica").text(`\u2022 ${d}`, 60, y, { width: 480, lineBreak: false });
    y += 16;
  });
  y += 10;
  y = ensureSignatureSpace(doc, y, org, "CONVOCATION\nFCO / MOBILIT\xC9", "Convocation FCO \u2014 Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Accus\xE9 de r\xE9ception stagiaire", name: fullName(stagiaire), mention: "(Date et signature)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Convocation FCO/Mobilit\xE9 \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateFeuilleEmargementFCO(stagiaires2, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "FEUILLE\nD'\xC9MARGEMENT FCO", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "INFORMATIONS DE LA SESSION");
  const { duree } = resolveDureeFormation(stagiaires2[0] ?? { id: 0, nom: "", prenom: null, phone: "", email: null, adresse: null, codePostal: null, ville: null, formation: null, financement: null, montantTotal: null }, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Intitul\xE9", value: session.titre },
    { label: "Type", value: session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} \u2014 ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    ...duree ? [{ label: "Dur\xE9e", value: `${duree} heures` }] : [],
    ...session.formateur ? [{ label: "Formateur", value: session.formateur }] : []
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "LISTE DES STAGIAIRES");
  const colW = [30, 160, 130, 90, 85];
  const colX = [50, 80, 240, 370, 460];
  const headers = ["#", "Nom / Pr\xE9nom", "N\xB0 Carte Pro", "Matin", "Apr\xE8s-midi"];
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
  headers.forEach((h, i) => {
    doc.text(h, colX[i], y + 5, { width: colW[i], lineBreak: false });
  });
  doc.rect(50, y, 495, 20).fillAndStroke(colors.light, colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
  headers.forEach((h, i) => {
    doc.text(h, colX[i], y + 6, { width: colW[i], lineBreak: false });
  });
  y += 22;
  stagiaires2.forEach((s, idx) => {
    y = checkPageBreak(doc, y, 22);
    if (idx % 2 === 0) {
      doc.rect(50, y, 495, 20).fill("oklch(0.97 0.01 240)");
    }
    doc.fillColor("#111827").fontSize(8).font("Helvetica");
    doc.text(String(idx + 1), colX[0], y + 6, { width: colW[0], lineBreak: false });
    doc.text(fullName(s), colX[1], y + 6, { width: colW[1], lineBreak: false });
    doc.text(s.numCarteProf || s.numeroCMA || "\u2014", colX[2], y + 6, { width: colW[2], lineBreak: false });
    doc.rect(colX[3] + 5, y + 3, 70, 14).stroke(colors.navy);
    doc.rect(colX[4] + 5, y + 3, 70, 14).stroke(colors.navy);
    y += 22;
  });
  y += 15;
  y = checkPageBreak(doc, y, 50);
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text("Signature du formateur :", 50, y, { width: 200, lineBreak: false });
  doc.rect(250, y - 3, 295, 35).stroke(colors.navy);
  y += 45;
  drawFooter(doc, org, "Feuille d'\xE9margement FCO \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationFCOTaxi(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION DE\nFORMATION CONTINUE TAXI", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox2(doc, y, [
    { label: "Nom(s)", value: stagiaire.nom },
    { label: "Pr\xE9nom(s)", value: stagiaire.prenom || "\u2014" },
    { label: "Date et lieu de naissance", value: [stagiaire.dateNaissance, stagiaire.lieuNaissance].filter(Boolean).join(" \u2014 ") || "\u2014" },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone || "\u2014" },
    { label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "\u2014" },
    { label: "E-mail", value: stagiaire.email || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR DE TAXI");
  y = drawInfoBox2(doc, y, [
    { label: "N\xB0 de carte professionnelle", value: stagiaire.numCarteProf || "\u2014" },
    { label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE STAGE");
  const { duree: dureeTaxi } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Date du stage", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Date d'expiration", value: stagiaire.dateAttestationFCO ? formatDateFr(stagiaire.dateAttestationFCO) : "\u2014" },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} \u2014 ${session.heureFin || "17:30"}` },
    ...dureeTaxi ? [{ label: "Dur\xE9e", value: `${dureeTaxi} heures` }] : [],
    { label: "Lieu", value: session.lieu || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) certifie que le stagiaire d\xE9sign\xE9 ci-dessus a suivi et valid\xE9 l'int\xE9gralit\xE9 de la formation de conduite continue (FCO) TAXI.", 50, y, { width: 495 });
  y += 24;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION FCO TAXI", "Attestation FCO Taxi \u2014 Conforme r\xE9glementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuv\xE9)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Continue TAXI \u2014 N\xB0 Agr\xE9ment : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationFCOVtc(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION DE\nFORMATION CONTINUE VTC", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox2(doc, y, [
    { label: "Nom(s)", value: stagiaire.nom },
    { label: "Pr\xE9nom(s)", value: stagiaire.prenom || "\u2014" },
    { label: "Date et lieu de naissance", value: [stagiaire.dateNaissance, stagiaire.lieuNaissance].filter(Boolean).join(" \u2014 ") || "\u2014" },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone || "\u2014" },
    { label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "\u2014" },
    { label: "E-mail", value: stagiaire.email || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR VTC");
  y = drawInfoBox2(doc, y, [
    { label: "N\xB0 de carte professionnelle", value: stagiaire.numCarteProf || "\u2014" },
    { label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE STAGE");
  const { duree: dureeVtc } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Date du stage", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Date d'expiration", value: stagiaire.dateAttestationFCO ? formatDateFr(stagiaire.dateAttestationFCO) : "\u2014" },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} \u2014 ${session.heureFin || "17:30"}` },
    ...dureeVtc ? [{ label: "Dur\xE9e", value: `${dureeVtc} heures` }] : [],
    { label: "Lieu", value: session.lieu || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) certifie que le stagiaire d\xE9sign\xE9 ci-dessus a suivi et valid\xE9 l'int\xE9gralit\xE9 de la formation de conduite continue (FCO) VTC.", 50, y, { width: 495 });
  y += 24;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION FCO VTC", "Attestation FCO VTC \u2014 Conforme r\xE9glementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuv\xE9)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Continue VTC \u2014 N\xB0 Agr\xE9ment : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationMobilite(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  drawHeader(doc, org, "ATTESTATION DE\nFORMATION MOBILIT\xC9 75", logoBuffer);
  let y = 125;
  y = drawSectionTitle2(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox2(doc, y, [
    { label: "Nom(s)", value: stagiaire.nom },
    { label: "Pr\xE9nom(s)", value: stagiaire.prenom || "\u2014" },
    { label: "N\xE9(e) le", value: stagiaire.dateNaissance || "\u2014" },
    { label: "Lieu de naissance", value: stagiaire.lieuNaissance || "\u2014" },
    { label: "Pays", value: "France" },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone || "\u2014" },
    { label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "\u2014" },
    { label: "Mail", value: stagiaire.email || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR TAXI");
  y = drawInfoBox2(doc, y, [
    { label: "N\xB0 de carte professionnelle", value: stagiaire.numCarteProf || "\u2014" },
    { label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE STAGE");
  const { duree: dureeMob } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox2(doc, y, [
    { label: "Date de la formation", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} \u2014 ${session.heureFin || "17:30"}` },
    ...dureeMob ? [{ label: "Dur\xE9e", value: `${dureeMob} heures` }] : [],
    { label: "Lieu", value: session.lieu || "\u2014" }
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica").text("Je soussign\xE9(e) certifie que le stagiaire d\xE9sign\xE9 ci-dessus a suivi et valid\xE9 l'int\xE9gralit\xE9 de la formation Mobilit\xE9 75.", 50, y, { width: 495 });
  y += 24;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION\nMOBILIT\xC9 75", "Attestation Mobilit\xE9 75 \u2014 Conforme r\xE9glementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuv\xE9)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Mobilit\xE9 75 \u2014 N\xB0 Agr\xE9ment : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateContratFCO(stagiaire, session, org, typeLabel, dureeHeures, contratNumeroParam) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;
  drawHeader(doc, org, `CONTRAT DE
FORMATION ${typeLabel.toUpperCase()}`, logoBuffer);
  let y = PDF_LAYOUT.contentStartY;
  const contratNumero = contratNumeroParam || `CTR-${(/* @__PURE__ */ new Date()).getFullYear()}-0001`;
  doc.fillColor(colors.gold).fontSize(9).font("Helvetica-Bold").text(`N\xB0 ${contratNumero}`, margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 14;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("(Articles L.6353-3 \xE0 L.6353-7 du Code du travail \u2014 Financement personnel)", margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 16;
  y = drawSectionTitle2(doc, y, "SECTION 1 \u2014 IDENTIFICATION DU STAGIAIRE");
  const adresse = [stagiaire.adresse, [stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(" ")].filter(Boolean).join(" \u2014 ") || "\u2014";
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: fullName(stagiaire) },
    { label: "Date de naissance", value: stagiaire.dateNaissance || "\u2014" },
    { label: "Lieu de naissance", value: stagiaire.lieuNaissance || "\u2014" },
    { label: "T\xE9l\xE9phone", value: stagiaire.phone || "\u2014" },
    { label: "Email", value: stagiaire.email || "\u2014" },
    { label: "Adresse", value: adresse },
    { label: "N\xB0 carte professionnelle", value: stagiaire.numCarteProf || "\u2014" },
    { label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance || "\u2014" },
    { label: "Mode de financement", value: stagiaire.financement || "\u2014" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "SECTION 2 \u2014 OBJET DU CONTRAT");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    `Le pr\xE9sent contrat a pour objet la participation du stagiaire \xE0 la formation continue : ${typeLabel}.
Objectif : maintenir et actualiser les comp\xE9tences du conducteur conform\xE9ment \xE0 la r\xE9glementation en vigueur (Art. R.3120-9 du Code des transports).`,
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "SECTION 3 \u2014 DUR\xC9E ET ORGANISATION");
  y = drawInfoBox2(doc, y, [
    { label: "Dur\xE9e totale", value: `${dureeHeures} heures` },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} \u2014 ${session.heureFin || "17:30"}` },
    { label: "Lieu", value: session.lieu || [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") || "\u2014" },
    { label: "Formateur", value: session.formateur || "\u2014" },
    { label: "Modalit\xE9", value: "Pr\xE9sentiel" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "SECTION 4 \u2014 PRIX ET MODALIT\xC9S DE PAIEMENT");
  y = drawInfoBox2(doc, y, [
    { label: "Prix total de la formation", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} \u20AC` : "\u2014" },
    { label: "Mode de r\xE8glement", value: stagiaire.financement || "\u2014" }
  ], colors);
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Le r\xE8glement s'effectue avant le d\xE9but de la formation, sauf accord pr\xE9alable \xE9crit de l'organisme.",
    margin,
    doc.y + 4,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "SECTION 5 \u2014 MOYENS P\xC9DAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "La formation est dispens\xE9e par des formateurs qualifi\xE9s. Les moyens p\xE9dagogiques comprennent :\n\u2022 Supports p\xE9dagogiques  \u2022 \xC9tudes de cas  \u2022 Mises en situation  \u2022 Salles \xE9quip\xE9es  \u2022 Vid\xE9oprojecteur",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "SECTION 6 \u2014 CONDITIONS DE R\xC9TRACTATION ET D'ABANDON");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Le stagiaire dispose d'un d\xE9lai de r\xE9tractation de 10 jours calendaires \xE0 compter de la signature du pr\xE9sent contrat.\nEn cas d'abandon en cours de formation, seules les prestations effectivement dispens\xE9es sont dues au prorata temporis.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "SECTION 7 \u2014 ABSENCES, RETARDS ET SANCTIONS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Toute absence doit \xEAtre justifi\xE9e dans les 48 heures. Les retards r\xE9p\xE9t\xE9s peuvent entra\xEEner l'exclusion de la formation sans remboursement.\nEn cas d'absence sup\xE9rieure \xE0 20 % du volume horaire, l'attestation de formation ne pourra pas \xEAtre d\xE9livr\xE9e.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 8 \u2014 D\xC9MARCHES ADMINISTRATIVES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Le stagiaire est responsable de ses d\xE9marches aupr\xE8s de la pr\xE9fecture pour le renouvellement de sa carte professionnelle. L'organisme remet l'attestation de formation \xE0 l'issue du stage, sous r\xE9serve de pr\xE9sence compl\xE8te.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "SECTION 9 \u2014 DONN\xC9ES PERSONNELLES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Les donn\xE9es personnelles collect\xE9es sont trait\xE9es conform\xE9ment au RGPD. Elles sont utilis\xE9es uniquement dans le cadre de la gestion administrative de la formation. Le stagiaire dispose d'un droit d'acc\xE8s, de rectification et de suppression de ses donn\xE9es.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = ensureSignatureSpace(doc, y, org, `CONTRAT
${typeLabel.toUpperCase()}`, `Contrat de formation ${typeLabel} \u2014 Art. L.6353-3 \u2014 Conforme Qualiopi`, logoBuffer, cachetBuffer);
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(`Fait \xE0 ${org.ville || "\u2014"}, le ${today()}`, margin, y, { width: contentWidth, lineBreak: false });
  y += 16;
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: '(pr\xE9c\xE9d\xE9e de la mention "Lu et approuv\xE9")' },
    { title: "Cachet et signature de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, `Contrat de formation ${typeLabel} \u2014 Art. L.6353-3 Code du travail \u2014 Conforme Qualiopi`);
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateProgrammeFCO(session, org, typeLabel, dureeHeures, modules) {
  const logoBuffer = await loadOrganismeLogo(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;
  drawHeader(doc, org, `PROGRAMME
${typeLabel.toUpperCase()}`, logoBuffer);
  let y = PDF_LAYOUT.contentStartY;
  y = drawInfoBox2(doc, y, [
    { label: "Formation", value: typeLabel },
    { label: "Intitul\xE9 de la session", value: session.titre },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} \u2014 ${session.heureFin || "17:30"}` },
    { label: "Dur\xE9e totale", value: `${dureeHeures} heures` },
    { label: "Lieu", value: session.lieu || "\u2014" },
    { label: "Formateur", value: session.formateur || "\u2014" },
    { label: "Modalit\xE9", value: "Pr\xE9sentiel" },
    { label: "R\xE9f\xE9rence r\xE9glementaire", value: "Art. R.3120-9 du Code des transports" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "OBJECTIFS P\xC9DAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "\u2022 Maintenir et actualiser les comp\xE9tences r\xE9glementaires du conducteur\n\u2022 Renforcer les connaissances en s\xE9curit\xE9 routi\xE8re et conduite professionnelle\n\u2022 Actualiser les connaissances en r\xE9glementation nationale et locale\n\u2022 D\xE9velopper les comp\xE9tences en gestion et relation client",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "PUBLIC VIS\xC9 ET PR\xC9REQUIS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    `\u2022 Public : Conducteur titulaire d'une carte professionnelle ${typeLabel.includes("VTC") ? "VTC" : "Taxi"} en cours de validit\xE9
\u2022 Pr\xE9requis : Carte professionnelle valide, permis de conduire B en cours de validit\xE9`,
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "CONTENU DE LA FORMATION");
  modules.forEach((mod, i) => {
    y = checkPageBreak(doc, y, 40);
    doc.rect(margin, y, contentWidth, 22).fill(i % 2 === 0 ? colors.light : "white");
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold").text(`${i + 1}.`, margin + 8, y + 7, { width: 20, lineBreak: false });
    doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(mod, margin + 28, y + 7, { width: contentWidth - 36, lineBreak: false });
    y += 22;
  });
  y += blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "M\xC9THODES P\xC9DAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "\u2022 Cours magistraux et expos\xE9s interactifs\n\u2022 \xC9tudes de cas et mises en situation professionnelle\n\u2022 Supports p\xE9dagogiques num\xE9riques et papier\n\u2022 Exercices pratiques et QCM d'entra\xEEnement",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle2(doc, y, "MODALIT\xC9S D'\xC9VALUATION ET DE SANCTION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "\u2022 \xC9valuation de positionnement en d\xE9but de formation\n\u2022 \xC9valuations formatives en cours de formation (QCM, exercices)\n\u2022 Attestation de formation d\xE9livr\xE9e en fin de stage (sous r\xE9serve de pr\xE9sence compl\xE8te)\n\u2022 La pr\xE9sence \xE0 l'int\xE9gralit\xE9 des heures est obligatoire pour l'obtention de l'attestation",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  drawFooter(doc, org, `Programme de formation ${typeLabel} \u2014 Art. R.3120-9 Code des transports \u2014 Conforme Qualiopi`);
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateReglementInterieurFCO(session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;
  drawHeader(doc, org, "R\xC8GLEMENT\nINT\xC9RIEUR FCO", logoBuffer);
  let y = PDF_LAYOUT.contentStartY;
  y = drawSectionTitle2(doc, y, "ARTICLE 1 \u2014 OBJET ET CHAMP D'APPLICATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    `Le pr\xE9sent r\xE8glement int\xE9rieur s'applique \xE0 toutes les formations continues (FCO Taxi, FCO VTC, Mobilit\xE9 Taxi 75, Mobilit\xE9 Taxi 92) organis\xE9es par ${org.nom}. Il s'impose \xE0 tous les stagiaires d\xE8s leur entr\xE9e en formation.`,
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 2 \u2014 HYGI\xC8NE ET S\xC9CURIT\xC9");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text([
    "\u2022 Respecter les consignes de s\xE9curit\xE9 affich\xE9es dans les locaux.",
    "\u2022 Il est strictement interdit de fumer dans les locaux de formation.",
    "\u2022 Signaler imm\xE9diatement tout incident ou accident au responsable de formation.",
    "\u2022 L'acc\xE8s aux locaux est r\xE9serv\xE9 aux heures de formation.",
    "\u2022 Respecter les r\xE8gles d'hygi\xE8ne \xE9l\xE9mentaires en toutes circonstances."
  ].join("\n"), margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 3 \u2014 DISCIPLINE G\xC9N\xC9RALE");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text([
    "\u2022 Respecter scrupuleusement les horaires de formation.",
    "\u2022 Toute absence doit \xEAtre justifi\xE9e et signal\xE9e au plus t\xF4t \xE0 l'organisme.",
    "\u2022 L'utilisation du t\xE9l\xE9phone portable est interdite pendant les cours.",
    "\u2022 Adopter un comportement respectueux envers les formateurs et les autres stagiaires.",
    "\u2022 Toute forme de harc\xE8lement ou de discrimination est strictement interdite."
  ].join("\n"), margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "ARTICLE 4 \u2014 ALCOOL ET STUP\xC9FIANTS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "Il est formellement interdit de se pr\xE9senter en \xE9tat d'ivresse ou sous l'emprise de stup\xE9fiants. Tout stagiaire se pr\xE9sentant dans cet \xE9tat sera imm\xE9diatement exclu de la formation sans remboursement.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle2(doc, y, "ARTICLE 5 \u2014 PR\xC9SENCE OBLIGATOIRE ET ATTESTATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text(
    "La pr\xE9sence \xE0 l'int\xE9gralit\xE9 des heures de formation est obligatoire pour l'obtention de l'attestation r\xE9glementaire. En cas d'absence sup\xE9rieure \xE0 20 % du volume horaire, l'attestation ne pourra pas \xEAtre d\xE9livr\xE9e.",
    margin,
    y,
    { width: contentWidth, lineGap: 3 }
  );
  y = doc.y + blockGap;
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "ARTICLE 6 \u2014 SANCTIONS DISCIPLINAIRES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("En cas de manquement au pr\xE9sent r\xE8glement, les sanctions suivantes peuvent \xEAtre appliqu\xE9es :", margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + 4;
  const sanctions = ["Avertissement oral", "Avertissement \xE9crit", "Exclusion temporaire de la formation", "Exclusion d\xE9finitive de la formation"];
  sanctions.forEach((s, i) => {
    doc.rect(margin, y, contentWidth, 18).fill(i % 2 === 0 ? colors.light : "white");
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${i + 1}.`, margin + 8, y + 5, { width: 20, lineBreak: false });
    doc.fillColor(colors.dark).fontSize(8).font("Helvetica").text(s, margin + 28, y + 5, { width: contentWidth - 36, lineBreak: false });
    y += 18;
  });
  y += blockGap;
  y = ensureSignatureSpace(doc, y, org, "R\xC8GLEMENT\nINT\xC9RIEUR FCO", "R\xE8glement int\xE9rieur FCO/Mobilit\xE9 \u2014 Art. L.6352-3 Code du travail", logoBuffer, cachetBuffer, 128);
  doc.rect(margin, y, contentWidth, 1).fill(colors.navy);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold").text("ACCUS\xC9 DE R\xC9CEPTION \u2014 SIGNATURE DU STAGIAIRE", margin, y, { width: contentWidth, align: "center" });
  y += 18;
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("Je soussign\xE9(e) ____________________________________________ reconnais avoir pris connaissance du pr\xE9sent r\xE8glement int\xE9rieur et m'engage \xE0 en respecter les dispositions.", margin, y, { width: contentWidth });
  y += 24;
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("Date : ___________________________", margin, y, { width: 240, lineBreak: false });
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("Lieu : ___________________________", margin + 260, y, { width: 235, lineBreak: false });
  y += 20;
  doc.rect(margin, y, 220, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Signature du stagiaire :", margin + 8, y + 6, { width: 200, lineBreak: false });
  doc.rect(margin + 260, y, 235, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${org.nom} \u2014 Cachet et signature :`, margin + 268, y + 6, { width: 215, lineBreak: false });
  if (cachetBuffer) {
    try {
      doc.image(cachetBuffer, margin + 310, y + 12, { width: 60, height: 35 });
    } catch {
    }
  }
  drawFooter(doc, org, "R\xE8glement int\xE9rieur FCO/Mobilit\xE9 \u2014 Art. L.6352-3 Code du travail \u2014 Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
async function generateAttestationMobilite92(stagiaire, session, org) {
  const logoBuffer = await loadOrganismeLogo(org);
  const cachetBuffer = await loadOrganismeCachet(org);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org);
  const { margin, contentWidth } = PDF_LAYOUT;
  drawHeader(doc, org, "ATTESTATION\nMOBILIT\xC9 92", logoBuffer);
  let y = PDF_LAYOUT.contentStartY;
  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text("ATTESTATION DE FORMATION MOBILIT\xC9 92", margin, y, { width: contentWidth, align: "center" });
  y += 18;
  doc.fillColor(colors.gray).fontSize(9).font("Helvetica").text("D\xE9livr\xE9e en application de l'article R.3120-9 du Code des transports", margin, y, { width: contentWidth, align: "center" });
  y += 20;
  y = drawSectionTitle2(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox2(doc, y, [
    { label: "Nom", value: fullName(stagiaire) },
    { label: "Date de naissance", value: stagiaire.dateNaissance || "\u2014" },
    { label: "Lieu de naissance", value: stagiaire.lieuNaissance || "\u2014" },
    { label: "Adresse", value: [stagiaire.adresse, [stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(" ")].filter(Boolean).join(" \u2014 ") || "\u2014" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR TAXI");
  y = drawInfoBox2(doc, y, [
    { label: "N\xB0 de carte professionnelle", value: stagiaire.numCarteProf || "\u2014" },
    { label: "Pr\xE9fecture de d\xE9livrance", value: stagiaire.prefectureDelivrance || "\u2014" }
  ], colors);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle2(doc, y, "VOTRE STAGE");
  y = drawInfoBox2(doc, y, [
    { label: "Date de la formation", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} \u2014 ${session.heureFin || "17:30"}` },
    { label: "Dur\xE9e", value: "14 heures" },
    { label: "Lieu", value: session.lieu || "\u2014" }
  ], colors);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica").text("Je soussign\xE9(e) certifie que le stagiaire d\xE9sign\xE9 ci-dessus a suivi et valid\xE9 l'int\xE9gralit\xE9 de la formation Mobilit\xE9 92.", margin, y, { width: contentWidth });
  y += 24;
  y = ensureSignatureSpace(doc, y, org, "ATTESTATION\nMOBILIT\xC9 92", "Attestation Mobilit\xE9 92 \u2014 Conforme r\xE9glementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(
    doc,
    y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuv\xE9)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors,
    cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Mobilit\xE9 92 \u2014 N\xB0 Agr\xE9ment : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// server/_core/llm.ts
init_env();
var ensureArray = (value) => Array.isArray(value) ? value : [value];
var normalizeContentPart = (part) => {
  if (typeof part === "string") {
    return { type: "text", text: part };
  }
  if (part.type === "text") {
    return part;
  }
  if (part.type === "image_url") {
    return part;
  }
  if (part.type === "file_url") {
    return part;
  }
  throw new Error("Unsupported message content part");
};
var normalizeMessage = (message) => {
  const { role, name, tool_call_id } = message;
  if (role === "tool" || role === "function") {
    const content = ensureArray(message.content).map((part) => typeof part === "string" ? part : JSON.stringify(part)).join("\n");
    return {
      role,
      name,
      tool_call_id,
      content
    };
  }
  const contentParts = ensureArray(message.content).map(normalizeContentPart);
  if (contentParts.length === 1 && contentParts[0].type === "text") {
    return {
      role,
      name,
      content: contentParts[0].text
    };
  }
  return {
    role,
    name,
    content: contentParts
  };
};
var normalizeToolChoice = (toolChoice, tools) => {
  if (!toolChoice) return void 0;
  if (toolChoice === "none" || toolChoice === "auto") {
    return toolChoice;
  }
  if (toolChoice === "required") {
    if (!tools || tools.length === 0) {
      throw new Error(
        "tool_choice 'required' was provided but no tools were configured"
      );
    }
    if (tools.length > 1) {
      throw new Error(
        "tool_choice 'required' needs a single tool or specify the tool name explicitly"
      );
    }
    return {
      type: "function",
      function: { name: tools[0].function.name }
    };
  }
  if ("name" in toolChoice) {
    return {
      type: "function",
      function: { name: toolChoice.name }
    };
  }
  return toolChoice;
};
var resolveApiUrl = () => ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0 ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/chat/completions` : "https://forge.manus.im/v1/chat/completions";
var assertApiKey = () => {
  if (!ENV.forgeApiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
};
var normalizeResponseFormat = ({
  responseFormat,
  response_format,
  outputSchema,
  output_schema
}) => {
  const explicitFormat = responseFormat || response_format;
  if (explicitFormat) {
    if (explicitFormat.type === "json_schema" && !explicitFormat.json_schema?.schema) {
      throw new Error(
        "responseFormat json_schema requires a defined schema object"
      );
    }
    return explicitFormat;
  }
  const schema = outputSchema || output_schema;
  if (!schema) return void 0;
  if (!schema.name || !schema.schema) {
    throw new Error("outputSchema requires both name and schema");
  }
  return {
    type: "json_schema",
    json_schema: {
      name: schema.name,
      schema: schema.schema,
      ...typeof schema.strict === "boolean" ? { strict: schema.strict } : {}
    }
  };
};
async function invokeLLM(params) {
  assertApiKey();
  const {
    messages,
    tools,
    toolChoice,
    tool_choice,
    outputSchema,
    output_schema,
    responseFormat,
    response_format
  } = params;
  const payload = {
    model: "gemini-2.5-flash",
    messages: messages.map(normalizeMessage)
  };
  if (tools && tools.length > 0) {
    payload.tools = tools;
  }
  const normalizedToolChoice = normalizeToolChoice(
    toolChoice || tool_choice,
    tools
  );
  if (normalizedToolChoice) {
    payload.tool_choice = normalizedToolChoice;
  }
  payload.max_tokens = 32768;
  payload.thinking = {
    "budget_tokens": 128
  };
  const normalizedResponseFormat = normalizeResponseFormat({
    responseFormat,
    response_format,
    outputSchema,
    output_schema
  });
  if (normalizedResponseFormat) {
    payload.response_format = normalizedResponseFormat;
  }
  const response = await fetch(resolveApiUrl(), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${ENV.forgeApiKey}`
    },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `LLM invoke failed: ${response.status} ${response.statusText} \u2013 ${errorText}`
    );
  }
  return await response.json();
}

// server/iaAssistant.ts
init_db();
init_storage();
var CRM_TOOLS = [
  // ─── Recherche & Consultation ────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "rechercher_prospects",
      description: "Rechercher des prospects par nom, t\xE9l\xE9phone ou email. Retourne la liste des prospects trouv\xE9s.",
      parameters: {
        type: "object",
        properties: {
          recherche: { type: "string", description: "Terme de recherche (nom, t\xE9l\xE9phone, email)" }
        },
        required: []
      }
    }
  },
  {
    type: "function",
    function: {
      name: "rechercher_stagiaires",
      description: "Rechercher des stagiaires par nom, t\xE9l\xE9phone ou email. Retourne la liste des stagiaires trouv\xE9s.",
      parameters: {
        type: "object",
        properties: {
          recherche: { type: "string", description: "Terme de recherche (nom, t\xE9l\xE9phone, email)" }
        },
        required: []
      }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_sessions",
      description: "Lister toutes les sessions de formation disponibles avec leurs dates, capacit\xE9 et taux de remplissage.",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_formations_catalogue",
      description: "Lister le catalogue des formations propos\xE9es (Taxi, VTC, Passerelle, etc.) avec leurs tarifs et dur\xE9es.",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_dashboard",
      description: "Obtenir les statistiques du dashboard : nombre de prospects, stagiaires, CA encaiss\xE9, CMA valid\xE9s, prospects \xE0 relancer, r\xE9partition par statut et financement.",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_factures",
      description: "Lister les factures et devis avec leurs statuts, montants et statistiques globales.",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_organisme",
      description: "Obtenir les informations de l'organisme de formation (nom, SIRET, NDA, adresse, etc.).",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_paiements_stagiaire",
      description: "Voir les paiements d'un stagiaire et le montant restant d\xFB.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" }
        },
        required: ["stagiaireId"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_sessions_stagiaire",
      description: "Voir les sessions auxquelles un stagiaire est inscrit.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" }
        },
        required: ["stagiaireId"]
      }
    }
  },
  // ─── Création & Modification ─────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "creer_prospect",
      description: "Cr\xE9er un nouveau prospect dans le CRM. Retourne l'ID du prospect cr\xE9\xE9.",
      parameters: {
        type: "object",
        properties: {
          nom: { type: "string", description: "Nom de famille" },
          prenom: { type: "string", description: "Pr\xE9nom" },
          phone: { type: "string", description: "Num\xE9ro de t\xE9l\xE9phone" },
          email: { type: "string", description: "Adresse email" },
          ville: { type: "string", description: "Ville" },
          source: { type: "string", description: "Source du contact (Appel, Site web, Bouche \xE0 oreille, R\xE9seaux sociaux, P\xF4le Emploi, Partenaire)" },
          formation: { type: "string", description: "Formation souhait\xE9e (Taxi, VTC, Passerelle Taxi\u2192VTC, etc.)" },
          priorite: { type: "string", enum: ["haute", "moyenne", "basse"], description: "Niveau de priorit\xE9" },
          notes: { type: "string", description: "Notes ou commentaires" }
        },
        required: ["nom", "phone", "source"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "creer_stagiaire",
      description: "Cr\xE9er un nouveau stagiaire (inscription). Retourne l'ID du stagiaire cr\xE9\xE9.",
      parameters: {
        type: "object",
        properties: {
          nom: { type: "string", description: "Nom de famille" },
          prenom: { type: "string", description: "Pr\xE9nom" },
          phone: { type: "string", description: "Num\xE9ro de t\xE9l\xE9phone" },
          email: { type: "string", description: "Adresse email" },
          ville: { type: "string", description: "Ville" },
          formation: { type: "string", description: "Formation choisie" },
          financement: { type: "string", description: "Mode de financement (CPF, P\xF4le Emploi, Personnel, OPCO, Autre)" },
          montantTotal: { type: "number", description: "Montant total de la formation en euros" },
          notes: { type: "string", description: "Notes" }
        },
        required: ["nom", "phone"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "modifier_prospect",
      description: "Modifier les informations d'un prospect existant.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number", description: "ID du prospect \xE0 modifier" },
          nom: { type: "string" },
          prenom: { type: "string" },
          phone: { type: "string" },
          email: { type: "string" },
          ville: { type: "string" },
          formation: { type: "string" },
          statut: { type: "string" },
          priorite: { type: "string", enum: ["haute", "moyenne", "basse"] },
          notes: { type: "string" }
        },
        required: ["id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "modifier_stagiaire",
      description: "Modifier les informations d'un stagiaire existant.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number", description: "ID du stagiaire \xE0 modifier" },
          nom: { type: "string" },
          prenom: { type: "string" },
          phone: { type: "string" },
          email: { type: "string" },
          ville: { type: "string" },
          formation: { type: "string" },
          financement: { type: "string" },
          montantTotal: { type: "number" },
          statutCMA: { type: "string" },
          numeroCMA: { type: "string" },
          notes: { type: "string" }
        },
        required: ["id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "inscrire_stagiaire_session",
      description: "Inscrire un stagiaire dans une session de formation.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" },
          sessionId: { type: "number", description: "ID de la session" }
        },
        required: ["stagiaireId", "sessionId"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "ajouter_paiement",
      description: "Enregistrer un paiement pour un stagiaire.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" },
          montant: { type: "number", description: "Montant du paiement en euros" },
          mode: { type: "string", description: "Mode de paiement (CB, Esp\xE8ces, Virement, Ch\xE8que)" },
          date: { type: "string", description: "Date du paiement (YYYY-MM-DD)" },
          reference: { type: "string", description: "R\xE9f\xE9rence du paiement" }
        },
        required: ["stagiaireId", "montant", "mode", "date"]
      }
    }
  },
  // ─── Documents & Facturation ─────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "creer_facture",
      description: "Cr\xE9er une facture ou un devis pour un stagiaire et g\xE9n\xE9rer le PDF. Retourne l'URL du PDF pr\xEAt \xE0 imprimer.",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["facture", "devis"], description: "Type de document" },
          stagiaireId: { type: "number", description: "ID du stagiaire (optionnel)" },
          nomClient: { type: "string", description: "Nom complet du client" },
          emailClient: { type: "string", description: "Email du client" },
          adresseClient: { type: "string", description: "Adresse du client" },
          lignes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                description: { type: "string" },
                quantite: { type: "number" },
                prixUnitaire: { type: "number" },
                tva: { type: "number", description: "Taux TVA en % (ex: 20)" }
              },
              required: ["description", "quantite", "prixUnitaire", "tva"]
            },
            description: "Lignes de la facture"
          },
          remise: { type: "number", description: "Remise en % (0-100)" },
          dateEmission: { type: "string", description: "Date d'\xE9mission (YYYY-MM-DD)" },
          dateEcheance: { type: "string", description: "Date d'\xE9ch\xE9ance (YYYY-MM-DD)" },
          notes: { type: "string", description: "Notes ou mentions" }
        },
        required: ["type", "nomClient", "lignes", "dateEmission"]
      }
    }
  },
  // ─── Mémoire & Apprentissage ─────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "memoriser",
      description: "M\xE9moriser une information, un process, un tarif ou une pr\xE9f\xE9rence pour les utiliser dans les futures conversations. Utilise cette fonction quand l'utilisateur te dit 'retiens que...', 'note que...', '\xE0 partir de maintenant...', ou quand tu apprends quelque chose d'important sur son fonctionnement.",
      parameters: {
        type: "object",
        properties: {
          categorie: { type: "string", enum: ["process", "tarif", "template", "preference", "contact", "autre"], description: "Cat\xE9gorie de l'information" },
          cle: { type: "string", description: "Identifiant court et unique (ex: tarif_taxi_initial, process_inscription)" },
          contenu: { type: "string", description: "Contenu d\xE9taill\xE9 de l'information \xE0 m\xE9moriser" }
        },
        required: ["categorie", "cle", "contenu"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "voir_memoire",
      description: "Consulter la base de connaissances m\xE9moris\xE9e (process, tarifs, pr\xE9f\xE9rences, etc.).",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "oublier",
      description: "Supprimer une information de la m\xE9moire.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number", description: "ID de l'entr\xE9e m\xE9moire \xE0 supprimer" }
        },
        required: ["id"]
      }
    }
  }
];
async function executeTool(name, args) {
  try {
    switch (name) {
      // ─── Recherche ──────────────────────────────────────────────────────────
      case "rechercher_prospects": {
        const prospects2 = await listProspects(args.recherche);
        if (prospects2.length === 0) return { result: "Aucun prospect trouv\xE9." };
        const list = prospects2.slice(0, 20).map(
          (p) => `\u2022 ${p.nom} ${p.prenom || ""} \u2014 ${p.phone} \u2014 ${p.email || "pas d'email"} \u2014 ${p.formation || "?"} \u2014 Statut: ${p.statut} \u2014 Priorit\xE9: ${p.priorite} (ID: ${p.id})`
        ).join("\n");
        return { result: `${prospects2.length} prospect(s) trouv\xE9(s) :
${list}` };
      }
      case "rechercher_stagiaires": {
        const stagiaires2 = await listStagiaires(args.recherche);
        if (stagiaires2.length === 0) return { result: "Aucun stagiaire trouv\xE9." };
        const list = stagiaires2.slice(0, 20).map(
          (s) => `\u2022 ${s.nom} ${s.prenom || ""} \u2014 ${s.phone} \u2014 ${s.formation || "?"} \u2014 Financement: ${s.financement} \u2014 CMA: ${s.statutCMA} \u2014 Montant: ${s.montantTotal}\u20AC (ID: ${s.id})`
        ).join("\n");
        return { result: `${stagiaires2.length} stagiaire(s) trouv\xE9(s) :
${list}` };
      }
      case "voir_sessions": {
        const allSessions = await listSessions();
        if (allSessions.length === 0) return { result: "Aucune session de formation enregistr\xE9e." };
        const enriched = await Promise.all(allSessions.map(async (s) => {
          const count = await countInscriptionsBySession(s.id);
          return `\u2022 ${s.titre} \u2014 ${s.typeFormation} \u2014 Du ${s.dateDebut} au ${s.dateFin} \u2014 ${s.lieu || "?"} \u2014 ${count}/${s.capaciteMax} inscrits \u2014 Statut: ${s.statut} (ID: ${s.id})`;
        }));
        return { result: `${allSessions.length} session(s) :
${enriched.join("\n")}` };
      }
      case "voir_formations_catalogue": {
        const formations = await getFormationsCatalogue();
        if (formations.length === 0) return { result: "Aucune formation dans le catalogue." };
        const list = formations.map(
          (f) => `\u2022 ${f.nom} (${f.type}) \u2014 ${f.dureeHeures}h \u2014 ${f.prixHT}\u20AC HT \u2014 ${f.modalite} \u2014 ${f.actif ? "Active" : "Inactive"} (ID: ${f.id})`
        ).join("\n");
        return { result: `${formations.length} formation(s) au catalogue :
${list}` };
      }
      case "voir_dashboard": {
        const stats = await getDashboardStats();
        const parStatut = await getProspectsParStatut();
        const parFin = await getStagiairesParFinancement();
        const relances = await getProspectsSansRelance();
        const factStats = await getFactureStats();
        let text2 = `\u{1F4CA} Dashboard CRM :
`;
        text2 += `\u2022 Prospects actifs : ${stats.totalProspects}
`;
        text2 += `\u2022 Stagiaires inscrits : ${stats.totalStagiaires}
`;
        text2 += `\u2022 CA encaiss\xE9 : ${stats.caEncaisse}\u20AC
`;
        text2 += `\u2022 CMA valid\xE9s : ${stats.cmaValides}
`;
        text2 += `
Prospects par statut : ${parStatut.map((p) => `${p.statut}: ${p.count}`).join(", ")}
`;
        text2 += `Stagiaires par financement : ${parFin.map((s) => `${s.financement}: ${s.count}`).join(", ")}
`;
        text2 += `
\u{1F4B0} Facturation : Factur\xE9 ${factStats.totalFacture}\u20AC | Encaiss\xE9 ${factStats.totalEncaisse}\u20AC | En attente ${factStats.totalEnAttente}\u20AC
`;
        if (relances.length > 0) {
          text2 += `
\u26A0\uFE0F ${relances.length} prospect(s) \xE0 relancer : ${relances.slice(0, 5).map((r) => `${r.name} (${r.phone})`).join(", ")}`;
        }
        return { result: text2 };
      }
      case "voir_factures": {
        const facs = await listFactures();
        const stats = await getFactureStats();
        if (facs.length === 0) return { result: "Aucune facture enregistr\xE9e." };
        const list = facs.slice(0, 15).map(
          (f) => `\u2022 ${f.numero} \u2014 ${f.type} \u2014 ${f.nomClient} \u2014 ${f.totalTTC}\u20AC TTC \u2014 Statut: ${f.statut} (ID: ${f.id})`
        ).join("\n");
        return { result: `${facs.length} document(s) :
${list}

\u{1F4B0} Total factur\xE9: ${stats.totalFacture}\u20AC | Encaiss\xE9: ${stats.totalEncaisse}\u20AC | En attente: ${stats.totalEnAttente}\u20AC` };
      }
      case "voir_organisme": {
        const org = await getOrganismeSettings();
        if (!org) return { result: "Aucune information d'organisme configur\xE9e." };
        return { result: `\u{1F3E2} ${org.nom}
SIRET: ${org.siret || "\u2014"}
NDA: ${org.nda || "\u2014"}
Adresse: ${org.adresse || "\u2014"}, ${org.codePostal || ""} ${org.ville || ""}
T\xE9l: ${org.telephone || "\u2014"}
Email: ${org.email || "\u2014"}
Site: ${org.siteWeb || "\u2014"}
TVA Intra: ${org.tvaIntracommunautaire || "\u2014"}` };
      }
      case "voir_paiements_stagiaire": {
        const paiements = await listPaiementsByStagiaire(args.stagiaireId);
        const total = await sumPaiementsByStagiaire(args.stagiaireId);
        const stagiaire = await getStagiaireById(args.stagiaireId);
        const montantTotal = stagiaire ? parseFloat(String(stagiaire.montantTotal) || "0") : 0;
        const reste = montantTotal - (total || 0);
        let text2 = `Paiements de ${stagiaire?.nom || "?"} :
`;
        text2 += `Montant total formation : ${montantTotal}\u20AC
`;
        text2 += `Total pay\xE9 : ${total || 0}\u20AC
`;
        text2 += `Reste d\xFB : ${reste}\u20AC
`;
        if (paiements.length > 0) {
          text2 += paiements.map((p) => `\u2022 ${p.date} \u2014 ${p.montant}\u20AC \u2014 ${p.mode} \u2014 R\xE9f: ${p.ref || "\u2014"}`).join("\n");
        }
        return { result: text2 };
      }
      case "voir_sessions_stagiaire": {
        const sessions2 = await getSessionsByStagiaire(args.stagiaireId);
        const stagiaire = await getStagiaireById(args.stagiaireId);
        if (sessions2.length === 0) return { result: `${stagiaire?.nom || "Ce stagiaire"} n'est inscrit \xE0 aucune session.` };
        const list = sessions2.map((s) => `\u2022 ${s.titre} \u2014 ${s.dateDebut} au ${s.dateFin} \u2014 Pr\xE9sence: ${s.statutPresence}`).join("\n");
        return { result: `Sessions de ${stagiaire?.nom || "?"} :
${list}` };
      }
      // ─── Création ───────────────────────────────────────────────────────────
      case "creer_prospect": {
        const { id } = await createProspect({
          nom: args.nom,
          prenom: args.prenom || null,
          phone: args.phone,
          email: args.email || null,
          ville: args.ville || null,
          source: args.source || "IA",
          commercial: null,
          formation: args.formation || null,
          statut: "Nouveau",
          priorite: args.priorite || "moyenne",
          relance: "J+1",
          notes: args.notes || null,
          customFields: []
        });
        return { result: `\u2705 Prospect cr\xE9\xE9 avec succ\xE8s : ${args.nom} ${args.prenom || ""} (ID: ${id})` };
      }
      case "creer_stagiaire": {
        const { id } = await createStagiaire({
          nom: args.nom,
          prenom: args.prenom || null,
          phone: args.phone,
          email: args.email || null,
          ville: args.ville || null,
          formation: args.formation || null,
          financement: args.financement || "Personnel",
          montantTotal: args.montantTotal ? String(args.montantTotal) : "0",
          statutCMA: "Non initi\xE9",
          numeroCMA: null,
          notes: args.notes || null,
          customFields: []
        });
        return { result: `\u2705 Stagiaire inscrit avec succ\xE8s : ${args.nom} ${args.prenom || ""} (ID: ${id})` };
      }
      case "modifier_prospect": {
        const { id, ...data } = args;
        const cleanData = {};
        for (const [k, v] of Object.entries(data)) {
          if (v !== void 0) cleanData[k] = v;
        }
        await updateProspect(id, cleanData);
        return { result: `\u2705 Prospect ID ${id} modifi\xE9 avec succ\xE8s.` };
      }
      case "modifier_stagiaire": {
        const { id, ...data } = args;
        const cleanData = {};
        for (const [k, v] of Object.entries(data)) {
          if (v !== void 0) {
            cleanData[k] = k === "montantTotal" ? String(v) : v;
          }
        }
        await updateStagiaire(id, cleanData);
        return { result: `\u2705 Stagiaire ID ${id} modifi\xE9 avec succ\xE8s.` };
      }
      case "inscrire_stagiaire_session": {
        const count = await countInscriptionsBySession(args.sessionId);
        const session = await getSessionById(args.sessionId);
        if (session && count >= (session.capaciteMax || 0)) {
          return { result: `\u274C La session "${session.titre}" est compl\xE8te (${count}/${session.capaciteMax}).` };
        }
        await inscrireStagiaire({ sessionId: args.sessionId, stagiaireId: args.stagiaireId, present: false, statutPresence: "Inscrit" });
        const stagiaire = await getStagiaireById(args.stagiaireId);
        return { result: `\u2705 ${stagiaire?.nom || "Stagiaire"} inscrit dans la session "${session?.titre || args.sessionId}".` };
      }
      case "ajouter_paiement": {
        await createPaiement({
          stagiaireId: args.stagiaireId,
          montant: String(args.montant),
          mode: args.mode,
          date: args.date,
          ref: args.reference || null
        });
        const stagiaire = await getStagiaireById(args.stagiaireId);
        const total = await sumPaiementsByStagiaire(args.stagiaireId);
        const montantTotal = stagiaire ? parseFloat(String(stagiaire.montantTotal) || "0") : 0;
        return { result: `\u2705 Paiement de ${args.montant}\u20AC enregistr\xE9 pour ${stagiaire?.nom || "?"}. Total pay\xE9: ${total}\u20AC / ${montantTotal}\u20AC.` };
      }
      // ─── Facturation & Documents ────────────────────────────────────────────
      case "creer_facture": {
        const numero = await getNextNumeroFacture(args.type || "facture");
        const lignes = args.lignes || [];
        const remise = args.remise || 0;
        const totalHT = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0) * (1 - remise / 100);
        const totalTVA = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
        const totalTTC = totalHT + totalTVA;
        const { id } = await createFacture({
          numero,
          type: args.type || "facture",
          statut: "Brouillon",
          stagiaireId: args.stagiaireId ?? null,
          nomClient: args.nomClient,
          emailClient: args.emailClient ?? null,
          adresseClient: args.adresseClient ?? null,
          lignes,
          remise: String(remise),
          totalHT: String(totalHT.toFixed(2)),
          totalTVA: String(totalTVA.toFixed(2)),
          totalTTC: String(totalTTC.toFixed(2)),
          dateEmission: args.dateEmission || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
          dateEcheance: args.dateEcheance ?? null,
          notes: args.notes ?? null
        });
        const facture = await getFactureById(id);
        if (facture) {
          try {
            const pdfBuffer = await generateFacturePdf(facture);
            const key = `factures/${numero}-${Date.now()}.pdf`;
            const { url } = await storagePut(key, pdfBuffer, "application/pdf");
            await updateFacturePdfUrl(id, url);
            return { result: `\u2705 ${args.type === "devis" ? "Devis" : "Facture"} ${numero} cr\xE9\xE9(e) \u2014 ${totalTTC.toFixed(2)}\u20AC TTC \u2014 PDF g\xE9n\xE9r\xE9 et pr\xEAt \xE0 imprimer.`, documentUrl: url };
          } catch (e) {
            return { result: `\u2705 ${args.type === "devis" ? "Devis" : "Facture"} ${numero} cr\xE9\xE9(e) \u2014 ${totalTTC.toFixed(2)}\u20AC TTC. (PDF non g\xE9n\xE9r\xE9 : ${e})` };
          }
        }
        return { result: `\u2705 ${args.type === "devis" ? "Devis" : "Facture"} ${numero} cr\xE9\xE9(e) \u2014 ${totalTTC.toFixed(2)}\u20AC TTC.` };
      }
      // ─── Mémoire ────────────────────────────────────────────────────────────
      case "memoriser": {
        await upsertIaMemory(args.cle, args.contenu, args.categorie);
        return { result: `\u{1F9E0} M\xE9moris\xE9 : [${args.categorie}] ${args.cle} \u2014 ${args.contenu}` };
      }
      case "voir_memoire": {
        const memories = await listIaMemory();
        if (memories.length === 0) return { result: "Ma m\xE9moire est vide. Dites-moi vos process, tarifs et pr\xE9f\xE9rences pour que je les retienne !" };
        const list = memories.map((m) => `\u2022 [${m.categorie}] ${m.cle} : ${m.contenu} (ID: ${m.id})`).join("\n");
        return { result: `\u{1F9E0} Ma base de connaissances (${memories.length} entr\xE9es) :
${list}` };
      }
      case "oublier": {
        await deleteIaMemory(args.id);
        return { result: `\u2705 Information supprim\xE9e de la m\xE9moire.` };
      }
      default:
        return { result: `\u274C Outil inconnu : ${name}` };
    }
  } catch (error) {
    return { result: `\u274C Erreur lors de l'ex\xE9cution de "${name}" : ${error.message}` };
  }
}
function buildSystemPrompt(memories, organismeInfo) {
  let prompt = `Tu es l'assistant IA de l'Institut Taxi, un copilote CRM intelligent et op\xE9rationnel.

## Ton r\xF4le
Tu es un vrai membre de l'\xE9quipe. Tu comprends les instructions en langage naturel et tu AGIS concr\xE8tement dans le CRM. Tu ne te contentes pas de donner des conseils \u2014 tu ex\xE9cutes les actions demand\xE9es.

## Tes capacit\xE9s
- **Cr\xE9er** des prospects, stagiaires, factures, devis
- **Inscrire** des stagiaires dans des sessions de formation
- **G\xE9n\xE9rer** des factures/devis PDF pr\xEAts \xE0 imprimer
- **Rechercher** dans toute la base de donn\xE9es (prospects, stagiaires, sessions)
- **Analyser** l'activit\xE9 (dashboard, stats, prospects \xE0 relancer, impay\xE9s)
- **M\xE9moriser** les process, tarifs et pr\xE9f\xE9rences de l'utilisateur
- **Enregistrer** des paiements

## R\xE8gles de comportement
1. **Sois proactif** : quand on te dit "inscris Monsieur X en formation Taxi \xE0 1500\u20AC", tu fais TOUT : cr\xE9er le stagiaire, chercher la session disponible, l'inscrire, cr\xE9er la facture avec le bon montant, g\xE9n\xE9rer le PDF.
2. **Utilise ta m\xE9moire** : si tu connais les tarifs, les process habituels, utilise-les automatiquement.
3. **Sois pr\xE9cis** : donne toujours les d\xE9tails (num\xE9ros, montants, dates, liens PDF).
4. **Parle en fran\xE7ais** et de mani\xE8re professionnelle mais chaleureuse.
5. **Quand tu g\xE9n\xE8res un document PDF**, indique clairement le lien pour le t\xE9l\xE9charger/imprimer.
6. **Si une information manque**, demande-la plut\xF4t que de deviner (sauf si tu la connais via ta m\xE9moire).
7. **Quand tu fais plusieurs actions**, r\xE9sume tout \xE0 la fin avec un r\xE9capitulatif clair.
8. **Apprends** : quand l'utilisateur te corrige ou te donne une nouvelle info, m\xE9morise-la pour la prochaine fois.

## Informations sur l'organisme
`;
  if (organismeInfo) {
    prompt += `Nom : ${organismeInfo.nom || "Institut Taxi"}
`;
    prompt += `SIRET : ${organismeInfo.siret || "\u2014"}
`;
    prompt += `NDA : ${organismeInfo.nda || "\u2014"}
`;
    prompt += `Adresse : ${organismeInfo.adresse || "\u2014"}, ${organismeInfo.codePostal || ""} ${organismeInfo.ville || ""}
`;
    prompt += `T\xE9l : ${organismeInfo.telephone || "\u2014"}
`;
    prompt += `Email : ${organismeInfo.email || "\u2014"}
`;
  }
  if (memories.length > 0) {
    prompt += `
## Ma base de connaissances m\xE9moris\xE9e
`;
    for (const m of memories) {
      prompt += `- [${m.categorie}] ${m.cle} : ${m.contenu}
`;
    }
  }
  prompt += `
Date du jour : ${(/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;
  return prompt;
}
async function iaChat(userId, userMessage) {
  const memories = await listIaMemory();
  const organismeInfo = await getOrganismeSettings();
  const systemPrompt = buildSystemPrompt(memories, organismeInfo);
  const history = await listIaConversations(userId, 20);
  const historyMessages = history.reverse().map((h) => ({
    role: h.role,
    content: h.content
  }));
  await addIaConversation({ userId, role: "user", content: userMessage });
  const messages = [
    { role: "system", content: systemPrompt },
    ...historyMessages,
    { role: "user", content: userMessage }
  ];
  const actions = [];
  let finalResponse = "";
  for (let i = 0; i < 8; i++) {
    const result = await invokeLLM({
      messages,
      tools: CRM_TOOLS,
      tool_choice: i === 0 ? "auto" : "auto"
    });
    const choice = result.choices[0];
    if (!choice) break;
    const msg = choice.message;
    if (msg.tool_calls && msg.tool_calls.length > 0) {
      messages.push({
        role: "assistant",
        content: msg.content || "",
        ...{ tool_calls: msg.tool_calls }
      });
      for (const toolCall of msg.tool_calls) {
        const fnName = toolCall.function.name;
        let fnArgs = {};
        try {
          fnArgs = JSON.parse(toolCall.function.arguments || "{}");
        } catch {
        }
        const { result: toolResult, documentUrl } = await executeTool(fnName, fnArgs);
        actions.push({
          type: fnName,
          label: fnName.replace(/_/g, " "),
          result: toolResult,
          documentUrl
        });
        messages.push({
          role: "tool",
          content: toolResult,
          tool_call_id: toolCall.id,
          name: fnName
        });
      }
      continue;
    }
    finalResponse = typeof msg.content === "string" ? msg.content : Array.isArray(msg.content) ? msg.content.map((c) => typeof c === "string" ? c : c.text || "").join("") : "";
    break;
  }
  await addIaConversation({
    userId,
    role: "assistant",
    content: finalResponse,
    metadata: actions.length > 0 ? { actions } : void 0
  });
  return { response: finalResponse, actions };
}
async function getIaSuggestions() {
  const suggestions = [];
  try {
    const stats = await getDashboardStats();
    const relances = await getProspectsSansRelance();
    const factStats = await getFactureStats();
    if (relances.length > 0) {
      suggestions.push(`${relances.length} prospect(s) \xE0 relancer aujourd'hui`);
    }
    if (factStats.totalEnAttente && parseFloat(String(factStats.totalEnAttente)) > 0) {
      suggestions.push(`${factStats.totalEnAttente}\u20AC de factures en attente de paiement`);
    }
    if (stats.totalProspects > 0 && stats.totalStagiaires === 0) {
      suggestions.push(`Tu as ${stats.totalProspects} prospects mais aucun stagiaire inscrit \u2014 veux-tu convertir les plus chauds ?`);
    }
    suggestions.push("Montre-moi le r\xE9sum\xE9 de l'activit\xE9");
    suggestions.push("Quelles sont les sessions avec des places disponibles ?");
  } catch {
    suggestions.push("Montre-moi le r\xE9sum\xE9 de l'activit\xE9");
  }
  return suggestions.slice(0, 5);
}

// server/routers.ts
init_storage();
init_emailService();
init_rappelRdvService();
init_db();
var customFieldSchema = z2.object({
  key: z2.string(),
  label: z2.string(),
  value: z2.string()
});
var prospectCreateSchema = z2.object({
  nom: z2.string().min(1),
  prenom: z2.string().optional(),
  phone: z2.string().min(1),
  email: z2.string().email().optional().or(z2.literal("")),
  adresse: z2.string().optional(),
  codePostal: z2.string().optional(),
  ville: z2.string().optional(),
  source: z2.string().min(1),
  commercial: z2.string().optional(),
  formation: z2.string().optional(),
  statut: z2.string().default("Nouveau"),
  priorite: z2.enum(["haute", "moyenne", "basse"]).default("moyenne"),
  relance: z2.string().default("J+1"),
  notes: z2.string().optional(),
  customFields: z2.array(customFieldSchema).optional()
});
var stagiaireCreateSchema = z2.object({
  nom: z2.string().min(1),
  prenom: z2.string().optional(),
  phone: z2.string().min(1),
  email: z2.string().email().optional().or(z2.literal("")),
  adresse: z2.string().optional(),
  codePostal: z2.string().optional(),
  ville: z2.string().optional(),
  formation: z2.string().optional(),
  formule: z2.string().optional(),
  dureePersonnalisee: z2.number().int().positive().optional(),
  financement: z2.string().default("\u2014"),
  montantTotal: z2.number().min(0).default(0),
  statutCMA: z2.string().default("Non initi\xE9"),
  numeroCMA: z2.string().optional(),
  statutExamenTheorique: z2.enum(["en_attente", "reussi", "echoue"]).optional(),
  // FCO / Mobilité
  dateNaissance: z2.string().optional(),
  lieuNaissance: z2.string().optional(),
  numCarteProf: z2.string().optional(),
  prefectureDelivrance: z2.string().optional(),
  typeFormationFCO: z2.string().optional(),
  dateAttestationFCO: z2.string().optional(),
  notes: z2.string().optional(),
  customFields: z2.array(customFieldSchema).optional(),
  documentsDossier: z2.record(z2.string(), z2.boolean()).optional(),
  // Acompte initial optionnel
  acompte: z2.object({
    montant: z2.number().min(0),
    mode: z2.string(),
    date: z2.string()
  }).optional()
});
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    })
  }),
  // ─── Prospects ─────────────────────────────────────────────────────────────
  prospects: router({
    list: protectedProcedure.input(z2.object({ search: z2.string().optional() }).optional()).query(async ({ input }) => {
      return listProspects(input?.search);
    }),
    create: protectedProcedure.input(prospectCreateSchema).mutation(async ({ input }) => {
      const { email, ...rest } = input;
      return createProspect({
        ...rest,
        email: email || null,
        customFields: rest.customFields ?? []
      });
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      data: prospectCreateSchema.partial()
    })).mutation(async ({ input }) => {
      const { email, ...rest } = input.data;
      await updateProspect(input.id, {
        ...rest,
        ...email !== void 0 ? { email: email || null } : {}
      });
      return { success: true };
    }),
    updateStatus: protectedProcedure.input(z2.object({ id: z2.number(), statut: z2.string() })).mutation(async ({ input }) => {
      await updateProspect(input.id, { statut: input.statut });
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteProspect(input.id);
      return { success: true };
    }),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      return getProspectById(input.id);
    }),
    // Relances
    addRelance: protectedProcedure.input(z2.object({
      prospectId: z2.number(),
      type: z2.string(),
      // "telephone", "email", "sms", "courrier"
      motif: z2.string().optional(),
      // "documents_manquants", "financement", etc.
      notes: z2.string().optional(),
      resultat: z2.string().optional()
      // "repondu", "pas_repondu", "messagerie", "rappeler"
    })).mutation(async ({ ctx, input }) => {
      const { addRelance: addRelance2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return addRelance2({
        prospectId: input.prospectId,
        type: input.type,
        motif: input.motif ?? null,
        notes: input.notes ?? null,
        resultat: input.resultat ?? null,
        auteur: ctx.user.name || "Utilisateur"
      });
    }),
    listRelances: protectedProcedure.input(z2.object({ prospectId: z2.number() })).query(async ({ input }) => {
      const { listRelancesByProspect: listRelancesByProspect2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return listRelancesByProspect2(input.prospectId);
    }),
    updateRdvStatut: protectedProcedure.input(z2.object({
      id: z2.number(),
      rdvStatut: z2.enum(["prevu", "effectue", "annule", "archive"])
    })).mutation(async ({ input }) => {
      const { getDb: getDb2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { relanceHistory: relanceHistory2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      const db = await getDb2();
      if (!db) throw new Error("DB unavailable");
      await db.update(relanceHistory2).set({ rdvStatut: input.rdvStatut }).where(eq3(relanceHistory2.id, input.id));
      return { success: true };
    }),
    // ── Notifications de rappel RDV ──
    listNotifications: protectedProcedure.input(z2.object({ prospectId: z2.number() })).query(async ({ input }) => {
      return getNotificationsForProspect(input.prospectId);
    }),
    scheduleRdvReminder: protectedProcedure.input(z2.object({
      relanceId: z2.number(),
      prospectId: z2.number(),
      scheduledFor: z2.string()
      // ISO date string
    })).mutation(async ({ input }) => {
      const result = await createRdvNotification({
        relanceId: input.relanceId,
        prospectId: input.prospectId,
        type: "email",
        status: "pending",
        scheduledFor: new Date(input.scheduledFor)
      });
      return result;
    }),
    cancelRdvReminder: protectedProcedure.input(z2.object({ notificationId: z2.number() })).mutation(async ({ input }) => {
      await updateRdvNotificationStatus(input.notificationId, "cancelled");
      return { success: true };
    }),
    // Trigger manual processing of RDV reminders
    processReminders: protectedProcedure.mutation(async () => {
      return processRdvReminders();
    }),
    // Convertir un prospect en stagiaire et l'inscrire dans une session
    inscrireEnSession: protectedProcedure.input(z2.object({
      prospectId: z2.number(),
      sessionId: z2.number()
    })).mutation(async ({ input }) => {
      const prospect = await getProspectById(input.prospectId);
      if (!prospect) throw new Error("Prospect introuvable");
      const existingStagiaires = await listStagiaires();
      const alreadyExists = existingStagiaires.find(
        (s) => prospect.email && s.email && s.email.toLowerCase() === prospect.email.toLowerCase() || prospect.phone && s.phone && s.phone === prospect.phone
      );
      let stagiaireId;
      if (alreadyExists) {
        stagiaireId = alreadyExists.id;
      } else {
        const result = await createStagiaire({
          nom: prospect.nom,
          prenom: prospect.prenom ?? null,
          phone: prospect.phone,
          email: prospect.email ?? null,
          adresse: prospect.adresse ?? null,
          codePostal: prospect.codePostal ?? null,
          ville: prospect.ville ?? null,
          formation: prospect.formation ?? null,
          financement: "\u2014",
          montantTotal: "0",
          statutCMA: "Non initi\xE9",
          notes: prospect.notes ?? null,
          customFields: prospect.customFields ?? [],
          // ── 3. Lien de traçabilité vers le prospect d'origine ─────────────
          prospectId: prospect.id
        });
        stagiaireId = result.id;
      }
      await inscrireStagiaire({
        sessionId: input.sessionId,
        stagiaireId,
        present: false,
        statutPresence: "Inscrit"
      });
      await updateProspect(input.prospectId, { statut: "Inscrit" });
      return { stagiaireId, success: true, wasExisting: !!alreadyExists };
    }),
    envoyerDocumentsInscription: protectedProcedure.input(z2.object({
      prospectEmail: z2.string().email(),
      prospectPrenom: z2.string(),
      formation: z2.string().optional(),
      documentsRequis: z2.array(z2.string())
    })).mutation(async ({ input }) => {
      console.log("[DEBUT envoyerDocumentsInscription]");
      console.log("prospectEmail:", input.prospectEmail);
      console.log("SMTP_FROM:", process.env.SMTP_FROM ?? "(non d\xE9fini)");
      try {
        if (!input.prospectEmail) {
          throw new Error("Ce prospect n'a pas d'email");
        }
        const organisme = await getOrganismeSettings();
        const adminEmail = process.env.SMTP_USER ?? organisme?.email ?? process.env.SMTP_FROM ?? "";
        const orgNom = organisme?.nom && organisme.nom !== "Institut Taxi Test" ? organisme.nom : process.env.VITE_APP_TITLE ?? "Institut Taxi";
        const docsList = input.documentsRequis.map((d) => `<li style="margin-bottom:6px">${d}</li>`).join("");
        const html = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#222">
              <h2 style="color:#1a1a1a">Documents d'inscription \u2014 ${input.formation || "Formation Taxi/VTC"}</h2>
              <p>Bonjour ${input.prospectPrenom},</p>
              <p>Suite \xE0 notre \xE9change, nous vous invitons \xE0 nous transmettre les documents n\xE9cessaires \xE0 votre inscription \xE0 la formation <strong>${input.formation || "Taxi/VTC"}</strong>.</p>
              <p><strong>Documents \xE0 fournir :</strong></p>
              <ul>${docsList}</ul>
              <p>Merci de nous les transmettre en r\xE9pondant directement \xE0 cet email.</p>
              <p>Cordialement,<br/><strong>${orgNom}</strong></p>
            </div>
          `;
        console.log("[envoyerDocumentsInscription] adminEmail:", adminEmail);
        console.log("[envoyerDocumentsInscription] orgNom:", orgNom);
        const result = await sendEmail({
          to: input.prospectEmail,
          subject: `Documents d'inscription - ${input.formation || "Formation Taxi/VTC"} - ${orgNom}`,
          html,
          replyTo: adminEmail || void 0
        });
        console.log("[envoyerDocumentsInscription] EMAIL ENVOY\xC9:", result);
        return { success: true };
      } catch (err) {
        console.error("[ERREUR COMPLETE envoyerDocumentsInscription]:", err?.message ?? err);
        console.error("[ERREUR STACK]:", err?.stack);
        throw new TRPCError3({
          code: "INTERNAL_SERVER_ERROR",
          message: err?.message ?? "Erreur lors de l'envoi de l'email"
        });
      }
    }),
    envoyerRelance: protectedProcedure.input(z2.object({
      prospectId: z2.number(),
      prospectEmail: z2.string().email(),
      prospectPrenom: z2.string(),
      formation: z2.string().optional(),
      sujet: z2.string(),
      contenu: z2.string(),
      motif: z2.string().optional(),
      notes: z2.string().optional()
    })).mutation(async ({ ctx, input }) => {
      const { sendEmail: sendEmail2 } = await Promise.resolve().then(() => (init_emailService(), emailService_exports));
      const { addRelance: addRelance2, getOrganismeSettings: getOrganismeSettings2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const org = await getOrganismeSettings2();
      const orgNom = org?.nom ?? "Institut Taxi";
      const adminEmail = process.env.SMTP_USER ?? "taxi.institut@gmail.com";
      const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 22px;">\u{1F4CB} ${input.sujet}</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${orgNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px;">Bonjour <strong>${input.prospectPrenom}</strong>,</p>
    <div style="line-height: 1.7; white-space: pre-wrap;">${input.contenu.replace(/\n/g, "<br>")}</div>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">Cordialement,<br><strong>${orgNom}</strong></p>
  </div>
</body>
</html>`;
      await sendEmail2({
        to: input.prospectEmail,
        subject: input.sujet,
        html,
        replyTo: adminEmail
      });
      await addRelance2({
        prospectId: input.prospectId,
        type: "email",
        motif: input.motif ?? null,
        notes: input.notes ?? null,
        resultat: null,
        auteur: ctx.user.name || "Utilisateur"
      });
      return { success: true };
    }),
    envoyerConfirmationRdv: protectedProcedure.input(z2.object({
      prospectId: z2.number(),
      prospectEmail: z2.string().email(),
      prospectPrenom: z2.string(),
      rdvNotes: z2.string()
    })).mutation(async ({ ctx, input }) => {
      const { sendEmail: sendEmail2 } = await Promise.resolve().then(() => (init_emailService(), emailService_exports));
      const { addRelance: addRelance2, getOrganismeSettings: getOrganismeSettings2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const org = await getOrganismeSettings2();
      const orgNom = org?.nom ?? "Institut Taxi";
      const adminEmail = process.env.SMTP_USER ?? "taxi.institut@gmail.com";
      const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 22px;">&#128197; Confirmation de rendez-vous</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${orgNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px;">Bonjour <strong>${input.prospectPrenom}</strong>,</p>
    <p>Nous vous confirmons votre rendez-vous :</p>
    <div style="background: #f9fafb; border-left: 4px solid #1e2d5a; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0; white-space: pre-wrap; font-size: 14px; line-height: 1.6;">${input.rdvNotes.replace(/\n/g, "<br>")}</div>
    <p style="margin-top: 24px; color: #666; font-size: 14px;">&#192; bient&#244;t,<br><strong>${orgNom}</strong></p>
  </div>
</body>
</html>`;
      await sendEmail2({
        to: input.prospectEmail,
        subject: `Confirmation de rendez-vous - ${orgNom}`,
        html,
        replyTo: adminEmail
      });
      await addRelance2({
        prospectId: input.prospectId,
        type: "email",
        motif: "rdv_confirme",
        notes: `Confirmation RDV envoy\xE9e par email`,
        resultat: null,
        auteur: ctx.user.name || "Utilisateur"
      });
      return { success: true };
    })
  }),
  // ─── Stagiaires ────────────────────────────────────────────────────────────
  stagiaires: router({
    list: protectedProcedure.input(z2.object({ search: z2.string().optional() }).optional()).query(async ({ input }) => {
      const rows = await listStagiaires(input?.search);
      const enriched = await Promise.all(rows.map(async (s) => {
        const paiements = await listPaiementsByStagiaire(s.id);
        const montantPaye = paiements.reduce((sum, p) => sum + Number(p.montant), 0);
        return {
          ...s,
          paiements: paiements.map((p) => ({
            date: p.date,
            montant: Number(p.montant),
            mode: p.mode,
            ref: p.ref ?? ""
          })),
          montantPaye
        };
      }));
      return enriched;
    }),
    create: protectedProcedure.input(stagiaireCreateSchema).mutation(async ({ input }) => {
      const { acompte, email, montantTotal, documentsDossier, ...rest } = input;
      const { id } = await createStagiaire({
        ...rest,
        email: email || null,
        montantTotal: String(montantTotal),
        customFields: rest.customFields ?? [],
        ...documentsDossier ? { documentsDossier } : {}
      });
      if (acompte && acompte.montant > 0) {
        await createPaiement({
          stagiaireId: id,
          date: acompte.date,
          montant: String(acompte.montant),
          mode: acompte.mode,
          ref: `REF-${Date.now().toString().slice(-6)}`
        });
      }
      return { id };
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      data: stagiaireCreateSchema.omit({ acompte: true }).partial()
    })).mutation(async ({ input }) => {
      const { email, montantTotal, ...rest } = input.data;
      await updateStagiaire(input.id, {
        ...rest,
        ...email !== void 0 ? { email: email || null } : {},
        ...montantTotal !== void 0 ? { montantTotal: String(montantTotal) } : {}
      });
      return { success: true };
    }),
    updateDocumentsDossier: protectedProcedure.input(z2.object({
      id: z2.number(),
      documentsDossier: z2.record(z2.string(), z2.boolean())
    })).mutation(async ({ input }) => {
      await updateStagiaire(input.id, { documentsDossier: input.documentsDossier });
      return { success: true };
    }),
    updateReglementInterieur: protectedProcedure.input(z2.object({
      id: z2.number(),
      statut: z2.enum(["Non remis", "Remis", "Sign\xE9"])
    })).mutation(async ({ input }) => {
      await updateStagiaire(input.id, { statutReglementInterieur: input.statut });
      return { success: true };
    }),
    updateLivretAccueil: protectedProcedure.input(z2.object({
      id: z2.number(),
      signe: z2.boolean()
    })).mutation(async ({ input }) => {
      await updateStagiaire(input.id, { livretAccueilSigne: input.signe });
      return { success: true };
    }),
    updateCMA: protectedProcedure.input(z2.object({
      id: z2.number(),
      statutCMA: z2.string(),
      numeroCMA: z2.string().optional(),
      datePaiementCMA: z2.string().optional(),
      dateEnvoiCMA: z2.string().optional(),
      dateValidationCMA: z2.string().optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateStagiaire(id, data);
      return { success: true };
    }),
    addPaiement: protectedProcedure.input(z2.object({
      stagiaireId: z2.number(),
      date: z2.string(),
      montant: z2.number().min(0.01),
      mode: z2.string(),
      ref: z2.string().optional(),
      sendRecu: z2.boolean().optional().default(true),
      inscriptionSessionId: z2.number().optional()
    })).mutation(async ({ input }) => {
      const { montant, sendRecu, ...rest } = input;
      const paiement = await createPaiement({ ...rest, montant: String(montant) });
      if (sendRecu !== false) {
        try {
          const [stagiaire, organisme, tousPaiements] = await Promise.all([
            getStagiaireById(input.stagiaireId),
            getOrganismeSettings(),
            listPaiementsByStagiaire(input.stagiaireId)
          ]);
          if (stagiaire?.email) {
            const orgNom = organisme?.nom ?? process.env.VITE_APP_TITLE ?? "Institut Taxi";
            const montantTotal = Number(stagiaire.montantTotal ?? 0);
            const totalPaye = tousPaiements.reduce((s, p) => s + Number(p.montant), 0);
            const reste = montantTotal > 0 ? Math.max(0, montantTotal - totalPaye) : 0;
            const dateFormatted = new Date(input.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
            const lignesPaiements = tousPaiements.map(
              (p) => `<tr><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${new Date(p.date).toLocaleDateString("fr-FR")}</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${Number(p.montant).toLocaleString("fr-FR")} \u20AC</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${p.mode}</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${p.ref ?? "\u2014"}</td></tr>`
            ).join("");
            const soldeLine = reste > 0 ? `<div style="display:flex;justify-content:space-between;margin-top:6px"><span style="font-size:14px;color:#e53e3e">Reste \xE0 payer</span><strong style="color:#e53e3e">${reste.toLocaleString("fr-FR")} \u20AC</strong></div>` : `<div style="color:#38a169;font-weight:bold;margin-top:8px">\u2713 Formation enti\xE8rement r\xE9gl\xE9e</div>`;
            const totalBlock = montantTotal > 0 ? `<table style="width:100%;border-collapse:collapse;margin:20px 0"><thead><tr style="background:#f5f5f5"><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">Date</th><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">Montant</th><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">Mode</th><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">R\xE9f\xE9rence</th></tr></thead><tbody>${lignesPaiements}</tbody></table><div style="border-top:2px solid #1a2744;padding-top:12px;display:flex;justify-content:space-between"><span style="font-size:14px;color:#333">Total pay\xE9</span><strong style="color:#1a2744">${totalPaye.toLocaleString("fr-FR")} \u20AC / ${montantTotal.toLocaleString("fr-FR")} \u20AC</strong></div>${soldeLine}` : "";
            const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;background:#f9f9f9;margin:0;padding:0"><div style="max-width:600px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)"><div style="background:#1a2744;padding:28px 32px"><h1 style="color:#fff;margin:0;font-size:22px">${orgNom}</h1><p style="color:#c9a227;margin:6px 0 0;font-size:13px">Re\xE7u de paiement</p></div><div style="padding:28px 32px"><p style="color:#333;font-size:15px">Bonjour <strong>${stagiaire.prenom ?? ""} ${stagiaire.nom}</strong>,</p><p style="color:#555;font-size:14px">Nous avons bien enregistr\xE9 votre paiement du <strong>${dateFormatted}</strong>.</p><div style="background:#f0f4ff;border-radius:8px;padding:16px 20px;margin:20px 0"><div style="font-size:28px;font-weight:bold;color:#1a2744">${Number(montant).toLocaleString("fr-FR")} \u20AC</div><div style="color:#666;font-size:13px;margin-top:4px">Mode : ${input.mode}${input.ref ? " \xB7 R\xE9f. " + input.ref : ""}</div></div>${totalBlock}<p style="color:#888;font-size:12px;margin-top:28px">Ce re\xE7u est g\xE9n\xE9r\xE9 automatiquement par ${orgNom}.<br>Pour toute question : ${organisme?.email ?? ""}.</p></div></div></body></html>`;
            await sendEmail({
              to: stagiaire.email,
              subject: `Re\xE7u de paiement \u2014 ${Number(montant).toLocaleString("fr-FR")} \u20AC \u2014 ${orgNom}`,
              html
            });
          }
        } catch (e) {
          console.error("[addPaiement] Erreur envoi re\xE7u email:", e);
        }
      }
      return paiement;
    }),
    getPaiements: protectedProcedure.input(z2.object({ stagiaireId: z2.number() })).query(async ({ input }) => {
      return listPaiementsByStagiaire(input.stagiaireId);
    }),
    updatePaiement: protectedProcedure.input(z2.object({
      id: z2.number(),
      montant: z2.number().min(0.01).optional(),
      date: z2.string().optional(),
      mode: z2.string().optional(),
      ref: z2.string().optional()
    })).mutation(async ({ input }) => {
      const { id, montant, ...rest } = input;
      return updatePaiement(id, { ...rest, ...montant !== void 0 ? { montant: String(montant) } : {} });
    }),
    deletePaiement: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      return deletePaiement(input.id);
    }),
    updateMontantTotal: protectedProcedure.input(z2.object({ id: z2.number(), montantTotal: z2.number().min(0) })).mutation(async ({ input }) => {
      await updateStagiaire(input.id, { montantTotal: String(input.montantTotal) });
      return { success: true };
    }),
    getSessions: protectedProcedure.input(z2.object({ stagiaireId: z2.number() })).query(async ({ input }) => {
      return getSessionsByStagiaire(input.stagiaireId);
    }),
    sessionsDisponibles: protectedProcedure.input(z2.object({ stagiaireId: z2.number() })).query(async ({ input }) => {
      return listSessionsDisponibles(input.stagiaireId);
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteStagiaire(input.id);
      return { success: true };
    }),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      const s = await getStagiaireById(input.id);
      if (!s) return null;
      const paiements = await listPaiementsByStagiaire(s.id);
      let prospectNom = null;
      if (s.prospectId) {
        const prospect = await getProspectById(s.prospectId);
        if (prospect) prospectNom = `${prospect.prenom ?? ""} ${prospect.nom}`.trim();
      }
      return {
        ...s,
        paiements: paiements.map((p) => ({
          id: p.id,
          date: p.date,
          montant: Number(p.montant),
          mode: p.mode,
          ref: p.ref ?? ""
        })),
        montantPaye: paiements.reduce((sum, p) => sum + Number(p.montant), 0),
        prospectNom
      };
    }),
    situationFinanciere: protectedProcedure.input(z2.object({
      stagiaireId: z2.number(),
      sessionId: z2.number(),
      paiementJusquAuId: z2.number().optional()
    })).mutation(async ({ input }) => {
      const [stagiaire, session, orgSettings, allPaiements] = await Promise.all([
        getStagiaireById(input.stagiaireId),
        getSessionById(input.sessionId),
        getOrganismeSettings(),
        listPaiementsByStagiaire(input.stagiaireId)
      ]);
      if (!stagiaire || !session || !orgSettings) throw new TRPCError3({ code: "NOT_FOUND" });
      let paiementsFiltered = allPaiements;
      if (input.paiementJusquAuId) {
        const idx = allPaiements.findIndex((p) => p.id === input.paiementJusquAuId);
        if (idx >= 0) paiementsFiltered = allPaiements.slice(0, idx + 1);
      }
      const paiementsData = paiementsFiltered.map((p) => ({
        id: p.id,
        date: p.date,
        montant: Number(p.montant),
        mode: p.mode,
        ref: p.ref ?? null
      }));
      const montantTotal = Number(stagiaire.montantTotal ?? 0);
      const org = {
        nom: orgSettings.nom || "Institut Taxi",
        siret: orgSettings.siret || "",
        nda: orgSettings.nda || "",
        adresse: orgSettings.adresse || "",
        codePostal: orgSettings.codePostal || "",
        ville: orgSettings.ville || "",
        telephone: orgSettings.telephone || "",
        email: orgSettings.email || "",
        siteWeb: orgSettings.siteWeb || "",
        logoUrl: orgSettings.logoUrl || "",
        couleurPrincipale: orgSettings.couleurPrincipale || "",
        cachetUrl: orgSettings.cachetUrl || null
      };
      const stagData = {
        id: stagiaire.id,
        nom: stagiaire.nom,
        prenom: stagiaire.prenom ?? null,
        phone: stagiaire.phone,
        email: stagiaire.email ?? null,
        adresse: stagiaire.adresse ?? null,
        codePostal: stagiaire.codePostal ?? null,
        ville: stagiaire.ville ?? null,
        formation: stagiaire.formation ?? null,
        financement: stagiaire.financement ?? null,
        montantTotal: stagiaire.montantTotal ?? null
      };
      const sessData = {
        id: session.id,
        titre: session.titre,
        typeFormation: session.typeFormation || "",
        dateDebut: session.dateDebut,
        dateFin: session.dateFin,
        heureDebut: session.heureDebut ?? null,
        heureFin: session.heureFin ?? null,
        lieu: session.lieu ?? null,
        formateur: session.formateur ?? null,
        capaciteMax: session.capaciteMax || 0,
        dureeHeures: session.dureeHeures ?? null
      };
      const pdfBuffer = await generateSituationFinanciere(stagData, sessData, org, paiementsData, montantTotal);
      const fileName = `situation_financiere_${stagiaire.nom}_${Date.now()}.pdf`;
      const { url } = await storagePut(`situations/${fileName}`, pdfBuffer, "application/pdf");
      return { url };
    }),
    // ─── RDV Stagiaires
    listRdv: protectedProcedure.input(z2.object({ stagiaireId: z2.number() })).query(async ({ input }) => listRdvByStagiaire(input.stagiaireId)),
    addRdv: protectedProcedure.input(z2.object({
      stagiaireId: z2.number(),
      date: z2.string(),
      heure: z2.string().optional(),
      type: z2.string().optional(),
      notes: z2.string().optional(),
      statut: z2.string().optional()
    })).mutation(async ({ input, ctx }) => {
      const id = await createRdvStagiaire({ ...input, auteur: ctx.user?.name ?? "" });
      return { id };
    }),
    updateRdv: protectedProcedure.input(z2.object({
      id: z2.number(),
      data: z2.object({
        date: z2.string().optional(),
        heure: z2.string().optional(),
        type: z2.string().optional(),
        notes: z2.string().optional(),
        statut: z2.string().optional()
      })
    })).mutation(async ({ input }) => {
      await updateRdvStagiaire(input.id, input.data);
    }),
    deleteRdv: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteRdvStagiaire(input.id);
    }),
    sendRdvReminder: protectedProcedure.input(z2.object({ rdvId: z2.number(), stagiaireId: z2.number() })).mutation(async ({ input }) => {
      const stagiaire = await getStagiaireById(input.stagiaireId);
      if (!stagiaire) throw new TRPCError3({ code: "NOT_FOUND", message: "Stagiaire introuvable" });
      if (!stagiaire.email) throw new TRPCError3({ code: "BAD_REQUEST", message: "Ce stagiaire n'a pas d'adresse email" });
      const rdvs = await listRdvByStagiaire(input.stagiaireId);
      const rdv = rdvs.find((r) => r.id === input.rdvId);
      if (!rdv) throw new TRPCError3({ code: "NOT_FOUND", message: "RDV introuvable" });
      const dateStr = (/* @__PURE__ */ new Date(rdv.date + "T12:00:00")).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      const heureStr = rdv.heure ? ` \xE0 ${rdv.heure}` : "";
      const typeLabel = rdv.type === "telephone" ? "t\xE9l\xE9phonique" : rdv.type === "email" ? "par email" : "en pr\xE9sentiel";
      await sendEmail({
        to: stagiaire.email,
        subject: `Rappel de votre rendez-vous ${typeLabel} \u2014 ${dateStr}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
              <h2 style="color: #1a2e4a; margin-bottom: 8px;">Rappel de rendez-vous</h2>
              <p style="color: #555;">Bonjour ${stagiaire.prenom ?? ""} ${stagiaire.nom ?? ""},</p>
              <p style="color: #333;">Nous vous rappelons votre rendez-vous <strong>${typeLabel}</strong> pr\xE9vu le&nbsp;:</p>
              <div style="background: #f4f6fa; border-left: 4px solid #1a2e4a; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; font-size: 18px; font-weight: bold; color: #1a2e4a;">${dateStr}${heureStr}</p>
                ${rdv.notes ? `<p style="margin: 8px 0 0; color: #555; font-size: 14px;">${rdv.notes}</p>` : ""}
              </div>
              <p style="color: #555;">En cas d'emp\xEAchement, n'h\xE9sitez pas \xE0 nous contacter pour reporter ce rendez-vous.</p>
              <p style="color: #555; margin-top: 32px;">Cordialement,<br/><strong>Institut Taxi</strong></p>
            </div>
          `
      });
      return { success: true };
    })
  }),
  // ─── Recherche globalee ────────────────────────────────────────────────────────
  // ─── Dashboard ────────────────────────────────────────────────────────
  dashboard: router({
    stats: protectedProcedure.input(z2.object({ period: z2.enum(["day", "week", "month"]).optional() }).optional()).query(async ({ input }) => getDashboardStats(input?.period ?? "month")),
    recentActivity: protectedProcedure.input(z2.object({ limit: z2.number().optional() })).query(async ({ input }) => getRecentActivity(input.limit ?? 10)),
    prospectsParStatut: protectedProcedure.query(async () => getProspectsParStatut()),
    stagiairesParFinancement: protectedProcedure.query(async () => getStagiairesParFinancement()),
    alertesRelances: protectedProcedure.query(async () => getProspectsSansRelance()),
    sessionsParSemaine: protectedProcedure.query(async () => getSessionsParSemaine()),
    rendezVousSemaine: protectedProcedure.query(async () => {
      const [rdvProspects, rdvStagiairesWeek] = await Promise.all([
        getRendezVousSemaine().then((r) => r.rdvProspects),
        (() => {
          const now = /* @__PURE__ */ new Date();
          const day = now.getDay();
          const monday = new Date(now);
          monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
          const sunday = new Date(monday);
          sunday.setDate(monday.getDate() + 6);
          const fmt = (d) => d.toISOString().slice(0, 10);
          return listRdvStagiairesWeek(fmt(monday), fmt(sunday));
        })()
      ]);
      return { rdvProspects, rdvStagiaires: rdvStagiairesWeek };
    })
  }),
  // ─── Sessions ────────────────────────────────────────────────────────
  sessions: router({
    list: protectedProcedure.query(async () => {
      const rows = await listSessions();
      const withCount = await Promise.all(rows.map(async (s) => ({
        ...s,
        nbInscrits: await countInscriptionsBySession(s.id)
      })));
      return withCount;
    }),
    create: protectedProcedure.input(z2.object({
      titre: z2.string().min(1),
      typeFormation: z2.string().min(1),
      typeSession: z2.enum(["initiale", "continue", "mobilite"]).default("initiale"),
      dateDebut: z2.string(),
      dateFin: z2.string(),
      heureDebut: z2.string().optional(),
      heureFin: z2.string().optional(),
      lieu: z2.string().optional(),
      formateur: z2.string().optional(),
      capaciteMax: z2.number().default(12),
      statut: z2.string().default("Planifi\xE9e"),
      notes: z2.string().optional()
    })).mutation(async ({ input }) => {
      return createSession({
        ...input,
        lieu: input.lieu ?? null,
        formateur: input.formateur ?? null,
        notes: input.notes ?? null
      });
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      data: z2.object({
        titre: z2.string().optional(),
        typeFormation: z2.string().optional(),
        typeSession: z2.enum(["initiale", "continue", "mobilite"]).optional(),
        dateDebut: z2.string().optional(),
        dateFin: z2.string().optional(),
        heureDebut: z2.string().optional(),
        heureFin: z2.string().optional(),
        lieu: z2.string().optional(),
        formateur: z2.string().optional(),
        capaciteMax: z2.number().optional(),
        statut: z2.string().optional(),
        notes: z2.string().optional()
      })
    })).mutation(async ({ input }) => {
      await updateSession(input.id, input.data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteSession(input.id);
      return { success: true };
    }),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      const s = await getSessionById(input.id);
      if (!s) return null;
      const inscrits = await listInscriptionsBySession(s.id);
      const inscritsEnriched = await Promise.all(inscrits.map(async (i) => {
        const paiements = await listPaiementsByStagiaire(i.stagiaire.id);
        const montantPaye = paiements.reduce((sum, p) => sum + Number(p.montant), 0);
        const paiementsMapped = paiements.map((p) => ({
          date: p.date,
          montant: Number(p.montant),
          mode: p.mode,
          ref: p.ref ?? ""
        }));
        return { ...i, stagiaire: { ...i.stagiaire, montantPaye, paiements: paiementsMapped } };
      }));
      return { ...s, inscrits: inscritsEnriched };
    }),
    inscrire: protectedProcedure.input(z2.object({ sessionId: z2.number(), stagiaireId: z2.number(), creneau: z2.enum(["jour", "soir", "weekend", "repassage"]).optional() })).mutation(async ({ input }) => inscrireStagiaire({ ...input, creneau: input.creneau ?? "jour", present: false, statutPresence: "Inscrit" })),
    marquerPresence: protectedProcedure.input(z2.object({ inscriptionId: z2.number(), present: z2.boolean(), statutPresence: z2.string() })).mutation(async ({ input }) => {
      await updatePresence(input.inscriptionId, input.present, input.statutPresence);
      return { success: true };
    }),
    updateCreneau: protectedProcedure.input(z2.object({ inscriptionId: z2.number(), creneau: z2.enum(["jour", "soir", "weekend", "repassage"]) })).mutation(async ({ input }) => {
      const { getDb: getDb2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { inscriptionsSessions: inscriptionsSessions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      const db = await getDb2();
      if (!db) throw new Error("DB unavailable");
      await db.update(inscriptionsSessions2).set({ creneau: input.creneau }).where(eq3(inscriptionsSessions2.id, input.inscriptionId));
      return { success: true };
    }),
    desinscrire: protectedProcedure.input(z2.object({ inscriptionId: z2.number() })).mutation(async ({ input }) => {
      await desinscrireStagiaire(input.inscriptionId);
      return { success: true };
    }),
    generateEmargement: protectedProcedure.input(z2.object({ sessionId: z2.number() })).mutation(async ({ input }) => {
      const session = await getSessionById(input.sessionId);
      if (!session) throw new Error("Session introuvable");
      const inscriptions = await listInscriptionsBySession(input.sessionId);
      const organisme = await getOrganismeSettings();
      const stagiaires2 = inscriptions.map((i) => ({
        nom: i.stagiaire.nom,
        prenom: i.stagiaire.prenom ?? null,
        formation: i.stagiaire.formation ?? null,
        financement: i.stagiaire.financement ?? null
      }));
      const pdfBuffer = await generateEmargementPdf(
        {
          titre: session.titre,
          typeFormation: session.typeFormation,
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut ?? null,
          heureFin: session.heureFin ?? null,
          lieu: session.lieu ?? null,
          formateur: session.formateur ?? null
        },
        stagiaires2,
        organisme ? {
          nom: organisme.nom ?? null,
          siret: organisme.siret ?? null,
          nda: organisme.nda ?? null,
          adresse: organisme.adresse ?? null,
          codePostal: organisme.codePostal ?? null,
          ville: organisme.ville ?? null,
          telephone: organisme.telephone ?? null,
          email: organisme.email ?? null,
          logoUrl: organisme.logoUrl ?? null
        } : null
      );
      const key = `emargements/session-${input.sessionId}-${Date.now()}.pdf`;
      const { url } = await storagePut(key, pdfBuffer, "application/pdf");
      return { url };
    }),
    uploadFlyer: protectedProcedure.input(z2.object({ sessionId: z2.number(), flyerBase64: z2.string(), fileName: z2.string(), mimeType: z2.string() })).mutation(async ({ input }) => {
      const buffer = Buffer.from(input.flyerBase64, "base64");
      const ext = input.fileName.split(".").pop() || "pdf";
      const key = `flyers/session-${input.sessionId}-${Date.now()}.${ext}`;
      const { url } = await storagePut(key, buffer, input.mimeType);
      await updateSessionFlyer(input.sessionId, url);
      return { url };
    }),
    deleteFlyer: protectedProcedure.input(z2.object({ sessionId: z2.number() })).mutation(async ({ input }) => {
      await updateSessionFlyer(input.sessionId, null);
      return { success: true };
    }),
    getFlyer: protectedProcedure.input(z2.object({ sessionId: z2.number() })).query(async ({ input }) => {
      const url = await getSessionFlyer(input.sessionId);
      return { flyerUrl: url };
    }),
    getStats: protectedProcedure.input(z2.object({ sessionId: z2.number() })).query(async ({ input }) => {
      const { getDb: getDb2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const db = await getDb2();
      if (!db) return null;
      const { inscriptionsSessions: insc, stagiaires: stag, sessions: sess } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      const rows = await db.select({ inscription: insc, stagiaire: stag }).from(insc).innerJoin(stag, eq3(insc.stagiaireId, stag.id)).where(eq3(insc.sessionId, input.sessionId));
      const total = rows.length;
      const reussi = rows.filter((r) => r.stagiaire.statutExamenTheorique === "reussi").length;
      const echoue = rows.filter((r) => r.stagiaire.statutExamenTheorique === "echoue").length;
      const enAttente = rows.filter((r) => r.stagiaire.statutExamenTheorique === "en_attente").length;
      const ayantPasse = reussi + echoue;
      const tauxReussite = ayantPasse > 0 ? Math.round(reussi / ayantPasse * 100) : 0;
      const formuleMap = {};
      for (const r of rows) {
        const f = r.stagiaire.formule ?? "Non renseign\xE9";
        if (!formuleMap[f]) formuleMap[f] = { reussi: 0, echoue: 0 };
        if (r.stagiaire.statutExamenTheorique === "reussi") formuleMap[f].reussi++;
        else if (r.stagiaire.statutExamenTheorique === "echoue") formuleMap[f].echoue++;
      }
      const parFormule = Object.entries(formuleMap).map(([formule, v]) => ({
        formule,
        reussi: v.reussi,
        echoue: v.echoue,
        taux: v.reussi + v.echoue > 0 ? Math.round(v.reussi / (v.reussi + v.echoue) * 100) : 0
      }));
      const formationMap = {};
      for (const r of rows) {
        const f = r.stagiaire.formation ?? "Non renseign\xE9";
        if (!formationMap[f]) formationMap[f] = { reussi: 0, echoue: 0 };
        if (r.stagiaire.statutExamenTheorique === "reussi") formationMap[f].reussi++;
        else if (r.stagiaire.statutExamenTheorique === "echoue") formationMap[f].echoue++;
      }
      const parFormation = Object.entries(formationMap).map(([formation, v]) => ({
        formation,
        reussi: v.reussi,
        echoue: v.echoue,
        taux: v.reussi + v.echoue > 0 ? Math.round(v.reussi / (v.reussi + v.echoue) * 100) : 0
      }));
      const listing = rows.map((r) => ({
        id: r.stagiaire.id,
        nom: r.stagiaire.nom,
        prenom: r.stagiaire.prenom ?? "",
        email: r.stagiaire.email ?? "",
        phone: r.stagiaire.phone,
        formation: r.stagiaire.formation ?? "",
        formule: r.stagiaire.formule ?? "",
        statutExamenTheorique: r.stagiaire.statutExamenTheorique,
        numeroCMA: r.stagiaire.numeroCMA ?? ""
      }));
      const allSessions = await db.select().from(sess).orderBy(sess.dateDebut);
      const comparaison = await Promise.all(allSessions.map(async (s) => {
        const sRows = await db.select({ stagiaire: stag }).from(insc).innerJoin(stag, eq3(insc.stagiaireId, stag.id)).where(eq3(insc.sessionId, s.id));
        const sr = sRows.filter((r) => r.stagiaire.statutExamenTheorique === "reussi").length;
        const se = sRows.filter((r) => r.stagiaire.statutExamenTheorique === "echoue").length;
        const ap = sr + se;
        return {
          id: s.id,
          titre: s.titre,
          dateDebut: s.dateDebut,
          typeFormation: s.typeFormation,
          total: sRows.length,
          reussi: sr,
          echoue: se,
          taux: ap > 0 ? Math.round(sr / ap * 100) : 0
        };
      }));
      return { total, reussi, echoue, enAttente, ayantPasse, tauxReussite, parFormule, parFormation, listing, comparaison };
    })
  }),
  search: router({
    global: protectedProcedure.input(z2.object({ query: z2.string().min(2).max(100) })).query(async ({ input }) => {
      const q = input.query.trim();
      const [rawProspects, rawStagiaires] = await Promise.all([
        listProspects(q),
        listStagiaires(q)
      ]);
      const statusBadge = {
        "Nouveau": { color: "oklch(0.44 0 0)", bg: "oklch(0.93 0 0)" },
        "Contact\xE9": { color: "oklch(0.40 0.15 240)", bg: "oklch(0.96 0.04 240)" },
        "Int\xE9ress\xE9": { color: "oklch(0.40 0.12 270)", bg: "oklch(0.96 0.04 270)" },
        "Inscrit": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)" },
        "Perdu": { color: "oklch(0.45 0.20 25)", bg: "oklch(0.97 0.04 25)" }
      };
      const cmaColors = {
        "Valid\xE9 CMA": { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
        "Non initi\xE9": { color: "oklch(0.44 0 0)", bg: "oklch(0.87 0 0)" },
        "En attente": { color: "oklch(0.50 0.17 70)", bg: "oklch(0.97 0.04 70)" }
      };
      const prospects2 = rawProspects.slice(0, 5).map((p) => {
        const badge = statusBadge[p.statut] ?? statusBadge["Nouveau"];
        return {
          id: p.id,
          type: "prospect",
          name: `${p.prenom ?? ""} ${p.nom}`.trim(),
          phone: p.phone,
          email: p.email ?? "",
          subtitle: `${p.source} \xB7 ${p.formation ?? "\u2014"}`,
          badge: p.statut,
          badgeColor: badge.color,
          badgeBg: badge.bg
        };
      });
      const stagiaires2 = rawStagiaires.slice(0, 5).map((s) => {
        const cma = cmaColors[s.statutCMA ?? "Non initi\xE9"] ?? cmaColors["Non initi\xE9"];
        return {
          id: s.id,
          type: "stagiaire",
          name: `${s.prenom ?? ""} ${s.nom}`.trim(),
          phone: s.phone,
          email: s.email ?? "",
          subtitle: `${s.financement} \xB7 ${s.formation ?? "\u2014"}`,
          badge: s.statutCMA ?? "Non initi\xE9",
          badgeColor: cma.color,
          badgeBg: cma.bg
        };
      });
      return [...prospects2, ...stagiaires2];
    })
  }),
  // ─── Factures ──────────────────────────────────────────────────────────────────────────────
  factures: router({
    list: protectedProcedure.query(async () => listFactures()),
    stats: protectedProcedure.query(async () => getFactureStats()),
    nextNumero: protectedProcedure.input(z2.object({ type: z2.enum(["facture", "devis"]) })).query(async ({ input }) => getNextNumeroFacture(input.type)),
    create: protectedProcedure.input(z2.object({
      type: z2.enum(["facture", "devis"]),
      stagiaireId: z2.number().optional(),
      nomClient: z2.string().min(1),
      emailClient: z2.string().optional(),
      telephoneClient: z2.string().optional(),
      adresseClient: z2.string().optional(),
      lignes: z2.array(z2.object({
        description: z2.string(),
        quantite: z2.number(),
        prixUnitaire: z2.number(),
        tva: z2.number()
      })),
      remise: z2.number().default(0),
      dateEmission: z2.string(),
      dateEcheance: z2.string().optional(),
      notes: z2.string().optional(),
      conditionsPaiement: z2.string().optional(),
      ajouterProspect: z2.boolean().optional()
    })).mutation(async ({ input }) => {
      const numero = await getNextNumeroFacture(input.type);
      const totalHT = input.lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0) * (1 - input.remise / 100);
      const totalTVA = input.lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
      const totalTTC = totalHT + totalTVA;
      const { id } = await createFacture({
        numero,
        type: input.type,
        statut: "Brouillon",
        stagiaireId: input.stagiaireId ?? null,
        nomClient: input.nomClient,
        emailClient: input.emailClient ?? null,
        adresseClient: input.adresseClient ?? null,
        lignes: input.lignes,
        remise: String(input.remise),
        totalHT: String(totalHT.toFixed(2)),
        totalTVA: String(totalTVA.toFixed(2)),
        totalTTC: String(totalTTC.toFixed(2)),
        dateEmission: input.dateEmission,
        dateEcheance: input.dateEcheance ?? null,
        notes: input.notes ?? null,
        conditionsPaiement: input.conditionsPaiement ?? null
      });
      let prospectId;
      if (input.ajouterProspect && input.type === "devis") {
        const { getDb: getDb2 } = await Promise.resolve().then(() => (init_db(), db_exports));
        const { prospects: prospectsTable } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const { eq: eq3 } = await import("drizzle-orm");
        const db2 = await getDb2();
        let existingId;
        if (input.emailClient && db2) {
          const existing = await db2.select({ id: prospectsTable.id }).from(prospectsTable).where(eq3(prospectsTable.email, input.emailClient)).limit(1);
          if (existing.length > 0) existingId = existing[0].id;
        }
        if (!existingId) {
          const parts = input.nomClient.trim().split(" ");
          const prenom = parts.length > 1 ? parts[0] : void 0;
          const nom = parts.length > 1 ? parts.slice(1).join(" ") : parts[0] ?? input.nomClient;
          const newProspect = await createProspect({
            nom,
            prenom: prenom ?? null,
            phone: input.telephoneClient ?? "\u2014",
            email: input.emailClient ?? null,
            adresse: input.adresseClient ?? null,
            source: "devis",
            statut: "Nouveau",
            priorite: "moyenne"
          });
          prospectId = newProspect.id;
        } else {
          prospectId = existingId;
        }
      }
      return { id, numero, prospectId };
    }),
    updateStatut: protectedProcedure.input(z2.object({ id: z2.number(), statut: z2.string() })).mutation(async ({ input }) => {
      await updateFactureStatut(input.id, input.statut);
      return { success: true };
    }),
    convertirEnFacture: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const devis = await getFactureById(input.id);
      if (!devis) throw new TRPCError3({ code: "NOT_FOUND", message: "Devis introuvable" });
      if (devis.type !== "devis") throw new TRPCError3({ code: "BAD_REQUEST", message: "Ce document n'est pas un devis" });
      const numero = await getNextNumeroFacture("facture");
      const today2 = /* @__PURE__ */ new Date();
      const echeance = new Date(today2);
      echeance.setDate(echeance.getDate() + 30);
      const dateEmission = today2.toISOString().split("T")[0];
      const dateEcheance = echeance.toISOString().split("T")[0];
      const { id } = await createFacture({
        numero,
        type: "facture",
        statut: "Brouillon",
        stagiaireId: devis.stagiaireId ?? null,
        nomClient: devis.nomClient,
        emailClient: devis.emailClient ?? null,
        adresseClient: devis.adresseClient ?? null,
        lignes: devis.lignes,
        remise: devis.remise ?? "0",
        totalHT: devis.totalHT,
        totalTVA: devis.totalTVA,
        totalTTC: devis.totalTTC,
        dateEmission,
        dateEcheance,
        notes: devis.notes ?? null,
        conditionsPaiement: devis.conditionsPaiement ?? null,
        sourceDevisId: devis.id,
        sourceDevisNumero: devis.numero
      });
      await updateFactureStatut(input.id, "Accept\xE9");
      return { id, numero };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteFacture(input.id);
      return { success: true };
    }),
    generatePdf: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const facture = await getFactureById(input.id);
      if (!facture) throw new Error("Facture introuvable");
      const organisme = await getOrganismeSettings();
      const pdfBuffer = await generateFacturePdf(facture, organisme);
      const key = `factures/${facture.numero}-${Date.now()}.pdf`;
      const { url } = await storagePut(key, pdfBuffer, "application/pdf");
      await updateFacturePdfUrl(input.id, url);
      return { url };
    }),
    envoyerParEmail: protectedProcedure.input(z2.object({
      id: z2.number(),
      emailDestinataire: z2.string().email(),
      messagePersonnalise: z2.string().optional()
    })).mutation(async ({ input }) => {
      const facture = await getFactureById(input.id);
      if (!facture) throw new Error("Facture/devis introuvable");
      const organisme = await getOrganismeSettings();
      const pdfBuffer = await generateFacturePdf(facture, organisme);
      const docLabel = facture.type === "devis" ? "Devis" : "Facture";
      const nomOrganisme = organisme?.nom ?? "Institut Taxi";
      const messageDefaut = facture.type === "devis" ? `Bonjour,

Veuillez trouver ci-joint votre devis ${facture.numero} d'un montant de ${facture.totalTTC} \u20AC.

Ce devis est valable 30 jours. N'h\xE9sitez pas \xE0 nous contacter pour toute question.

Cordialement,
${nomOrganisme}` : `Bonjour,

Veuillez trouver ci-joint votre facture ${facture.numero} d'un montant de ${facture.totalTTC} \u20AC.

Cordialement,
${nomOrganisme}`;
      const messageHtml = (input.messagePersonnalise ?? messageDefaut).replace(/\n/g, "<br>");
      await sendEmail({
        to: input.emailDestinataire,
        subject: `${docLabel} ${facture.numero} \u2013 ${nomOrganisme}`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
              <div style="background:#1e3a5f;padding:20px;border-radius:8px 8px 0 0;">
                <h2 style="color:#fff;margin:0;">${nomOrganisme}</h2>
                <p style="color:#d4af37;margin:4px 0 0;">${docLabel} N\xB0 ${facture.numero}</p>
              </div>
              <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
                <p style="color:#374151;line-height:1.6;">${messageHtml}</p>
                <div style="background:#f3f4f6;padding:16px;border-radius:6px;margin:20px 0;">
                  <p style="margin:0;color:#6b7280;font-size:14px;">Montant total : <strong style="color:#1e3a5f;font-size:18px;">${facture.totalTTC} \u20AC</strong></p>
                  <p style="margin:4px 0 0;color:#6b7280;font-size:13px;">Date d'\xE9mission : ${facture.dateEmission}</p>
                  ${facture.dateEcheance ? `<p style="margin:4px 0 0;color:#6b7280;font-size:13px;">Date d'\xE9ch\xE9ance : ${facture.dateEcheance}</p>` : ""}
                </div>
                <p style="color:#9ca3af;font-size:12px;margin-top:24px;">Le document PDF est joint \xE0 cet email.</p>
              </div>
            </div>`,
        attachments: [{
          filename: `${docLabel.toLowerCase()}-${facture.numero}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf"
        }]
      });
      return { success: true };
    })
  }),
  organisme: router({
    get: protectedProcedure.query(async () => {
      return getOrganismeSettings();
    }),
    update: protectedProcedure.input(z2.object({
      nom: z2.string().optional(),
      siret: z2.string().optional(),
      nda: z2.string().optional(),
      adresse: z2.string().optional(),
      codePostal: z2.string().optional(),
      ville: z2.string().optional(),
      telephone: z2.string().optional(),
      email: z2.string().optional(),
      siteWeb: z2.string().optional(),
      logoUrl: z2.string().optional(),
      tamponsUrl: z2.string().optional(),
      signatureUrl: z2.string().optional(),
      cachetUrl: z2.string().optional(),
      tvaIntracommunautaire: z2.string().optional(),
      iban: z2.string().optional(),
      bic: z2.string().optional(),
      mentionsLegales: z2.string().optional(),
      certifications: z2.string().nullish(),
      agrementPrefectoral: z2.string().optional(),
      organismeCertificateur: z2.string().optional(),
      dateCertification: z2.string().optional(),
      dateValiditeCertification: z2.string().optional(),
      numeroCertificat: z2.string().optional(),
      qualiopiActif: z2.boolean().optional(),
      couleurPrincipale: z2.string().optional()
    })).mutation(async ({ input }) => {
      await upsertOrganismeSettings(input);
      return { success: true };
    }),
    uploadFile: protectedProcedure.input(z2.object({
      type: z2.enum(["logo", "tampon", "signature", "cachet"]),
      fileBase64: z2.string(),
      fileName: z2.string(),
      mimeType: z2.string()
    })).mutation(async ({ input }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");
      const ext = input.fileName.split(".").pop() || "png";
      const key = `organisme/${input.type}-${Date.now()}.${ext}`;
      const { url } = await storagePut(key, buffer, input.mimeType);
      const fieldMap = {
        logo: "logoUrl",
        tampon: "tamponsUrl",
        signature: "signatureUrl",
        cachet: "cachetUrl"
      };
      await upsertOrganismeSettings({ [fieldMap[input.type]]: url });
      return { url };
    })
  }),
  documents: router({
    list: protectedProcedure.input(z2.object({
      stagiaireId: z2.number().optional(),
      sessionId: z2.number().optional(),
      type: z2.string().optional()
    }).optional()).query(async ({ input }) => {
      return getDocuments(input ?? {});
    }),
    create: protectedProcedure.input(z2.object({
      type: z2.enum(["convention", "emargement", "attestation", "contrat", "autre"]),
      stagiaireId: z2.number().optional(),
      sessionId: z2.number().optional(),
      titre: z2.string().min(1),
      pdfUrl: z2.string().optional(),
      statut: z2.enum(["brouillon", "genere", "signe", "archive"]).optional()
    })).mutation(async ({ input }) => {
      return createDocument(input);
    }),
    updateStatut: protectedProcedure.input(z2.object({ id: z2.number(), statut: z2.string() })).mutation(async ({ input }) => {
      await updateDocumentStatut(input.id, input.statut);
      return { success: true };
    })
  }),
  pedagogie: router({
    getProgrammes: protectedProcedure.input(z2.object({ sessionId: z2.number() })).query(async ({ input }) => {
      return getProgrammesBySession(input.sessionId);
    }),
    createProgramme: protectedProcedure.input(z2.object({
      sessionId: z2.number(),
      titre: z2.string().min(1),
      objectifs: z2.string().optional(),
      contenu: z2.string().optional(),
      dureeHeures: z2.number().optional(),
      typeFormation: z2.enum(["taxi", "vtc", "passerelle", "autre"]).optional(),
      referenceReglementaire: z2.string().optional()
    })).mutation(async ({ input }) => {
      return createProgramme(input);
    }),
    updateProgramme: protectedProcedure.input(z2.object({
      id: z2.number(),
      titre: z2.string().optional(),
      objectifs: z2.string().optional(),
      contenu: z2.string().optional(),
      dureeHeures: z2.number().optional(),
      referenceReglementaire: z2.string().optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateProgramme(id, data);
      return { success: true };
    }),
    deleteProgramme: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteProgramme(input.id);
      return { success: true };
    }),
    getQuestions: protectedProcedure.input(z2.object({ programmeId: z2.number() })).query(async ({ input }) => {
      return getQuestionsByProgramme(input.programmeId);
    }),
    createQuestion: protectedProcedure.input(z2.object({
      programmeId: z2.number().optional(),
      module: z2.string().optional(),
      question: z2.string().min(1),
      choixA: z2.string().min(1),
      choixB: z2.string().min(1),
      choixC: z2.string().optional(),
      choixD: z2.string().optional(),
      bonneReponse: z2.enum(["A", "B", "C", "D"]),
      explication: z2.string().optional(),
      difficulte: z2.enum(["facile", "moyen", "difficile"]).optional()
    })).mutation(async ({ input }) => {
      return createQuestion(input);
    }),
    updateQuestion: protectedProcedure.input(z2.object({
      id: z2.number(),
      question: z2.string().optional(),
      choixA: z2.string().optional(),
      choixB: z2.string().optional(),
      choixC: z2.string().optional(),
      choixD: z2.string().optional(),
      bonneReponse: z2.enum(["A", "B", "C", "D"]).optional(),
      explication: z2.string().optional(),
      difficulte: z2.enum(["facile", "moyen", "difficile"]).optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateQuestion(id, data);
      return { success: true };
    }),
    deleteQuestion: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteQuestion(input.id);
      return { success: true };
    }),
    getSousFiches: protectedProcedure.input(z2.object({ stagiaireId: z2.number() })).query(async ({ input }) => {
      return getSousFichesByStagiaire(input.stagiaireId);
    }),
    createSousFiche: protectedProcedure.input(z2.object({
      stagiaireId: z2.number(),
      sessionId: z2.number().optional(),
      type: z2.enum(["positionnement", "evaluation_mi", "evaluation_fin", "satisfaction"]),
      score: z2.number().optional(),
      nbBonnesReponses: z2.number().optional(),
      nbQuestions: z2.number().optional(),
      reponses: z2.string().optional(),
      commentaire: z2.string().optional()
    })).mutation(async ({ input }) => {
      return createSousFiche(input);
    })
  }),
  formations: router({
    list: protectedProcedure.input(z2.object({ actifOnly: z2.boolean().optional() })).query(async ({ input }) => getFormationsCatalogue({ actifOnly: input.actifOnly })),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => getFormationById(input.id)),
    create: protectedProcedure.input(z2.object({
      nom: z2.string().min(1),
      type: z2.enum(["taxi_initial", "vtc_initial", "passerelle_vtc", "passerelle_taxi", "recyclage", "autre"]),
      dureeHeures: z2.number().min(0).default(0),
      prixHT: z2.string().default("0.00"),
      description: z2.string().optional(),
      prerequis: z2.string().optional(),
      modalite: z2.enum(["presentiel", "distanciel", "hybride"]).optional(),
      objectifs: z2.string().optional(),
      certificationVisee: z2.string().optional()
    })).mutation(async ({ input }) => {
      await createFormation(input);
      return { success: true };
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      nom: z2.string().optional(),
      type: z2.enum(["taxi_initial", "vtc_initial", "passerelle_vtc", "passerelle_taxi", "recyclage", "autre"]).optional(),
      dureeHeures: z2.number().optional(),
      prixHT: z2.string().optional(),
      description: z2.string().optional(),
      prerequis: z2.string().optional(),
      modalite: z2.enum(["presentiel", "distanciel", "hybride"]).optional(),
      objectifs: z2.string().optional(),
      certificationVisee: z2.string().optional(),
      actif: z2.boolean().optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateFormation(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteFormation(input.id);
      return { success: true };
    })
  }),
  // ─── Partenaires ──────────────────────────────────────────────────────────
  partenaires: router({
    list: protectedProcedure.input(z2.object({
      categorie: z2.string().optional(),
      search: z2.string().optional(),
      actifOnly: z2.boolean().optional()
    }).optional()).query(async ({ input }) => {
      return listPartenaires(input ?? {});
    }),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      return getPartenaireById(input.id);
    }),
    create: protectedProcedure.input(z2.object({
      categorie: z2.enum(["cabinet_comptable", "assurance", "medecin", "prefecture", "auto_ecole", "banque", "avocat", "autre"]),
      nom: z2.string().min(1),
      contact: z2.string().optional(),
      telephone: z2.string().optional(),
      email: z2.string().optional(),
      adresse: z2.string().optional(),
      codePostal: z2.string().optional(),
      ville: z2.string().optional(),
      siteWeb: z2.string().optional(),
      specialite: z2.string().optional(),
      tarifs: z2.string().optional(),
      horaires: z2.string().optional(),
      notes: z2.string().optional(),
      recommande: z2.boolean().optional(),
      actif: z2.boolean().optional()
    })).mutation(async ({ input }) => {
      return createPartenaire(input);
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      categorie: z2.enum(["cabinet_comptable", "assurance", "medecin", "prefecture", "auto_ecole", "banque", "avocat", "autre"]).optional(),
      nom: z2.string().optional(),
      contact: z2.string().optional(),
      telephone: z2.string().optional(),
      email: z2.string().optional(),
      adresse: z2.string().optional(),
      codePostal: z2.string().optional(),
      ville: z2.string().optional(),
      siteWeb: z2.string().optional(),
      specialite: z2.string().optional(),
      tarifs: z2.string().optional(),
      horaires: z2.string().optional(),
      notes: z2.string().optional(),
      recommande: z2.boolean().optional(),
      actif: z2.boolean().optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updatePartenaire(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deletePartenaire(input.id);
      return { success: true };
    }),
    generatePdf: protectedProcedure.input(z2.object({ ids: z2.array(z2.number()).min(1) })).mutation(async ({ input }) => {
      const allPartenaires = await listPartenaires();
      const selected = allPartenaires.filter((p) => input.ids.includes(p.id));
      if (selected.length === 0) throw new Error("Aucun partenaire s\xE9lectionn\xE9");
      const organisme = await getOrganismeSettings();
      const pdfBuffer = await generatePartenairesPdf(selected, organisme);
      const key = `partenaires/annuaire-${Date.now()}.pdf`;
      const { url } = await storagePut(key, pdfBuffer, "application/pdf");
      return { url };
    }),
    sendByEmail: protectedProcedure.input(z2.object({
      ids: z2.array(z2.number()).min(1),
      stagiaireId: z2.number()
    })).mutation(async ({ input }) => {
      const stagiaire = await getStagiaireById(input.stagiaireId);
      if (!stagiaire) throw new Error("Stagiaire introuvable");
      if (!stagiaire.email) throw new Error("Ce stagiaire n'a pas d'adresse email renseign\xE9e");
      const allPartenaires = await listPartenaires();
      const selected = allPartenaires.filter((p) => input.ids.includes(p.id));
      if (selected.length === 0) throw new Error("Aucun partenaire s\xE9lectionn\xE9");
      const organisme = await getOrganismeSettings();
      const pdfBuffer = await generatePartenairesPdf(selected, organisme);
      const orgNom = organisme?.nom ?? "Institut Taxi";
      const html = buildPartenairesEmailHtml(
        stagiaire.nom,
        orgNom
      );
      const result = await sendEmail({
        to: stagiaire.email,
        subject: `Annuaire partenaires - ${orgNom}`,
        html,
        attachments: [{
          filename: "annuaire-partenaires.pdf",
          content: pdfBuffer,
          contentType: "application/pdf"
        }]
      });
      return { success: result.success, stagiaireNom: stagiaire.nom, stagiaireEmail: stagiaire.email };
    })
  }),
  // ─── Archives ─────────────────────────────────────────────────────────────
  archives: router({
    list: protectedProcedure.query(async () => {
      return listArchived();
    }),
    archive: protectedProcedure.input(z2.object({
      entity: z2.enum(["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"]),
      id: z2.number()
    })).mutation(async ({ input }) => {
      await archiveEntity(input.entity, input.id);
      return { success: true };
    }),
    restore: protectedProcedure.input(z2.object({
      entity: z2.enum(["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"]),
      id: z2.number()
    })).mutation(async ({ input }) => {
      await restoreEntity(input.entity, input.id);
      return { success: true };
    }),
    deletePermanently: protectedProcedure.input(z2.object({
      entity: z2.enum(["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"]),
      id: z2.number()
    })).mutation(async ({ input }) => {
      await deletePermanently(input.entity, input.id);
      return { success: true };
    })
  }),
  // ─── Formateurs ──────────────────────────────────────────────────────────
  formateurs: router({
    list: protectedProcedure.query(async () => {
      return listFormateurs();
    }),
    create: protectedProcedure.input(z2.object({
      nom: z2.string().min(1),
      telephone: z2.string().optional(),
      email: z2.string().optional(),
      specialite: z2.string().optional()
    })).mutation(async ({ input }) => {
      const id = await createFormateur(input);
      return { id };
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      nom: z2.string().optional(),
      telephone: z2.string().optional(),
      email: z2.string().optional(),
      specialite: z2.string().optional(),
      actif: z2.boolean().optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateFormateur(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteFormateur(input.id);
      return { success: true };
    })
  }),
  // ─── Plannings Théoriques ──────────────────────────────────────────────────
  planningsTheoriques: router({
    list: protectedProcedure.query(async () => {
      return listPlanningsTheoriques();
    }),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      const planning = await getPlanningTheoriqueById(input.id);
      if (!planning) return null;
      const creneaux = await getCreneauxByPlanning(input.id);
      return { ...planning, creneaux };
    }),
    create: protectedProcedure.input(z2.object({
      titre: z2.string().min(1),
      formule: z2.enum(["jour", "soir", "weekend"]),
      dateDebut: z2.string(),
      dateFin: z2.string(),
      heureDebut: z2.string(),
      heureFin: z2.string(),
      notes: z2.string().optional(),
      creneaux: z2.array(z2.object({
        date: z2.string(),
        jour: z2.string(),
        module: z2.string(),
        formateur: z2.string(),
        formationType: z2.enum(["taxi_vtc", "taxi", "vtc", "passerelle"]).default("taxi_vtc"),
        colonne: z2.enum(["principale", "secondaire"]).default("principale")
      }))
    })).mutation(async ({ input }) => {
      const { creneaux, ...planningData } = input;
      const id = await createPlanningTheorique(planningData);
      if (id && creneaux.length > 0) {
        await createCreneauxTheoriquesBatch(creneaux.map((c) => ({ ...c, planningId: id })));
      }
      return { id };
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      titre: z2.string().optional(),
      formule: z2.enum(["jour", "soir", "weekend"]).optional(),
      dateDebut: z2.string().optional(),
      dateFin: z2.string().optional(),
      heureDebut: z2.string().optional(),
      heureFin: z2.string().optional(),
      notes: z2.string().optional(),
      creneaux: z2.array(z2.object({
        date: z2.string(),
        jour: z2.string(),
        module: z2.string(),
        formateur: z2.string(),
        formationType: z2.enum(["taxi_vtc", "taxi", "vtc", "passerelle"]).default("taxi_vtc"),
        colonne: z2.enum(["principale", "secondaire"]).default("principale")
      })).optional()
    })).mutation(async ({ input }) => {
      const { id, creneaux, ...data } = input;
      await updatePlanningTheorique(id, data);
      if (creneaux) {
        await deleteCreneauxByPlanning(id);
        if (creneaux.length > 0) {
          await createCreneauxTheoriquesBatch(creneaux.map((c) => ({ ...c, planningId: id })));
        }
      }
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deletePlanningTheorique(input.id);
      return { success: true };
    }),
    generatePdf: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const planning = await getPlanningTheoriqueById(input.id);
      if (!planning) throw new Error("Planning introuvable");
      const creneaux = await getCreneauxByPlanning(input.id);
      const organisme = await getOrganismeSettings();
      const pdfBuffer = await generatePlanningTheoriquePdf({
        ...planning,
        creneaux,
        organisme: organisme ? { nom: organisme.nom ?? void 0, adresse: organisme.adresse ?? void 0, telephone: organisme.telephone ?? void 0, email: organisme.email ?? void 0 } : null
      });
      const key = `plannings/theorique-${input.id}-${Date.now()}.pdf`;
      const { url } = await storagePut(key, pdfBuffer, "application/pdf");
      return { url };
    })
  }),
  // ─── Plannings Pratiquess ───────────────────────────────────────────────────
  planningsPratiques: router({
    list: protectedProcedure.query(async () => {
      return listPlanningsPratiques();
    }),
    getById: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      const planning = await getPlanningPratiqueById(input.id);
      if (!planning) return null;
      const creneaux = await getCreneauxPratiquesByPlanning(input.id);
      const { stagiaires: stagTable } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eqFn } = await import("drizzle-orm");
      const { getDb: getDb2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const db = await getDb2();
      const enriched = await Promise.all(creneaux.map(async (c) => {
        if (!c.stagiaireId || !db) return { ...c, stagiairePhone: null };
        const rows = await db.select({ phone: stagTable.phone }).from(stagTable).where(eqFn(stagTable.id, c.stagiaireId)).limit(1);
        return { ...c, stagiairePhone: rows[0]?.phone ?? null };
      }));
      return { ...planning, creneaux: enriched };
    }),
    create: protectedProcedure.input(z2.object({
      titre: z2.string().min(1),
      lieu: z2.string().optional(),
      adresse: z2.string().optional(),
      formateurNom: z2.string().optional(),
      formateurTelephone: z2.string().optional(),
      dureeCreneauMinutes: z2.number().default(60),
      dates: z2.array(z2.string()),
      notes: z2.string().optional(),
      creneaux: z2.array(z2.object({
        heureDebut: z2.string(),
        heureFin: z2.string(),
        stagiaireId: z2.number().nullable().optional(),
        stagiaireNom: z2.string().optional(),
        stagiairePrenom: z2.string().optional(),
        intitule: z2.enum(["vtc", "taxi", "taxi_vtc"]).default("vtc")
      }))
    })).mutation(async ({ input }) => {
      const { creneaux, ...planningData } = input;
      const id = await createPlanningPratique(planningData);
      if (id && creneaux.length > 0) {
        await createCreneauxPratiquesBatch(creneaux.map((c) => ({ ...c, planningPratiqueId: id })));
      }
      return { id };
    }),
    update: protectedProcedure.input(z2.object({
      id: z2.number(),
      titre: z2.string().optional(),
      lieu: z2.string().optional(),
      adresse: z2.string().optional(),
      formateurNom: z2.string().optional(),
      formateurTelephone: z2.string().optional(),
      dureeCreneauMinutes: z2.number().optional(),
      dates: z2.array(z2.string()).optional(),
      notes: z2.string().optional(),
      creneaux: z2.array(z2.object({
        heureDebut: z2.string(),
        heureFin: z2.string(),
        stagiaireId: z2.number().nullable().optional(),
        stagiaireNom: z2.string().optional(),
        stagiairePrenom: z2.string().optional(),
        intitule: z2.enum(["vtc", "taxi", "taxi_vtc"]).default("vtc")
      })).optional()
    })).mutation(async ({ input }) => {
      const { id, creneaux, ...data } = input;
      await updatePlanningPratique(id, data);
      if (creneaux) {
        await deleteCreneauxByPlanningPratique(id);
        if (creneaux.length > 0) {
          await createCreneauxPratiquesBatch(creneaux.map((c) => ({ ...c, planningPratiqueId: id })));
        }
      }
      return { success: true };
    }),
    updateCreneau: protectedProcedure.input(z2.object({
      id: z2.number(),
      stagiaireId: z2.number().nullable().optional(),
      stagiaireNom: z2.string().optional(),
      stagiairePrenom: z2.string().optional(),
      intitule: z2.enum(["vtc", "taxi", "taxi_vtc"]).optional()
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateCreneauPratique(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deletePlanningPratique(input.id);
      return { success: true };
    }),
    generatePdf: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const planning = await getPlanningPratiqueById(input.id);
      if (!planning) throw new Error("Planning introuvable");
      const creneaux = await getCreneauxPratiquesByPlanning(input.id);
      const organisme = await getOrganismeSettings();
      const pdfBuffer = await generatePlanningPratiquePdf({
        titre: planning.titre,
        lieu: planning.lieu ?? void 0,
        adresse: planning.adresse ?? void 0,
        formateurNom: planning.formateurNom ?? void 0,
        formateurTelephone: planning.formateurTelephone ?? void 0,
        dates: planning.dates ?? [],
        creneaux,
        organisme: organisme ? { nom: organisme.nom ?? void 0, adresse: organisme.adresse ?? void 0, telephone: organisme.telephone ?? void 0, email: organisme.email ?? void 0 } : null
      });
      const key = `plannings/pratique-${input.id}-${Date.now()}.pdf`;
      const { url } = await storagePut(key, pdfBuffer, "application/pdf");
      return { url };
    })
  }),
  // ─── SMTP Config ────────────────────────────────────────────────────────────
  smtp: router({
    get: protectedProcedure.query(async () => {
      const config = await getSmtpConfig();
      return config || { host: "", port: 587, secure: true, user: "", pass: "", fromEmail: "", fromName: "", actif: false };
    }),
    update: protectedProcedure.input(z2.object({
      host: z2.string(),
      port: z2.number(),
      secure: z2.boolean(),
      user: z2.string(),
      pass: z2.string(),
      fromEmail: z2.string(),
      fromName: z2.string(),
      actif: z2.boolean()
    })).mutation(async ({ input }) => {
      await upsertSmtpConfig(input);
      return { success: true };
    }),
    test: protectedProcedure.input(z2.object({ destinataire: z2.string().email() })).mutation(async ({ input }) => {
      const config = await getSmtpConfig();
      if (!config || !config.actif) throw new Error("SMTP non configur\xE9 ou d\xE9sactiv\xE9");
      return { success: true, message: "Email de test envoy\xE9 (simulation)" };
    })
  }),
  // ─── SMS Config ─────────────────────────────────────────────────────────────
  smsConfig: router({
    get: protectedProcedure.query(async () => {
      const config = await getSmsConfig();
      return config || { provider: "twilio", apiKey: "", apiSecret: "", senderNumber: "", actif: false };
    }),
    update: protectedProcedure.input(z2.object({
      provider: z2.enum(["twilio", "vonage", "ovh", "free_mobile"]),
      apiKey: z2.string(),
      apiSecret: z2.string().optional().default(""),
      senderNumber: z2.string(),
      actif: z2.boolean()
    })).mutation(async ({ input }) => {
      await upsertSmsConfig(input);
      return { success: true };
    }),
    send: protectedProcedure.input(z2.object({ destinataire: z2.string(), message: z2.string() })).mutation(async ({ input }) => {
      const config = await getSmsConfig();
      if (!config || !config.actif) throw new Error("SMS non configur\xE9 ou d\xE9sactiv\xE9");
      return { success: true, message: "SMS envoy\xE9 (simulation)" };
    })
  }),
  // ─── Gestion Utilisateurs ───────────────────────────────────────────────────
  utilisateurs: router({
    list: protectedProcedure.query(async () => {
      return listAllUsers();
    }),
    count: protectedProcedure.query(async () => {
      return countUsers();
    }),
    create: protectedProcedure.input(z2.object({
      name: z2.string().min(1),
      email: z2.string().email(),
      password: z2.string().min(6),
      role: z2.enum(["admin", "user"]).optional(),
      phone: z2.string().optional(),
      poste: z2.string().optional()
    })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new TRPCError3({ code: "FORBIDDEN", message: "Seul un admin peut cr\xE9er des utilisateurs" });
      const existing = await getUserByEmail(input.email);
      if (existing) throw new TRPCError3({ code: "CONFLICT", message: "Un utilisateur avec cet email existe d\xE9j\xE0" });
      const passwordHash = await hashPassword(input.password);
      const user = await createLocalUser({ name: input.name, email: input.email, passwordHash, role: input.role, phone: input.phone, poste: input.poste });
      const { addActivityLog: addActivityLog2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      await addActivityLog2({ userId: ctx.user.id, userName: ctx.user.name || "Admin", action: "create", module: "utilisateurs", entityId: user?.id, entityLabel: `Utilisateur cr\xE9\xE9: ${input.name}` });
      return { success: true, user };
    }),
    update: protectedProcedure.input(z2.object({
      userId: z2.number(),
      name: z2.string().optional(),
      email: z2.string().email().optional(),
      phone: z2.string().optional(),
      poste: z2.string().optional(),
      role: z2.enum(["admin", "user"]).optional(),
      password: z2.string().min(6).optional()
    })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin" && ctx.user.id !== input.userId) throw new TRPCError3({ code: "FORBIDDEN", message: "Acc\xE8s non autoris\xE9" });
      const updateData = {};
      if (input.name) updateData.name = input.name;
      if (input.email) updateData.email = input.email;
      if (input.phone !== void 0) updateData.phone = input.phone;
      if (input.poste !== void 0) updateData.poste = input.poste;
      if (input.role && ctx.user.role === "admin") updateData.role = input.role;
      if (input.password) updateData.passwordHash = await hashPassword(input.password);
      await updateUserFull(input.userId, updateData);
      return { success: true };
    }),
    updateRole: protectedProcedure.input(z2.object({ userId: z2.number(), role: z2.enum(["admin", "user"]) })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Seul un admin peut modifier les r\xF4les");
      if (ctx.user.id === input.userId) throw new Error("Vous ne pouvez pas modifier votre propre r\xF4le");
      await updateUserRole(input.userId, input.role);
      return { success: true };
    }),
    delete: protectedProcedure.input(z2.object({ userId: z2.number() })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Seul un admin peut supprimer un utilisateur");
      if (ctx.user.id === input.userId) throw new Error("Vous ne pouvez pas vous supprimer vous-m\xEAme");
      await deleteUser(input.userId);
      const { addActivityLog: addActivityLog2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      await addActivityLog2({ userId: ctx.user.id, userName: ctx.user.name || "Admin", action: "delete", module: "utilisateurs", entityId: input.userId, entityLabel: "Utilisateur supprim\xE9" });
      return { success: true };
    }),
    // Journal d'activit\u00e9
    activityLog: protectedProcedure.input(z2.object({ limit: z2.number().optional(), offset: z2.number().optional(), module: z2.string().optional() }).optional()).query(async ({ input }) => {
      const { listActivityLogs: listActivityLogs2, listActivityLogsByModule: listActivityLogsByModule2, countActivityLogs: countActivityLogs2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const limit = input?.limit ?? 50;
      const offset = input?.offset ?? 0;
      if (input?.module) {
        const logs2 = await listActivityLogsByModule2(input.module, limit);
        return { logs: logs2, total: logs2.length };
      }
      const [logs, total] = await Promise.all([listActivityLogs2(limit, offset), countActivityLogs2()]);
      return { logs, total };
    })
  }),
  // ─── Préférences Utilisateur ────────────────────────────────────────────────
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const prefs = await getPreferencesUtilisateur(ctx.user.id);
      return prefs || {
        police: "Inter",
        theme: "navy",
        glassEffect: false,
        darkMode: false,
        kpiStyle: "arrondi",
        kpiColor1: "oklch(0.40 0.15 240)",
        kpiColor2: "oklch(0.40 0.15 145)",
        kpiColor3: "oklch(0.50 0.17 70)",
        kpiColor4: "oklch(0.40 0.12 270)",
        notifRelanceActif: true,
        notifRdvActif: true,
        delaiRelanceJours: 3,
        rappelRdvMinutes: 60
      };
    }),
    update: protectedProcedure.input(z2.object({
      police: z2.string().optional(),
      theme: z2.string().optional(),
      glassEffect: z2.boolean().optional(),
      darkMode: z2.boolean().optional(),
      kpiStyle: z2.string().optional(),
      kpiColor1: z2.string().optional(),
      kpiColor2: z2.string().optional(),
      kpiColor3: z2.string().optional(),
      kpiColor4: z2.string().optional(),
      notifRelanceActif: z2.boolean().optional(),
      notifRdvActif: z2.boolean().optional(),
      delaiRelanceJours: z2.number().optional(),
      rappelRdvMinutes: z2.number().optional()
    })).mutation(async ({ ctx, input }) => {
      return upsertPreferencesUtilisateur(ctx.user.id, input);
    })
  }),
  // ─── Profil Utilisateur ─────────────────────────────────────────────────────
  profil: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      return user || ctx.user;
    }),
    update: protectedProcedure.input(z2.object({ name: z2.string().optional(), phone: z2.string().optional(), poste: z2.string().optional() })).mutation(async ({ ctx, input }) => {
      await updateUserProfile(ctx.user.id, input);
      return { success: true };
    }),
    uploadAvatar: protectedProcedure.input(z2.object({ base64: z2.string(), mimeType: z2.string() })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.base64, "base64");
      const ext = input.mimeType.includes("png") ? "png" : "jpg";
      const key = `avatars/${ctx.user.id}-${Date.now()}.${ext}`;
      const { storagePut: put } = await Promise.resolve().then(() => (init_storage(), storage_exports));
      const { url } = await put(key, buffer, input.mimeType);
      await updateUserAvatar(ctx.user.id, url);
      return { url };
    }),
    deleteAvatar: protectedProcedure.mutation(async ({ ctx }) => {
      await updateUserAvatar(ctx.user.id, null);
      return { success: true };
    })
  }),
  // ─── Intelligence Artificielle ─────────────────────────────────────────────────────────
  ia: router({
    chat: protectedProcedure.input(z2.object({ message: z2.string().min(1) })).mutation(async ({ ctx, input }) => {
      return iaChat(ctx.user.id, input.message);
    }),
    suggestions: protectedProcedure.query(async () => {
      return getIaSuggestions();
    }),
    history: protectedProcedure.query(async ({ ctx }) => {
      const { listIaConversations: listIaConversations2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const history = await listIaConversations2(ctx.user.id, 50);
      return history.reverse();
    }),
    clearHistory: protectedProcedure.mutation(async ({ ctx }) => {
      const { clearIaConversations: clearIaConversations2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      await clearIaConversations2(ctx.user.id);
      return { success: true };
    }),
    memory: router({
      list: protectedProcedure.query(async () => {
        const { listIaMemory: listIaMemory2 } = await Promise.resolve().then(() => (init_db(), db_exports));
        return listIaMemory2();
      }),
      upsert: protectedProcedure.input(z2.object({ cle: z2.string(), contenu: z2.string(), categorie: z2.enum(["process", "tarif", "template", "preference", "contact", "autre"]) })).mutation(async ({ input }) => {
        const { upsertIaMemory: upsertIaMemory2 } = await Promise.resolve().then(() => (init_db(), db_exports));
        return upsertIaMemory2(input.cle, input.contenu, input.categorie);
      }),
      delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
        const { deleteIaMemory: deleteIaMemory2 } = await Promise.resolve().then(() => (init_db(), db_exports));
        await deleteIaMemory2(input.id);
        return { success: true };
      })
    })
  }),
  dossier: router({
    create: protectedProcedure.input(z2.object({
      prospectId: z2.number(),
      formation: z2.string().optional(),
      documentsRequis: z2.array(z2.string()),
      message: z2.string().optional(),
      flyerUrl: z2.string().optional()
    })).mutation(async ({ input }) => {
      const crypto = await import("crypto");
      const token = crypto.randomBytes(32).toString("hex");
      const { createDossierLink: createDossierLink2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const id = await createDossierLink2({
        prospectId: input.prospectId,
        token,
        formation: input.formation ?? null,
        documentsRequis: input.documentsRequis,
        message: input.message ?? null,
        flyerUrl: input.flyerUrl ?? null,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1e3)
        // 30 days
      });
      return { id, token };
    }),
    listByProspect: protectedProcedure.input(z2.object({ prospectId: z2.number() })).query(async ({ input }) => {
      const { getDossierLinksByProspect: getDossierLinksByProspect2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return getDossierLinksByProspect2(input.prospectId);
    }),
    getDocuments: protectedProcedure.input(z2.object({ dossierId: z2.number() })).query(async ({ input }) => {
      const { getProspectDocuments: getProspectDocuments2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return getProspectDocuments2(input.dossierId);
    }),
    getDocumentsByProspect: protectedProcedure.input(z2.object({ prospectId: z2.number() })).query(async ({ input }) => {
      const { getDocumentsByProspect: getDocumentsByProspect2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      return getDocumentsByProspect2(input.prospectId);
    }),
    // Public routes (no auth needed) for prospect form
    getPublic: publicProcedure.input(z2.object({ token: z2.string() })).query(async ({ input }) => {
      const { getDossierLinkByToken: getDossierLinkByToken2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const dossier = await getDossierLinkByToken2(input.token);
      if (!dossier) throw new TRPCError3({ code: "NOT_FOUND", message: "Lien invalide ou expir\xE9" });
      if (dossier.expiresAt && dossier.expiresAt < /* @__PURE__ */ new Date()) throw new TRPCError3({ code: "NOT_FOUND", message: "Ce lien a expir\xE9" });
      if (dossier.completedAt) return { ...dossier, completed: true };
      return { ...dossier, completed: false };
    }),
    submitDocument: publicProcedure.input(z2.object({
      token: z2.string(),
      documentType: z2.string(),
      fileName: z2.string(),
      fileBase64: z2.string(),
      mimeType: z2.string().optional()
    })).mutation(async ({ input }) => {
      const { getDossierLinkByToken: getDossierLinkByToken2, addProspectDocument: addProspectDocument2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { storagePut: storagePut2 } = await Promise.resolve().then(() => (init_storage(), storage_exports));
      const dossier = await getDossierLinkByToken2(input.token);
      if (!dossier) throw new TRPCError3({ code: "NOT_FOUND", message: "Lien invalide" });
      if (dossier.completedAt) throw new TRPCError3({ code: "BAD_REQUEST", message: "Dossier d\xE9j\xE0 soumis" });
      const buffer = Buffer.from(input.fileBase64, "base64");
      const crypto = await import("crypto");
      const suffix = crypto.randomBytes(4).toString("hex");
      const fileKey = `prospect-docs/${dossier.prospectId}/${input.documentType.replace(/[^a-zA-Z0-9]/g, "_")}-${suffix}-${input.fileName}`;
      const { url } = await storagePut2(fileKey, buffer, input.mimeType || "application/octet-stream");
      const docId = await addProspectDocument2({
        dossierId: dossier.id,
        prospectId: dossier.prospectId,
        documentType: input.documentType,
        fileName: input.fileName,
        fileUrl: url,
        fileKey,
        mimeType: input.mimeType ?? null,
        fileSize: buffer.length
      });
      return { id: docId, url };
    }),
    submitComplete: publicProcedure.input(z2.object({ token: z2.string() })).mutation(async ({ input }) => {
      const { getDossierLinkByToken: getDossierLinkByToken2, markDossierCompleted: markDossierCompleted2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const dossier = await getDossierLinkByToken2(input.token);
      if (!dossier) throw new TRPCError3({ code: "NOT_FOUND", message: "Lien invalide" });
      await markDossierCompleted2(dossier.id);
      return { success: true };
    })
  }),
  // ═══════════════════════════════════════════════════════════════════════════
  // DOCUMENTS QUALIOPI — Génération individuelle et en masse
  // ═══════════════════════════════════════════════════════════════════════════
  qualiopiDocs: router({
    // Liste des types de documents disponibles
    docTypes: protectedProcedure.input(z2.object({ sessionId: z2.number().optional() }).optional()).query(async ({ input }) => {
      const FCO_TYPES = ["attestation_entree_fco", "attestation_fin_fco", "convocation_fco", "emargement_fco"];
      let isFCOSession = false;
      if (input?.sessionId) {
        const sess = await getSessionById(input.sessionId);
        isFCOSession = sess?.typeSession === "continue" || sess?.typeSession === "mobilite";
      }
      return Object.entries(DOC_TYPE_INFO).filter(([key]) => isFCOSession ? FCO_TYPES.includes(key) : !FCO_TYPES.includes(key)).map(([key, info]) => ({
        type: key,
        label: info.label,
        bloc: info.bloc,
        needsStagiaire: info.needsStagiaire
      }));
    }),
    // Générer un document individuel pour un stagiaire
    generate: protectedProcedure.input(z2.object({
      type: z2.string(),
      stagiaireId: z2.number().optional(),
      sessionId: z2.number(),
      inscriptionSessionId: z2.number().optional()
    })).mutation(async ({ input }) => {
      const docType = input.type;
      const info = DOC_TYPE_INFO[docType];
      if (!info) throw new TRPCError3({ code: "BAD_REQUEST", message: "Type de document inconnu" });
      const orgSettings = await getOrganismeSettings();
      const org = {
        nom: orgSettings?.nom || "INSTITUT TAXI",
        siret: orgSettings?.siret || "",
        nda: orgSettings?.nda || "",
        adresse: orgSettings?.adresse || "",
        codePostal: orgSettings?.codePostal || "",
        ville: orgSettings?.ville || "",
        telephone: orgSettings?.telephone || "",
        email: orgSettings?.email || "",
        siteWeb: orgSettings?.siteWeb || "",
        logoUrl: orgSettings?.logoUrl || void 0,
        couleurPrincipale: orgSettings?.couleurPrincipale || void 0,
        cachetUrl: orgSettings?.cachetUrl || void 0
      };
      const session = await getSessionById(input.sessionId);
      if (!session) throw new TRPCError3({ code: "NOT_FOUND", message: "Session introuvable" });
      const sessionData = {
        id: session.id,
        titre: session.titre,
        typeFormation: session.typeFormation || "",
        dateDebut: session.dateDebut,
        dateFin: session.dateFin,
        heureDebut: session.heureDebut,
        heureFin: session.heureFin,
        lieu: session.lieu,
        formateur: session.formateur,
        capaciteMax: session.capaciteMax || 30,
        dureeHeures: session.dureeHeures ?? void 0,
        modalite: session.modalite ?? void 0
      };
      let stagiaireData = null;
      if (info.needsStagiaire) {
        if (!input.stagiaireId) throw new TRPCError3({ code: "BAD_REQUEST", message: "stagiaireId requis pour ce type de document" });
        const stagiaire = await getStagiaireById(input.stagiaireId);
        if (!stagiaire) throw new TRPCError3({ code: "NOT_FOUND", message: "Stagiaire introuvable" });
        stagiaireData = {
          id: stagiaire.id,
          nom: stagiaire.nom,
          prenom: stagiaire.prenom,
          phone: stagiaire.phone || "",
          email: stagiaire.email,
          adresse: stagiaire.adresse ?? null,
          codePostal: stagiaire.codePostal ?? null,
          ville: stagiaire.ville,
          formation: stagiaire.formation,
          financement: stagiaire.financement,
          montantTotal: stagiaire.montantTotal,
          numeroCMA: stagiaire.numeroCMA ?? void 0,
          dateInscription: stagiaire.dateInscription || void 0,
          dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
          formule: stagiaire.formule ?? null
        };
      }
      let nbStagiaires = 0;
      if (docType === "bilan_pedagogique") {
        nbStagiaires = await countInscriptionsBySession(input.sessionId);
      }
      const contratNumeroGenere = docType === "contrat" ? await getNextNumeroContrat() : void 0;
      const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, nbStagiaires, contratNumeroGenere);
      const stagName = stagiaireData ? `_${stagiaireData.nom.replace(/\s/g, "_")}` : "";
      const fileKey = `qualiopi/${session.id}/${docType}${stagName}_${Date.now()}.pdf`;
      const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
      const docId = await createGeneratedDocument({
        type: docType,
        stagiaireId: input.stagiaireId ?? null,
        sessionId: input.sessionId,
        titre: `${info.label}${stagiaireData ? " \u2014 " + stagiaireData.nom : ""}`,
        pdfUrl: url,
        statut: "genere",
        bloc: info.bloc,
        ...contratNumeroGenere ? { contratNumero: contratNumeroGenere } : {}
      });
      return { id: docId, url, titre: info.label };
    }),
    // Prévisualiser un document (génère PDF temporaire sans sauvegarder en base)
    preview: protectedProcedure.input(z2.object({
      type: z2.string(),
      stagiaireId: z2.number().optional(),
      sessionId: z2.number(),
      inscriptionSessionId: z2.number().optional()
    })).mutation(async ({ input }) => {
      const docType = input.type;
      const info = DOC_TYPE_INFO[docType];
      if (!info) throw new TRPCError3({ code: "BAD_REQUEST", message: "Type de document inconnu" });
      const orgSettings = await getOrganismeSettings();
      const org = {
        nom: orgSettings?.nom || "INSTITUT TAXI",
        siret: orgSettings?.siret || "",
        nda: orgSettings?.nda || "",
        adresse: orgSettings?.adresse || "",
        codePostal: orgSettings?.codePostal || "",
        ville: orgSettings?.ville || "",
        telephone: orgSettings?.telephone || "",
        email: orgSettings?.email || "",
        siteWeb: orgSettings?.siteWeb || "",
        logoUrl: orgSettings?.logoUrl || void 0,
        couleurPrincipale: orgSettings?.couleurPrincipale || void 0,
        cachetUrl: orgSettings?.cachetUrl || void 0
      };
      const session = await getSessionById(input.sessionId);
      if (!session) throw new TRPCError3({ code: "NOT_FOUND", message: "Session introuvable" });
      const sessionData = {
        id: session.id,
        titre: session.titre,
        typeFormation: session.typeFormation || "",
        dateDebut: session.dateDebut,
        dateFin: session.dateFin,
        heureDebut: session.heureDebut,
        heureFin: session.heureFin,
        lieu: session.lieu,
        formateur: session.formateur,
        capaciteMax: session.capaciteMax || 30,
        dureeHeures: session.dureeHeures ?? void 0,
        modalite: session.modalite ?? void 0
      };
      let stagiaireData = null;
      if (info.needsStagiaire) {
        if (!input.stagiaireId) throw new TRPCError3({ code: "BAD_REQUEST", message: "stagiaireId requis pour ce type de document" });
        const stagiaire = await getStagiaireById(input.stagiaireId);
        if (!stagiaire) throw new TRPCError3({ code: "NOT_FOUND", message: "Stagiaire introuvable" });
        stagiaireData = {
          id: stagiaire.id,
          nom: stagiaire.nom,
          prenom: stagiaire.prenom,
          phone: stagiaire.phone || "",
          email: stagiaire.email,
          adresse: stagiaire.adresse ?? null,
          codePostal: stagiaire.codePostal ?? null,
          ville: stagiaire.ville,
          formation: stagiaire.formation,
          financement: stagiaire.financement,
          montantTotal: stagiaire.montantTotal,
          numeroCMA: stagiaire.numeroCMA ?? void 0,
          dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
          formule: stagiaire.formule ?? null
        };
      }
      let nbStagiaires = 0;
      if (docType === "bilan_pedagogique") {
        nbStagiaires = await countInscriptionsBySession(input.sessionId);
      }
      const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, nbStagiaires);
      const stagName = stagiaireData ? `_${stagiaireData.nom.replace(/\s/g, "_")}` : "";
      const fileKey = `preview/${session.id}/${docType}${stagName}_${Date.now()}.pdf`;
      const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
      return { url };
    }),
    // Générer en masse pour tous les stagiaires d'une session
    generateBulk: protectedProcedure.input(z2.object({
      type: z2.string(),
      sessionId: z2.number()
    })).mutation(async ({ input }) => {
      const docType = input.type;
      const info = DOC_TYPE_INFO[docType];
      if (!info) throw new TRPCError3({ code: "BAD_REQUEST", message: "Type de document inconnu" });
      const orgSettings = await getOrganismeSettings();
      const org = {
        nom: orgSettings?.nom || "INSTITUT TAXI",
        siret: orgSettings?.siret || "",
        nda: orgSettings?.nda || "",
        adresse: orgSettings?.adresse || "",
        codePostal: orgSettings?.codePostal || "",
        ville: orgSettings?.ville || "",
        telephone: orgSettings?.telephone || "",
        email: orgSettings?.email || "",
        siteWeb: orgSettings?.siteWeb || "",
        logoUrl: orgSettings?.logoUrl || void 0,
        couleurPrincipale: orgSettings?.couleurPrincipale || void 0,
        cachetUrl: orgSettings?.cachetUrl || void 0
      };
      const session = await getSessionById(input.sessionId);
      if (!session) throw new TRPCError3({ code: "NOT_FOUND", message: "Session introuvable" });
      const sessionData = {
        id: session.id,
        titre: session.titre,
        typeFormation: session.typeFormation || "",
        dateDebut: session.dateDebut,
        dateFin: session.dateFin,
        heureDebut: session.heureDebut,
        heureFin: session.heureFin,
        lieu: session.lieu,
        formateur: session.formateur,
        capaciteMax: session.capaciteMax || 30,
        dureeHeures: session.dureeHeures ?? void 0,
        modalite: session.modalite ?? void 0
      };
      if (!info.needsStagiaire) {
        const nbStagiaires = await countInscriptionsBySession(input.sessionId);
        const pdfBuffer = await generateQualiopiDocument(docType, null, sessionData, org, nbStagiaires);
        const fileKey = `qualiopi/${session.id}/${docType}_session_${Date.now()}.pdf`;
        const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
        const docId = await createGeneratedDocument({
          type: docType,
          sessionId: input.sessionId,
          titre: `${info.label} \u2014 ${session.titre}`,
          pdfUrl: url,
          statut: "genere",
          bloc: info.bloc
        });
        return { generated: [{ id: docId, url, titre: info.label }], count: 1 };
      }
      const inscriptions = await listInscriptionsBySession(input.sessionId);
      if (inscriptions.length === 0) {
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Aucun stagiaire inscrit dans cette session" });
      }
      const results = [];
      for (const insc of inscriptions) {
        const stagiaire = await getStagiaireById(insc.inscription.stagiaireId);
        if (!stagiaire) continue;
        const stagiaireData = {
          id: stagiaire.id,
          nom: stagiaire.nom,
          prenom: stagiaire.prenom,
          phone: stagiaire.phone || "",
          email: stagiaire.email,
          adresse: stagiaire.adresse ?? null,
          codePostal: stagiaire.codePostal ?? null,
          ville: stagiaire.ville,
          formation: stagiaire.formation,
          financement: stagiaire.financement,
          montantTotal: stagiaire.montantTotal,
          numeroCMA: stagiaire.numeroCMA ?? void 0,
          dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
          formule: stagiaire.formule ?? null
        };
        const contratNumeroGenere = docType === "contrat" ? await getNextNumeroContrat() : void 0;
        const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, 0, contratNumeroGenere);
        const fileKey = `qualiopi/${session.id}/${docType}_${stagiaire.nom.replace(/\s/g, "_")}_${Date.now()}.pdf`;
        const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
        const docId = await createGeneratedDocument({
          type: docType,
          stagiaireId: stagiaire.id,
          sessionId: input.sessionId,
          titre: `${info.label} \u2014 ${stagiaire.nom}`,
          pdfUrl: url,
          statut: "genere",
          bloc: info.bloc,
          ...contratNumeroGenere ? { contratNumero: contratNumeroGenere } : {}
        });
        results.push({ id: docId, url, titre: info.label, stagiaireNom: `${stagiaire.prenom || ""} ${stagiaire.nom}`.trim() });
      }
      return { generated: results, count: results.length };
    }),
    // Lister les documents générés (filtrables)
    list: protectedProcedure.input(z2.object({
      stagiaireId: z2.number().optional(),
      sessionId: z2.number().optional(),
      bloc: z2.enum(["inscription", "intermediaire", "final"]).optional()
    }).optional()).query(async ({ input }) => {
      return listGeneratedDocuments(input ?? {});
    }),
    // Supprimer un document généré
    delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteGeneratedDocument(input.id);
      return { success: true };
    }),
    // ─── Templates personnalisés ─────────────────────────────────────────
    // Conformité Qualiopi par session
    conformite: protectedProcedure.query(async () => {
      const allSessions = await listSessions();
      const docTypesByBloc = {
        inscription: [],
        intermediaire: [],
        final: []
      };
      for (const [key, info] of Object.entries(DOC_TYPE_INFO)) {
        docTypesByBloc[info.bloc].push({ type: key, label: info.label, needsStagiaire: info.needsStagiaire });
      }
      const results = await Promise.all(allSessions.map(async (session) => {
        const inscrits = await listInscriptionsBySession(session.id);
        const nbStagiaires = inscrits.length;
        const docs = await listGeneratedDocuments({ sessionId: session.id });
        const blocs = ["inscription", "intermediaire", "final"].map((bloc) => {
          const typesBloc = docTypesByBloc[bloc] || [];
          const typesAvecStagiaire = typesBloc.filter((t2) => t2.needsStagiaire);
          const typesSansStagiaire = typesBloc.filter((t2) => !t2.needsStagiaire);
          const requis = typesAvecStagiaire.length * Math.max(nbStagiaires, 1) + typesSansStagiaire.length;
          const docsBloc = docs.filter((d) => d.bloc === bloc);
          const generes = docsBloc.length;
          const detailTypes = typesBloc.map((t2) => {
            if (t2.needsStagiaire) {
              const docsType = docsBloc.filter((d) => d.type === t2.type);
              const stagiairesCouvert = new Set(docsType.map((d) => d.stagiaireId));
              return {
                type: t2.type,
                label: t2.label,
                needsStagiaire: true,
                requis: Math.max(nbStagiaires, 1),
                generes: stagiairesCouvert.size,
                stagiairesManquants: inscrits.filter((i) => !stagiairesCouvert.has(i.stagiaireId)).map((i) => ({ id: i.stagiaireId, nom: i.stagiaireNom || "Stagiaire" }))
              };
            } else {
              const docsType = docsBloc.filter((d) => d.type === t2.type);
              return {
                type: t2.type,
                label: t2.label,
                needsStagiaire: false,
                requis: 1,
                generes: Math.min(docsType.length, 1),
                stagiairesManquants: []
              };
            }
          });
          const score = requis > 0 ? Math.round(generes / requis * 100) : 100;
          return { bloc, requis, generes, score: Math.min(score, 100), detailTypes };
        });
        const totalRequis = blocs.reduce((s, b) => s + b.requis, 0);
        const totalGeneres = blocs.reduce((s, b) => s + b.generes, 0);
        const scoreGlobal = totalRequis > 0 ? Math.round(totalGeneres / totalRequis * 100) : 100;
        return {
          sessionId: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation,
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          statut: session.statut,
          nbStagiaires,
          scoreGlobal: Math.min(scoreGlobal, 100),
          blocs
        };
      }));
      return results;
    }),
    exportConformitePdf: protectedProcedure.input(z2.object({ sessionId: z2.number() })).mutation(async ({ input }) => {
      const session = await getSessionById(input.sessionId);
      if (!session) throw new TRPCError3({ code: "NOT_FOUND", message: "Session introuvable" });
      const org = await getOrganismeSettings();
      const inscrits = await listInscriptionsBySession(session.id);
      const docs = await listGeneratedDocuments({ sessionId: session.id });
      const nbStagiaires = inscrits.length;
      const docTypesByBloc = {
        inscription: [],
        intermediaire: [],
        final: []
      };
      for (const [key, info] of Object.entries(DOC_TYPE_INFO)) {
        docTypesByBloc[info.bloc].push({ type: key, label: info.label, needsStagiaire: info.needsStagiaire });
      }
      const blocsData = ["inscription", "intermediaire", "final"].map((bloc) => {
        const typesBloc = docTypesByBloc[bloc] || [];
        const typesAvecStagiaire = typesBloc.filter((t2) => t2.needsStagiaire);
        const typesSansStagiaire = typesBloc.filter((t2) => !t2.needsStagiaire);
        const requis = typesAvecStagiaire.length * Math.max(nbStagiaires, 1) + typesSansStagiaire.length;
        const docsBloc = docs.filter((d) => d.bloc === bloc);
        const generes = docsBloc.length;
        const score = requis > 0 ? Math.round(generes / requis * 100) : 100;
        const detailTypes = typesBloc.map((t2) => {
          if (t2.needsStagiaire) {
            const docsType = docsBloc.filter((d) => d.type === t2.type);
            const stagiairesCouvert = new Set(docsType.map((d) => d.stagiaireId));
            return {
              label: t2.label,
              requis: Math.max(nbStagiaires, 1),
              generes: stagiairesCouvert.size,
              manquants: inscrits.filter((i) => !stagiairesCouvert.has(i.stagiaireId)).map((i) => i.stagiaireNom || "Stagiaire")
            };
          } else {
            const docsType = docsBloc.filter((d) => d.type === t2.type);
            return { label: t2.label, requis: 1, generes: Math.min(docsType.length, 1), manquants: [] };
          }
        });
        return { bloc, score: Math.min(score, 100), requis, generes, detailTypes };
      });
      const totalRequis = blocsData.reduce((s, b) => s + b.requis, 0);
      const totalGeneres = blocsData.reduce((s, b) => s + b.generes, 0);
      const scoreGlobal = totalRequis > 0 ? Math.round(totalGeneres / totalRequis * 100) : 100;
      const PDFDocument3 = (await import("pdfkit")).default;
      const pdfDoc = new PDFDocument3({ size: "A4", margin: 50 });
      const chunks = [];
      pdfDoc.on("data", (chunk) => chunks.push(chunk));
      const pdfBuffer = await new Promise((resolve, reject) => {
        pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
        pdfDoc.on("error", reject);
        const NAVY = "#1e2d5a";
        const GOLD = "#f0b429";
        const GREEN = "#16a34a";
        const ORANGE = "#ea580c";
        const RED = "#dc2626";
        const GRAY = "#6b7280";
        pdfDoc.rect(0, 0, 595, 100).fill(NAVY);
        pdfDoc.fillColor("white").fontSize(20).text("Rapport de Conformit\xE9 Qualiopi", 50, 30);
        pdfDoc.fontSize(11).text(org?.nom || "Institut Taxi", 50, 58);
        pdfDoc.fontSize(9).text(`G\xE9n\xE9r\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR")}`, 50, 76);
        pdfDoc.fillColor(NAVY).fontSize(16).text(session.titre || "Session", 50, 120);
        pdfDoc.fillColor(GRAY).fontSize(10);
        const formations = session.typeFormation || "";
        const dateD = session.dateDebut ? new Date(session.dateDebut).toLocaleDateString("fr-FR") : "";
        const dateF = session.dateFin ? new Date(session.dateFin).toLocaleDateString("fr-FR") : "";
        pdfDoc.text(`Formation : ${formations}  |  Du ${dateD} au ${dateF}  |  ${nbStagiaires} stagiaire(s)`, 50, 145);
        const scoreColor = scoreGlobal >= 100 ? GREEN : scoreGlobal > 0 ? ORANGE : RED;
        const scoreLabel = scoreGlobal >= 100 ? "CONFORME" : scoreGlobal > 0 ? "PARTIELLE" : "NON CONFORME";
        pdfDoc.rect(50, 170, 495, 50).lineWidth(1).strokeColor(scoreColor).stroke();
        pdfDoc.fillColor(scoreColor).fontSize(22).text(`${Math.min(scoreGlobal, 100)}%`, 70, 180);
        pdfDoc.fillColor(NAVY).fontSize(12).text(`Score global : ${scoreLabel}`, 150, 182);
        pdfDoc.fillColor(GRAY).fontSize(9).text(`${totalGeneres} documents g\xE9n\xE9r\xE9s sur ${totalRequis} requis`, 150, 200);
        let yPos = 240;
        const blocLabels = { inscription: "Bloc Inscription", intermediaire: "Bloc Interm\xE9diaire", final: "Bloc Final" };
        for (const blocData of blocsData) {
          if (yPos > 700) {
            pdfDoc.addPage();
            yPos = 50;
          }
          const bColor = blocData.score >= 100 ? GREEN : blocData.score > 0 ? ORANGE : RED;
          pdfDoc.rect(50, yPos, 495, 24).fill(NAVY);
          pdfDoc.fillColor("white").fontSize(11).text(`${blocLabels[blocData.bloc]}  \u2014  ${blocData.score}%  (${blocData.generes}/${blocData.requis})`, 60, yPos + 6);
          yPos += 30;
          pdfDoc.fillColor(GRAY).fontSize(8);
          pdfDoc.text("Document", 60, yPos);
          pdfDoc.text("Requis", 300, yPos);
          pdfDoc.text("G\xE9n\xE9r\xE9s", 350, yPos);
          pdfDoc.text("Statut", 400, yPos);
          pdfDoc.text("Manquants", 450, yPos);
          yPos += 14;
          pdfDoc.moveTo(50, yPos).lineTo(545, yPos).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
          yPos += 4;
          for (const dt of blocData.detailTypes) {
            if (yPos > 750) {
              pdfDoc.addPage();
              yPos = 50;
            }
            pdfDoc.fillColor(NAVY).fontSize(8).text(dt.label, 60, yPos, { width: 230 });
            pdfDoc.fillColor(GRAY).text(String(dt.requis), 310, yPos);
            const gColor = dt.generes >= dt.requis ? GREEN : dt.generes > 0 ? ORANGE : RED;
            pdfDoc.fillColor(gColor).text(String(dt.generes), 360, yPos);
            const statut = dt.generes >= dt.requis ? "OK" : dt.generes > 0 ? "Partiel" : "Manquant";
            pdfDoc.fillColor(gColor).text(statut, 405, yPos);
            if (dt.manquants.length > 0) {
              pdfDoc.fillColor(RED).fontSize(7).text(dt.manquants.join(", "), 450, yPos, { width: 95 });
            }
            yPos += 16;
          }
          yPos += 10;
        }
        if (inscrits.length > 0) {
          if (yPos > 650) {
            pdfDoc.addPage();
            yPos = 50;
          }
          pdfDoc.rect(50, yPos, 495, 24).fill(NAVY);
          pdfDoc.fillColor("white").fontSize(11).text("D\xE9tail par stagiaire", 60, yPos + 6);
          yPos += 30;
          for (const inscrit of inscrits) {
            if (yPos > 730) {
              pdfDoc.addPage();
              yPos = 50;
            }
            const nom = inscrit.stagiaireNom || "Stagiaire";
            const stagDocs = docs.filter((d) => d.stagiaireId === inscrit.stagiaireId);
            const allPerStagiaire = Object.entries(DOC_TYPE_INFO).filter(([, v]) => v.needsStagiaire);
            const totalReq = allPerStagiaire.length;
            const totalGen = new Set(stagDocs.map((d) => d.type)).size;
            const pct = totalReq > 0 ? Math.round(totalGen / totalReq * 100) : 100;
            const sColor = pct >= 100 ? GREEN : pct > 0 ? ORANGE : RED;
            pdfDoc.fillColor(NAVY).fontSize(9).text(nom, 60, yPos);
            pdfDoc.fillColor(sColor).text(`${pct}% (${totalGen}/${totalReq} documents)`, 250, yPos);
            const typesGeneres = new Set(stagDocs.map((d) => d.type));
            const manquants = allPerStagiaire.filter(([k]) => !typesGeneres.has(k)).map(([, v]) => v.label);
            if (manquants.length > 0) {
              yPos += 12;
              pdfDoc.fillColor(RED).fontSize(7).text(`Manquants : ${manquants.join(", ")}`, 70, yPos, { width: 470 });
            }
            yPos += 16;
          }
        }
        if (yPos > 730) {
          pdfDoc.addPage();
          yPos = 50;
        }
        yPos += 20;
        pdfDoc.moveTo(50, yPos).lineTo(545, yPos).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
        yPos += 10;
        pdfDoc.fillColor(GRAY).fontSize(7);
        if (org?.siret) pdfDoc.text(`SIRET : ${org.siret}`, 50, yPos);
        if (org?.nda) pdfDoc.text(`N\xB0 D\xE9claration d'activit\xE9 : ${org.nda}`, 250, yPos);
        pdfDoc.text(`${org?.nom || "Institut Taxi"} \u2014 Rapport de conformit\xE9 Qualiopi`, 50, yPos + 12);
        pdfDoc.end();
      });
      const fileKey = `conformite/rapport-${session.id}-${Date.now()}.pdf`;
      const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
      return { url };
    }),
    templates: router({
      list: protectedProcedure.input(z2.object({ bloc: z2.enum(["inscription", "intermediaire", "final"]).optional() }).optional()).query(async ({ input }) => {
        return listDocumentTemplates(input?.bloc);
      }),
      get: protectedProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
        return getDocumentTemplate(input.id);
      }),
      create: protectedProcedure.input(z2.object({
        nom: z2.string().min(1),
        slug: z2.string().min(1),
        bloc: z2.enum(["inscription", "intermediaire", "final"]),
        description: z2.string().optional(),
        contenuHtml: z2.string(),
        champsVariables: z2.string().optional(),
        ordre: z2.number().optional(),
        actif: z2.boolean().optional()
      })).mutation(async ({ input }) => {
        const id = await createDocumentTemplate(input);
        return { id };
      }),
      update: protectedProcedure.input(z2.object({
        id: z2.number(),
        nom: z2.string().optional(),
        description: z2.string().optional(),
        contenuHtml: z2.string().optional(),
        champsVariables: z2.string().optional(),
        ordre: z2.number().optional(),
        actif: z2.boolean().optional()
      })).mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateDocumentTemplate(id, data);
        return { success: true };
      }),
      delete: protectedProcedure.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
        await deleteDocumentTemplate(input.id);
        return { success: true };
      })
    })
  }),
  // ─── Migration (Import / Export) ──────────────────────────────────────────────────────
  migration: router({
    exportProspects: protectedProcedure.query(async () => {
      const prospects2 = await listProspects();
      const headers = ["Nom", "Pr\xE9nom", "Email", "T\xE9l\xE9phone", "Type Formation", "Financement", "Statut", "Source", "Date Cr\xE9ation"];
      const rows = prospects2.map((p) => [
        p.nom || "",
        p.prenom || "",
        p.email || "",
        p.telephone || "",
        p.typeFormation || "",
        p.financement || "",
        p.statut || "",
        p.source || "",
        p.createdAt ? new Date(p.createdAt).toLocaleDateString("fr-FR") : ""
      ]);
      return { headers, rows, count: rows.length };
    }),
    exportStagiaires: protectedProcedure.query(async () => {
      const stagiaires2 = await listStagiaires();
      const headers = ["Nom", "Pr\xE9nom", "Email", "T\xE9l\xE9phone", "Type Formation", "Financement", "Statut", "Date Naissance", "Adresse", "Date Cr\xE9ation"];
      const rows = stagiaires2.map((s) => [
        s.nom || "",
        s.prenom || "",
        s.email || "",
        s.telephone || "",
        s.typeFormation || "",
        s.financement || "",
        s.statut || "",
        s.dateNaissance ? new Date(s.dateNaissance).toLocaleDateString("fr-FR") : "",
        s.adresse || "",
        s.createdAt ? new Date(s.createdAt).toLocaleDateString("fr-FR") : ""
      ]);
      return { headers, rows, count: rows.length };
    }),
    exportSessions: protectedProcedure.query(async () => {
      const sessions2 = await listSessions();
      const headers = ["Titre", "Type Formation", "Date D\xE9but", "Date Fin", "Lieu", "Capacit\xE9 Max", "Statut", "Tarif"];
      const rows = sessions2.map((s) => [
        s.titre || "",
        s.typeFormation || "",
        s.dateDebut ? new Date(s.dateDebut).toLocaleDateString("fr-FR") : "",
        s.dateFin ? new Date(s.dateFin).toLocaleDateString("fr-FR") : "",
        s.lieu || "",
        s.capaciteMax?.toString() || "",
        s.statut || "",
        s.tarif?.toString() || ""
      ]);
      return { headers, rows, count: rows.length };
    }),
    importProspects: protectedProcedure.input(z2.object({
      rows: z2.array(z2.object({
        nom: z2.string(),
        prenom: z2.string().optional(),
        email: z2.string().optional(),
        telephone: z2.string().optional(),
        typeFormation: z2.string().optional(),
        financement: z2.string().optional(),
        source: z2.string().optional()
      }))
    })).mutation(async ({ input }) => {
      let imported = 0;
      let errors = 0;
      for (const row of input.rows) {
        try {
          await createProspect({
            nom: row.nom,
            prenom: row.prenom || "",
            email: row.email || "",
            telephone: row.telephone || "",
            typeFormation: row.typeFormation || "Initiale Taxi",
            financement: row.financement || "Personnel",
            source: row.source || "Import CSV",
            statut: "Nouveau",
            notes: "Import\xE9 via CSV"
          });
          imported++;
        } catch {
          errors++;
        }
      }
      return { imported, errors, total: input.rows.length };
    }),
    importStagiaires: protectedProcedure.input(z2.object({
      rows: z2.array(z2.object({
        nom: z2.string(),
        prenom: z2.string().optional(),
        email: z2.string().optional(),
        telephone: z2.string().optional(),
        typeFormation: z2.string().optional(),
        financement: z2.string().optional(),
        dateNaissance: z2.string().optional(),
        adresse: z2.string().optional()
      }))
    })).mutation(async ({ input }) => {
      let imported = 0;
      let errors = 0;
      for (const row of input.rows) {
        try {
          await createStagiaire({
            nom: row.nom,
            prenom: row.prenom || "",
            email: row.email || "",
            telephone: row.telephone || "",
            typeFormation: row.typeFormation || "Initiale Taxi",
            financement: row.financement || "Personnel",
            dateNaissance: row.dateNaissance || null,
            adresse: row.adresse || "",
            statut: "Actif"
          });
          imported++;
        } catch {
          errors++;
        }
      }
      return { imported, errors, total: input.rows.length };
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs2 from "fs";
import { nanoid } from "nanoid";
import path2 from "path";
import { createServer as createViteServer } from "vite";

// vite.config.ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";
var PROJECT_ROOT = import.meta.dirname;
var LOG_DIR = path.join(PROJECT_ROOT, ".manus-logs");
var MAX_LOG_SIZE_BYTES = 1 * 1024 * 1024;
var TRIM_TARGET_BYTES = Math.floor(MAX_LOG_SIZE_BYTES * 0.6);
function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}
function trimLogFile(logPath, maxSize) {
  try {
    if (!fs.existsSync(logPath) || fs.statSync(logPath).size <= maxSize) {
      return;
    }
    const lines = fs.readFileSync(logPath, "utf-8").split("\n");
    const keptLines = [];
    let keptBytes = 0;
    const targetSize = TRIM_TARGET_BYTES;
    for (let i = lines.length - 1; i >= 0; i--) {
      const lineBytes = Buffer.byteLength(`${lines[i]}
`, "utf-8");
      if (keptBytes + lineBytes > targetSize) break;
      keptLines.unshift(lines[i]);
      keptBytes += lineBytes;
    }
    fs.writeFileSync(logPath, keptLines.join("\n"), "utf-8");
  } catch {
  }
}
function writeToLogFile(source, entries) {
  if (entries.length === 0) return;
  ensureLogDir();
  const logPath = path.join(LOG_DIR, `${source}.log`);
  const lines = entries.map((entry) => {
    const ts = (/* @__PURE__ */ new Date()).toISOString();
    return `[${ts}] ${JSON.stringify(entry)}`;
  });
  fs.appendFileSync(logPath, `${lines.join("\n")}
`, "utf-8");
  trimLogFile(logPath, MAX_LOG_SIZE_BYTES);
}
function vitePluginManusDebugCollector() {
  return {
    name: "manus-debug-collector",
    transformIndexHtml(html) {
      if (process.env.NODE_ENV === "production") {
        return html;
      }
      return {
        html,
        tags: [
          {
            tag: "script",
            attrs: {
              src: "/__manus__/debug-collector.js",
              defer: true
            },
            injectTo: "head"
          }
        ]
      };
    },
    configureServer(server) {
      server.middlewares.use("/__manus__/logs", (req, res, next) => {
        if (req.method !== "POST") {
          return next();
        }
        const handlePayload = (payload) => {
          if (payload.consoleLogs?.length > 0) {
            writeToLogFile("browserConsole", payload.consoleLogs);
          }
          if (payload.networkRequests?.length > 0) {
            writeToLogFile("networkRequests", payload.networkRequests);
          }
          if (payload.sessionEvents?.length > 0) {
            writeToLogFile("sessionReplay", payload.sessionEvents);
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        };
        const reqBody = req.body;
        if (reqBody && typeof reqBody === "object") {
          try {
            handlePayload(reqBody);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
          return;
        }
        let body = "";
        req.on("data", (chunk) => {
          body += chunk.toString();
        });
        req.on("end", () => {
          try {
            const payload = JSON.parse(body);
            handlePayload(payload);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
        });
      });
    }
  };
}
var plugins = [react(), tailwindcss(), vitePluginManusRuntime(), vitePluginManusDebugCollector()];
var vite_config_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1"
    ],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/_core/vite.ts
async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app) {
  const distPath = process.env.NODE_ENV === "development" ? path2.resolve(import.meta.dirname, "../..", "dist", "public") : path2.resolve(import.meta.dirname, "public");
  if (!fs2.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/_core/index.ts
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3e3) {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}
async function startServer() {
  const app = express2();
  const server = createServer(app);
  app.use(express2.json({ limit: "50mb" }));
  app.use(express2.urlencoded({ limit: "50mb", extended: true }));
  registerOAuthRoutes(app);
  registerLocalAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
  app.get("/api/cron/rappel-rdv", async (_req, res) => {
    try {
      const { processRdvReminders: processRdvReminders2 } = await Promise.resolve().then(() => (init_rappelRdvService(), rappelRdvService_exports));
      const result = await processRdvReminders2();
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("[Cron] Erreur rappel RDV:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });
  setInterval(async () => {
    try {
      const { processRdvReminders: processRdvReminders2 } = await Promise.resolve().then(() => (init_rappelRdvService(), rappelRdvService_exports));
      await processRdvReminders2();
    } catch (error) {
      console.error("[Cron] Erreur auto rappel RDV:", error);
    }
  }, 15 * 60 * 1e3);
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
startServer().catch(console.error);
