import { eq, desc, like, or, and, isNull, isNotNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  prospects, InsertProspect, Prospect,
  stagiaires, InsertStagiaire, Stagiaire,
  paiementsStagiaires, InsertPaiementStagiaire,
  sessions, InsertSession, Session,
  inscriptionsSessions, InsertInscriptionSession,
  factures, InsertFacture,
  organismeSettings, InsertOrganismeSettings,
  documents, InsertDocument,
  programmesSessions, InsertProgrammeSession,
  questionsQcm, InsertQuestionQcm,
  sousFichesStagiaires, InsertSousFicheStagiaire,
  formationsCatalogue, InsertFormationCatalogue, FormationCatalogue,
  partenaires, InsertPartenaire, Partenaire,
  formateurs, InsertFormateur,
  planningsTheoriques, InsertPlanningTheorique,
  creneauxTheoriques, InsertCreneauTheorique,
  planningsPratiques, InsertPlanningPratique,
  creneauxPratiques, InsertCreneauPratique,
  rendezVous, InsertRendezVous, RendezVous,
  parametresNotifications, InsertParametreNotification, ParametreNotification,
  preferencesUtilisateur, InsertPreferencesUtilisateur, PreferencesUtilisateur,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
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

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot get user: database not available"); return undefined; }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Prospects ────────────────────────────────────────────────────────────────

export async function listProspects(search?: string): Promise<Prospect[]> {
  const db = await getDb();
  if (!db) return [];
  const notArchived = isNull(prospects.archivedAt);
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return db.select().from(prospects)
      .where(and(notArchived, or(like(prospects.nom, term), like(prospects.prenom, term), like(prospects.phone, term), like(prospects.email, term))))
      .orderBy(desc(prospects.createdAt));
  }
  return db.select().from(prospects).where(notArchived).orderBy(desc(prospects.createdAt));
}

export async function createProspect(data: InsertProspect): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(prospects).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateProspect(id: number, data: Partial<InsertProspect>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(prospects).set(data).where(eq(prospects.id, id));
}

export async function deleteProspect(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(prospects).where(eq(prospects.id, id));
}

export async function getProspectById(id: number): Promise<Prospect | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(prospects).where(eq(prospects.id, id)).limit(1);
  return result[0];
}

// ─── Stagiaires ───────────────────────────────────────────────────────────────

export async function listStagiaires(search?: string): Promise<Stagiaire[]> {
  const db = await getDb();
  if (!db) return [];
  const notArchived = isNull(stagiaires.archivedAt);
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return db.select().from(stagiaires)
      .where(and(notArchived, or(like(stagiaires.nom, term), like(stagiaires.prenom, term), like(stagiaires.phone, term), like(stagiaires.email, term))))
      .orderBy(desc(stagiaires.createdAt));
  }
  return db.select().from(stagiaires).where(notArchived).orderBy(desc(stagiaires.createdAt));
}

export async function createStagiaire(data: InsertStagiaire): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(stagiaires).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateStagiaire(id: number, data: Partial<InsertStagiaire>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(stagiaires).set(data).where(eq(stagiaires.id, id));
}

export async function deleteStagiaire(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(stagiaires).where(eq(stagiaires.id, id));
}

export async function getStagiaireById(id: number): Promise<Stagiaire | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(stagiaires).where(eq(stagiaires.id, id)).limit(1);
  return result[0];
}

// ─── Paiements Stagiaires ─────────────────────────────────────────────────────

export async function listPaiementsByStagiaire(stagiaireId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paiementsStagiaires)
    .where(eq(paiementsStagiaires.stagiaireId, stagiaireId))
    .orderBy(desc(paiementsStagiaires.createdAt));
}

export async function createPaiement(data: InsertPaiementStagiaire): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(paiementsStagiaires).values(data);
  return { id: Number(result[0].insertId) };
}

export async function sumPaiementsByStagiaire(stagiaireId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select().from(paiementsStagiaires).where(eq(paiementsStagiaires.stagiaireId, stagiaireId));
  return rows.reduce((sum, r) => sum + Number(r.montant), 0);
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return {
    totalProspects: 0, prospectsActifs: 0, totalStagiaires: 0,
    cmaValides: 0, cmaEnAttente: 0, caEncaisse: 0, caTotal: 0,
    nouveauxProspectsMois: 0, nouveauxStagiairesMois: 0,
  };

  const [allProspects, allStagiaires, allPaiements] = await Promise.all([
    db.select().from(prospects).orderBy(desc(prospects.createdAt)),
    db.select().from(stagiaires).orderBy(desc(stagiaires.createdAt)),
    db.select().from(paiementsStagiaires),
  ]);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const prospectsActifs = allProspects.filter(p =>
    !["Inscrit", "Perdu", "Archivé"].includes(p.statut)
  ).length;

  const cmaValides = allStagiaires.filter(s => s.statutCMA === "Validé CMA").length;
  const cmaEnAttente = allStagiaires.filter(s =>
    ["En attente", "Payé traitement", "Dossier complexe"].includes(s.statutCMA ?? "")
  ).length;

  const caEncaisse = allPaiements.reduce((sum, p) => sum + Number(p.montant), 0);
  const caTotal = allStagiaires.reduce((sum, s) => sum + Number(s.montantTotal ?? 0), 0);

  const nouveauxProspectsMois = allProspects.filter(p =>
    new Date(p.createdAt) >= startOfMonth
  ).length;
  const nouveauxStagiairesMois = allStagiaires.filter(s =>
    new Date(s.createdAt) >= startOfMonth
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
  };
}

export async function getRecentActivity(limit = 10) {
  const db = await getDb();
  if (!db) return [];

  const [recentProspects, recentStagiaires] = await Promise.all([
    db.select().from(prospects).orderBy(desc(prospects.createdAt)).limit(limit),
    db.select().from(stagiaires).orderBy(desc(stagiaires.createdAt)).limit(limit),
  ]);

  const activities = [
    ...recentProspects.map(p => ({
      id: p.id,
      type: "prospect" as const,
      name: `${p.prenom ?? ""} ${p.nom}`.trim(),
      detail: p.source,
      statut: p.statut,
      date: p.createdAt,
    })),
    ...recentStagiaires.map(s => ({
      id: s.id,
      type: "stagiaire" as const,
      name: `${s.prenom ?? ""} ${s.nom}`.trim(),
      detail: s.financement,
      statut: s.statutCMA ?? "Non initié",
      date: s.createdAt,
    })),
  ];

  return activities
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}

export async function getProspectsParStatut() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(prospects);
  const counts: Record<string, number> = {};
  for (const p of rows) {
    counts[p.statut] = (counts[p.statut] ?? 0) + 1;
  }
  return Object.entries(counts).map(([statut, count]) => ({ statut, count }));
}

export async function getStagiairesParFinancement() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(stagiaires);
  const counts: Record<string, number> = {};
  for (const s of rows) {
    const f = s.financement ?? "—";
    counts[f] = (counts[f] ?? 0) + 1;
  }
  return Object.entries(counts).map(([financement, count]) => ({ financement, count }));
}

export async function getProspectsSansRelance() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(prospects)
    .where(eq(prospects.relance, "Aujourd'hui"))
    .orderBy(desc(prospects.createdAt))
    .limit(5);
  return rows.map(p => ({
    id: p.id,
    name: `${p.prenom ?? ""} ${p.nom}`.trim(),
    phone: p.phone,
    statut: p.statut,
  }));
}

// ─── Sessions ─────────────────────────────────────────────────────────────────

export async function listSessions(): Promise<Session[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sessions).where(isNull(sessions.archivedAt)).orderBy(desc(sessions.dateDebut));
}

export async function createSession(data: InsertSession): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sessions).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateSession(id: number, data: Partial<InsertSession>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sessions).set(data).where(eq(sessions.id, id));
}

export async function deleteSession(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(sessions).where(eq(sessions.id, id));
}

export async function getSessionById(id: number): Promise<Session | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
  return result[0];
}

// ─── Inscriptions Sessions ────────────────────────────────────────────────────

export async function listInscriptionsBySession(sessionId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inscription: inscriptionsSessions,
    stagiaire: stagiaires,
  })
    .from(inscriptionsSessions)
    .innerJoin(stagiaires, eq(inscriptionsSessions.stagiaireId, stagiaires.id))
    .where(eq(inscriptionsSessions.sessionId, sessionId));
}

export async function inscrireStagiaire(data: InsertInscriptionSession): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(inscriptionsSessions).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updatePresence(id: number, present: boolean, statutPresence: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(inscriptionsSessions).set({ present, statutPresence }).where(eq(inscriptionsSessions.id, id));
}

export async function desinscrireStagiaire(inscriptionId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(inscriptionsSessions).where(eq(inscriptionsSessions.id, inscriptionId));
}

export async function countInscriptionsBySession(sessionId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select().from(inscriptionsSessions).where(eq(inscriptionsSessions.sessionId, sessionId));
  return rows.length;
}

export async function getSessionsByStagiaire(stagiaireId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inscription: inscriptionsSessions,
    session: sessions,
  })
    .from(inscriptionsSessions)
    .innerJoin(sessions, eq(inscriptionsSessions.sessionId, sessions.id))
    .where(eq(inscriptionsSessions.stagiaireId, stagiaireId))
    .orderBy(desc(sessions.dateDebut));
}

export async function listSessionsDisponibles(stagiaireId: number) {
  // Retourne les sessions où le stagiaire n'est pas encore inscrit
  const db = await getDb();
  if (!db) return [];
  // Récupérer les IDs des sessions où il est déjà inscrit
  const inscriptions = await db.select({ sessionId: inscriptionsSessions.sessionId })
    .from(inscriptionsSessions)
    .where(eq(inscriptionsSessions.stagiaireId, stagiaireId));
  const inscritIds = inscriptions.map(i => i.sessionId);
  // Récupérer toutes les sessions
  const toutes = await db.select().from(sessions).orderBy(desc(sessions.dateDebut));
  // Filtrer côté JS pour éviter une requête NOT IN complexe
  return toutes.filter(s => !inscritIds.includes(s.id));
}

// ─── Factures ─────────────────────────────────────────────────────────────────

export async function listFactures() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(factures).where(isNull(factures.archivedAt)).orderBy(desc(factures.createdAt));
}

export async function getFactureById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(factures).where(eq(factures.id, id)).limit(1);
  return result[0];
}

export async function createFacture(data: InsertFacture): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(factures).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateFactureStatut(id: number, statut: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(factures).set({ statut }).where(eq(factures.id, id));
}

export async function updateFacturePdfUrl(id: number, pdfUrl: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(factures).set({ pdfUrl }).where(eq(factures.id, id));
}

export async function deleteFacture(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(factures).where(eq(factures.id, id));
}

export async function getNextNumeroFacture(type: "facture" | "devis"): Promise<string> {
  const db = await getDb();
  if (!db) return `${type === "facture" ? "FAC" : "DEV"}-2026-001`;
  const prefix = type === "facture" ? "FAC" : "DEV";
  const year = new Date().getFullYear();
  const rows = await db.select({ numero: factures.numero })
    .from(factures)
    .where(eq(factures.type, type))
    .orderBy(desc(factures.createdAt))
    .limit(1);
  if (rows.length === 0) return `${prefix}-${year}-001`;
  const last = rows[0].numero;
  const parts = last.split("-");
  const lastNum = parseInt(parts[parts.length - 1] || "0", 10);
  return `${prefix}-${year}-${String(lastNum + 1).padStart(3, "0")}`;
}

export async function getFactureStats() {
  const db = await getDb();
  if (!db) return { totalFacture: 0, totalEncaisse: 0, totalEnAttente: 0, totalEnRetard: 0 };
  const rows = await db.select().from(factures);
  const today = new Date().toISOString().split("T")[0];
  return {
    totalFacture: rows.reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
    totalEncaisse: rows.filter(f => f.statut === "Payé").reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
    totalEnAttente: rows.filter(f => f.statut === "Envoyé").reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
    totalEnRetard: rows.filter(f => f.statut === "Envoyé" && f.dateEcheance && f.dateEcheance < today).reduce((s, f) => s + parseFloat(String(f.totalTTC) || "0"), 0),
  };
}

// ─── Organisme Settings ───────────────────────────────────────────────────────
export async function getOrganismeSettings() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(organismeSettings).limit(1);
  return result[0] ?? null;
}

export async function upsertOrganismeSettings(data: Partial<InsertOrganismeSettings>) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(organismeSettings).limit(1);
  if (existing.length > 0) {
    await db.update(organismeSettings).set({ ...data, updatedAt: new Date() }).where(eq(organismeSettings.id, existing[0].id));
  } else {
    await db.insert(organismeSettings).values({ ...data } as InsertOrganismeSettings);
  }
}

// ─── Documents ────────────────────────────────────────────────────────────────
export async function getDocuments(filters?: { stagiaireId?: number; sessionId?: number; type?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (filters?.stagiaireId) conditions.push(eq(documents.stagiaireId, filters.stagiaireId));
  if (filters?.sessionId) conditions.push(eq(documents.sessionId, filters.sessionId));
  if (filters?.type) conditions.push(eq(documents.type, filters.type as any));
  const query = db.select().from(documents).orderBy(desc(documents.createdAt));
  return conditions.length > 0 ? query.where(and(...conditions)) : query;
}

export async function createDocument(data: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(documents).values(data);
  return result;
}

export async function updateDocumentStatut(id: number, statut: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(documents).set({ statut: statut as any, updatedAt: new Date() }).where(eq(documents.id, id));
}

// ─── Programmes Sessions ──────────────────────────────────────────────────────
export async function getProgrammesBySession(sessionId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(programmesSessions).where(eq(programmesSessions.sessionId, sessionId));
}

export async function createProgramme(data: InsertProgrammeSession) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(programmesSessions).values(data);
  return result;
}

export async function updateProgramme(id: number, data: Partial<InsertProgrammeSession>) {
  const db = await getDb();
  if (!db) return;
  await db.update(programmesSessions).set({ ...data, updatedAt: new Date() }).where(eq(programmesSessions.id, id));
}

export async function deleteProgramme(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(programmesSessions).where(eq(programmesSessions.id, id));
}

// ─── Questions QCM ────────────────────────────────────────────────────────────
export async function getQuestionsByProgramme(programmeId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(questionsQcm).where(eq(questionsQcm.programmeId, programmeId));
}

export async function createQuestion(data: InsertQuestionQcm) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(questionsQcm).values(data);
  return result;
}

export async function updateQuestion(id: number, data: Partial<InsertQuestionQcm>) {
  const db = await getDb();
  if (!db) return;
  await db.update(questionsQcm).set(data).where(eq(questionsQcm.id, id));
}

export async function deleteQuestion(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(questionsQcm).where(eq(questionsQcm.id, id));
}

// ─── Sous-fiches Stagiaires ───────────────────────────────────────────────────
export async function getSousFichesByStagiaire(stagiaireId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sousFichesStagiaires).where(eq(sousFichesStagiaires.stagiaireId, stagiaireId)).orderBy(desc(sousFichesStagiaires.passedAt));
}

export async function createSousFiche(data: InsertSousFicheStagiaire) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(sousFichesStagiaires).values(data);
  return result;
}

// ─── Catalogue de formations ──────────────────────────────────────────────────

export async function getFormationsCatalogue(opts?: { actifOnly?: boolean }) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(formationsCatalogue).where(isNull(formationsCatalogue.archivedAt)).orderBy(desc(formationsCatalogue.createdAt));
  if (opts?.actifOnly) return rows.filter(r => r.actif);
  return rows;
}

export async function getFormationById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(formationsCatalogue).where(eq(formationsCatalogue.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createFormation(data: {
  nom: string;
  type: "taxi_initial" | "vtc_initial" | "passerelle_vtc" | "passerelle_taxi" | "recyclage" | "autre";
  dureeHeures: number;
  prixHT: string;
  description?: string;
  prerequis?: string;
  modalite?: "presentiel" | "distanciel" | "hybride";
  objectifs?: string;
  certificationVisee?: string;
}) {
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
    actif: true,
  });
}

export async function updateFormation(id: number, data: Partial<{
  nom: string;
  type: "taxi_initial" | "vtc_initial" | "passerelle_vtc" | "passerelle_taxi" | "recyclage" | "autre";
  dureeHeures: number;
  prixHT: string;
  description: string;
  prerequis: string;
  modalite: "presentiel" | "distanciel" | "hybride";
  objectifs: string;
  certificationVisee: string;
  actif: boolean;
}>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(formationsCatalogue).set(data).where(eq(formationsCatalogue.id, id));
}

export async function deleteFormation(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(formationsCatalogue).where(eq(formationsCatalogue.id, id));
}

// ─── Partenaires ─────────────────────────────────────────────────────────────

export async function listPartenaires(filters?: { categorie?: string; search?: string; actifOnly?: boolean }): Promise<Partenaire[]> {
  const db = await getDb();
  if (!db) return [];
  const conditions = [isNull(partenaires.archivedAt)];
  if (filters?.actifOnly) conditions.push(eq(partenaires.actif, true));
  if (filters?.categorie) conditions.push(eq(partenaires.categorie, filters.categorie as any));
  if (filters?.search) {
    const term = `%${filters.search.trim()}%`;
    const searchCond = or(like(partenaires.nom, term), like(partenaires.ville, term), like(partenaires.specialite, term));
    if (searchCond) conditions.push(searchCond);
  }
  return db.select().from(partenaires).where(and(...conditions)).orderBy(desc(partenaires.createdAt));
}

export async function createPartenaire(data: InsertPartenaire): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(partenaires).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updatePartenaire(id: number, data: Partial<InsertPartenaire>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(partenaires).set(data).where(eq(partenaires.id, id));
}

export async function deletePartenaire(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.delete(partenaires).where(eq(partenaires.id, id));
}

export async function getPartenaireById(id: number): Promise<Partenaire | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(partenaires).where(eq(partenaires.id, id)).limit(1);
  return result[0];
}


// ─── Archivage (soft-delete) ─────────────────────────────────────────────────

type ArchivableEntity = "prospect" | "stagiaire" | "session" | "facture" | "partenaire" | "formation" | "programme" | "document";

const ENTITY_TABLE_MAP = {
  prospect: prospects,
  stagiaire: stagiaires,
  session: sessions,
  facture: factures,
  partenaire: partenaires,
  formation: formationsCatalogue,
  programme: programmesSessions,
  document: documents,
} as const;

export async function archiveEntity(entity: ArchivableEntity, id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const table = ENTITY_TABLE_MAP[entity];
  await db.update(table).set({ archivedAt: new Date() } as any).where(eq((table as any).id, id));
}

export async function restoreEntity(entity: ArchivableEntity, id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const table = ENTITY_TABLE_MAP[entity];
  await db.update(table).set({ archivedAt: null } as any).where(eq((table as any).id, id));
}

export async function deletePermanently(entity: ArchivableEntity, id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const table = ENTITY_TABLE_MAP[entity];
  await db.delete(table).where(eq((table as any).id, id));
}

export async function listArchived(): Promise<{
  entity: ArchivableEntity;
  id: number;
  label: string;
  detail: string;
  archivedAt: Date;
}[]> {
  const db = await getDb();
  if (!db) return [];

  const results: { entity: ArchivableEntity; id: number; label: string; detail: string; archivedAt: Date }[] = [];

  // Prospects archivés
  const archivedProspects = await db.select().from(prospects).where(isNotNull(prospects.archivedAt));
  for (const p of archivedProspects) {
    results.push({
      entity: "prospect",
      id: p.id,
      label: `${p.prenom ?? ""} ${p.nom}`.trim(),
      detail: `Source: ${p.source} | Statut: ${p.statut}`,
      archivedAt: p.archivedAt!,
    });
  }

  // Stagiaires archivés
  const archivedStagiaires = await db.select().from(stagiaires).where(isNotNull(stagiaires.archivedAt));
  for (const s of archivedStagiaires) {
    results.push({
      entity: "stagiaire",
      id: s.id,
      label: `${s.prenom ?? ""} ${s.nom}`.trim(),
      detail: `Formation: ${s.formation ?? "—"} | Financement: ${s.financement}`,
      archivedAt: s.archivedAt!,
    });
  }

  // Sessions archivées
  const archivedSessions = await db.select().from(sessions).where(isNotNull(sessions.archivedAt));
  for (const s of archivedSessions) {
    results.push({
      entity: "session",
      id: s.id,
      label: s.titre,
      detail: `${s.typeFormation} | ${s.dateDebut} → ${s.dateFin}`,
      archivedAt: s.archivedAt!,
    });
  }

  // Factures archivées
  const archivedFactures = await db.select().from(factures).where(isNotNull(factures.archivedAt));
  for (const f of archivedFactures) {
    results.push({
      entity: "facture",
      id: f.id,
      label: `${f.numero} — ${f.nomClient}`,
      detail: `${f.type} | ${f.statut} | ${f.totalTTC} € TTC`,
      archivedAt: f.archivedAt!,
    });
  }

  // Partenaires archivés
  const archivedPartenaires = await db.select().from(partenaires).where(isNotNull(partenaires.archivedAt));
  for (const p of archivedPartenaires) {
    results.push({
      entity: "partenaire",
      id: p.id,
      label: p.nom,
      detail: `${p.categorie} | ${p.ville ?? "—"}`,
      archivedAt: p.archivedAt!,
    });
  }

  // Formations archivées
  const archivedFormations = await db.select().from(formationsCatalogue).where(isNotNull(formationsCatalogue.archivedAt));
  for (const f of archivedFormations) {
    results.push({
      entity: "formation",
      id: f.id,
      label: f.nom,
      detail: `${f.type} | ${f.dureeHeures}h | ${f.prixHT} € HT`,
      archivedAt: f.archivedAt!,
    });
  }

  // Programmes archivés
  const archivedProgrammes = await db.select().from(programmesSessions).where(isNotNull(programmesSessions.archivedAt));
  for (const p of archivedProgrammes) {
    results.push({
      entity: "programme",
      id: p.id,
      label: p.titre,
      detail: `${p.typeFormation} | ${p.dureeHeures ?? 0}h`,
      archivedAt: p.archivedAt!,
    });
  }

  // Documents archivés
  const archivedDocuments = await db.select().from(documents).where(isNotNull(documents.archivedAt));
  for (const d of archivedDocuments) {
    results.push({
      entity: "document",
      id: d.id,
      label: d.titre,
      detail: `${d.type} | ${d.statut}`,
      archivedAt: d.archivedAt!,
    });
  }

  // Trier par date d'archivage (plus récent en premier)
  return results.sort((a, b) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime());
}

// ─── Formateurs ─────────────────────────────────────────────────────────────

export async function listFormateurs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(formateurs).where(eq(formateurs.actif, true)).orderBy(formateurs.nom);
}

export async function createFormateur(data: Omit<InsertFormateur, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(formateurs).values(data);
  return result.insertId;
}

export async function updateFormateur(id: number, data: Partial<InsertFormateur>) {
  const db = await getDb();
  if (!db) return;
  await db.update(formateurs).set(data).where(eq(formateurs.id, id));
}

export async function deleteFormateur(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(formateurs).where(eq(formateurs.id, id));
}

// ─── Plannings Théoriques ───────────────────────────────────────────────────

export async function listPlanningsTheoriques() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(planningsTheoriques).where(isNull(planningsTheoriques.archivedAt)).orderBy(desc(planningsTheoriques.dateDebut));
}

export async function getPlanningTheoriqueById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(planningsTheoriques).where(eq(planningsTheoriques.id, id)).limit(1);
  return result[0];
}

export async function createPlanningTheorique(data: Omit<InsertPlanningTheorique, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(planningsTheoriques).values(data);
  return result.insertId;
}

export async function updatePlanningTheorique(id: number, data: Partial<InsertPlanningTheorique>) {
  const db = await getDb();
  if (!db) return;
  await db.update(planningsTheoriques).set(data).where(eq(planningsTheoriques.id, id));
}

export async function deletePlanningTheorique(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxTheoriques).where(eq(creneauxTheoriques.planningId, id));
  await db.delete(planningsTheoriques).where(eq(planningsTheoriques.id, id));
}

// ─── Créneaux Théoriques ────────────────────────────────────────────────────

export async function getCreneauxByPlanning(planningId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(creneauxTheoriques).where(eq(creneauxTheoriques.planningId, planningId)).orderBy(creneauxTheoriques.date);
}

export async function createCreneauTheorique(data: Omit<InsertCreneauTheorique, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(creneauxTheoriques).values(data);
  return result.insertId;
}

export async function createCreneauxTheoriquesBatch(data: Omit<InsertCreneauTheorique, "id" | "createdAt">[]) {
  const db = await getDb();
  if (!db) return;
  if (data.length === 0) return;
  await db.insert(creneauxTheoriques).values(data);
}

export async function deleteCreneauxByPlanning(planningId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxTheoriques).where(eq(creneauxTheoriques.planningId, planningId));
}

// ─── Plannings Pratiques ────────────────────────────────────────────────────

export async function listPlanningsPratiques() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(planningsPratiques).where(isNull(planningsPratiques.archivedAt)).orderBy(desc(planningsPratiques.createdAt));
}

export async function getPlanningPratiqueById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(planningsPratiques).where(eq(planningsPratiques.id, id)).limit(1);
  return result[0];
}

export async function createPlanningPratique(data: Omit<InsertPlanningPratique, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(planningsPratiques).values(data);
  return result.insertId;
}

export async function updatePlanningPratique(id: number, data: Partial<InsertPlanningPratique>) {
  const db = await getDb();
  if (!db) return;
  await db.update(planningsPratiques).set(data).where(eq(planningsPratiques.id, id));
}

export async function deletePlanningPratique(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxPratiques).where(eq(creneauxPratiques.planningPratiqueId, id));
  await db.delete(planningsPratiques).where(eq(planningsPratiques.id, id));
}

// ─── Créneaux Pratiques ─────────────────────────────────────────────────────

export async function getCreneauxPratiquesByPlanning(planningPratiqueId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(creneauxPratiques).where(eq(creneauxPratiques.planningPratiqueId, planningPratiqueId)).orderBy(creneauxPratiques.heureDebut);
}

export async function createCreneauxPratiquesBatch(data: Omit<InsertCreneauPratique, "id" | "createdAt">[]) {
  const db = await getDb();
  if (!db) return;
  if (data.length === 0) return;
  await db.insert(creneauxPratiques).values(data);
}

export async function updateCreneauPratique(id: number, data: Partial<InsertCreneauPratique>) {
  const db = await getDb();
  if (!db) return;
  await db.update(creneauxPratiques).set(data).where(eq(creneauxPratiques.id, id));
}

export async function deleteCreneauxByPlanningPratique(planningPratiqueId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(creneauxPratiques).where(eq(creneauxPratiques.planningPratiqueId, planningPratiqueId));
}


// ═══════════════════════════════════════════════════════════════════════════════
// RENDEZ-VOUS PROSPECTS
// ═══════════════════════════════════════════════════════════════════════════════

export async function listRendezVous(filters?: { prospectId?: number; statut?: string }) {
  const db = await getDb();
  if (!db) return [];
  const conditions: any[] = [];
  if (filters?.prospectId) conditions.push(eq(rendezVous.prospectId, filters.prospectId));
  if (filters?.statut) conditions.push(eq(rendezVous.statut, filters.statut as any));
  return db.select().from(rendezVous)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(rendezVous.dateRdv));
}

export async function listUpcomingRendezVous(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select({
    rdv: rendezVous,
    prospectNom: prospects.nom,
    prospectPrenom: prospects.prenom,
    prospectPhone: prospects.phone,
  })
    .from(rendezVous)
    .innerJoin(prospects, eq(rendezVous.prospectId, prospects.id))
    .where(and(
      sql`${rendezVous.dateRdv} >= ${now}`,
      eq(rendezVous.statut, "planifie")
    ))
    .orderBy(rendezVous.dateRdv)
    .limit(limit);
}

export async function listOverdueRendezVous() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select({
    rdv: rendezVous,
    prospectNom: prospects.nom,
    prospectPrenom: prospects.prenom,
    prospectPhone: prospects.phone,
  })
    .from(rendezVous)
    .innerJoin(prospects, eq(rendezVous.prospectId, prospects.id))
    .where(and(
      sql`${rendezVous.dateRdv} < ${now}`,
      eq(rendezVous.statut, "planifie")
    ))
    .orderBy(rendezVous.dateRdv);
}

export async function listTodayRendezVous() {
  const db = await getDb();
  if (!db) return [];
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  return db.select({
    rdv: rendezVous,
    prospectNom: prospects.nom,
    prospectPrenom: prospects.prenom,
    prospectPhone: prospects.phone,
  })
    .from(rendezVous)
    .innerJoin(prospects, eq(rendezVous.prospectId, prospects.id))
    .where(and(
      sql`${rendezVous.dateRdv} >= ${startOfDay}`,
      sql`${rendezVous.dateRdv} < ${endOfDay}`
    ))
    .orderBy(rendezVous.dateRdv);
}

export async function createRendezVous(data: Omit<InsertRendezVous, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(rendezVous).values(data);
  return { id: result.insertId };
}

export async function updateRendezVous(id: number, data: Partial<InsertRendezVous>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(rendezVous).set(data).where(eq(rendezVous.id, id));
}

export async function deleteRendezVous(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(rendezVous).where(eq(rendezVous.id, id));
}

export async function getRendezVousById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const [row] = await db.select().from(rendezVous).where(eq(rendezVous.id, id));
  return row ?? null;
}

export async function countRendezVousStats() {
  const db = await getDb();
  if (!db) return { today: 0, overdue: 0, upcoming: 0 };
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  
  const [todayResult] = await db.select({ count: sql<number>`count(*)` }).from(rendezVous)
    .where(and(sql`${rendezVous.dateRdv} >= ${startOfDay}`, sql`${rendezVous.dateRdv} < ${endOfDay}`));
  const [overdueResult] = await db.select({ count: sql<number>`count(*)` }).from(rendezVous)
    .where(and(sql`${rendezVous.dateRdv} < ${now}`, eq(rendezVous.statut, "planifie")));
  const [upcomingResult] = await db.select({ count: sql<number>`count(*)` }).from(rendezVous)
    .where(and(sql`${rendezVous.dateRdv} >= ${now}`, eq(rendezVous.statut, "planifie")));
  
  return {
    today: Number(todayResult?.count ?? 0),
    overdue: Number(overdueResult?.count ?? 0),
    upcoming: Number(upcomingResult?.count ?? 0),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PARAMÈTRES NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function listParametresNotifications(categorie?: string) {
  const db = await getDb();
  if (!db) return [];
  if (categorie) {
    return db.select().from(parametresNotifications)
      .where(eq(parametresNotifications.categorie, categorie as any))
      .orderBy(parametresNotifications.categorie);
  }
  return db.select().from(parametresNotifications).orderBy(parametresNotifications.categorie);
}

export async function getParametreByKey(cle: string) {
  const db = await getDb();
  if (!db) return null;
  const [row] = await db.select().from(parametresNotifications)
    .where(eq(parametresNotifications.cle, cle));
  return row ?? null;
}

export async function upsertParametreNotification(data: Omit<InsertParametreNotification, "id" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  // Try update first
  const existing = await getParametreByKey(data.cle);
  if (existing) {
    await db.update(parametresNotifications)
      .set({ ...data })
      .where(eq(parametresNotifications.id, existing.id));
    return { id: existing.id };
  }
  const [result] = await db.insert(parametresNotifications).values(data);
  return { id: result.insertId };
}

export async function updateParametreNotification(id: number, data: Partial<InsertParametreNotification>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(parametresNotifications).set(data).where(eq(parametresNotifications.id, id));
}

export async function seedDefaultParametres() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(parametresNotifications);
  if (existing.length > 0) return; // Already seeded
  
  const defaults: Omit<InsertParametreNotification, "id" | "updatedAt">[] = [
    { cle: "relance_prospect_sans_rdv", libelle: "Relance prospect sans RDV", categorie: "relance_prospect", actif: true, valeur: "3", unite: "jours", canalEmail: true, canalSms: false, canalApp: true, description: "Relancer automatiquement un prospect qui n'a pas de RDV planifié après X jours" },
    { cle: "relance_prospect_sans_reponse", libelle: "Relance prospect sans réponse", categorie: "relance_prospect", actif: true, valeur: "7", unite: "jours", canalEmail: true, canalSms: false, canalApp: true, description: "Relancer un prospect qui n'a pas répondu après X jours" },
    { cle: "relance_prospect_rdv_manque", libelle: "Relance après RDV manqué", categorie: "relance_prospect", actif: true, valeur: "1", unite: "jours", canalEmail: true, canalSms: false, canalApp: true, description: "Relancer un prospect qui n'est pas venu à son RDV" },
    { cle: "rappel_rdv_avant", libelle: "Rappel avant RDV", categorie: "rappel_rdv", actif: true, valeur: "1", unite: "heures", canalEmail: true, canalSms: false, canalApp: true, description: "Envoyer un rappel X heures avant le RDV" },
    { cle: "rappel_rdv_veille", libelle: "Rappel la veille du RDV", categorie: "rappel_rdv", actif: true, valeur: "24", unite: "heures", canalEmail: true, canalSms: false, canalApp: true, description: "Envoyer un rappel la veille du RDV" },
    { cle: "suivi_stagiaire_absence", libelle: "Alerte absence stagiaire", categorie: "suivi_stagiaire", actif: true, valeur: "1", unite: "jours", canalEmail: false, canalSms: false, canalApp: true, description: "Alerter quand un stagiaire est absent à une session" },
    { cle: "suivi_stagiaire_paiement", libelle: "Relance paiement en retard", categorie: "suivi_stagiaire", actif: true, valeur: "7", unite: "jours", canalEmail: true, canalSms: false, canalApp: true, description: "Relancer un stagiaire dont le paiement est en retard" },
    { cle: "alerte_session_places", libelle: "Alerte places restantes", categorie: "alerte_session", actif: true, valeur: "3", unite: "jours", canalEmail: false, canalSms: false, canalApp: true, description: "Alerter quand une session a peu de places restantes (< 3)" },
    { cle: "alerte_session_demarrage", libelle: "Rappel démarrage session", categorie: "alerte_session", actif: true, valeur: "2", unite: "jours", canalEmail: true, canalSms: false, canalApp: true, description: "Rappeler X jours avant le démarrage d'une session" },
  ];
  
  for (const param of defaults) {
    await db.insert(parametresNotifications).values(param);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Préférences Utilisateur
// ═══════════════════════════════════════════════════════════════════════════════

export async function getPreferences(userId: number) {
  const db = await getDb();
  const rows = await db!.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  if (rows.length === 0) {
    await db!.insert(preferencesUtilisateur).values({ userId });
    const newRows = await db!.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
    return newRows[0]!;
  }
  return rows[0]!;
}
export async function updatePreferences(userId: number, data: Partial<Omit<InsertPreferencesUtilisateur, "id" | "userId" | "updatedAt">>) {
  const db = await getDb();
  await getPreferences(userId);
  await db!.update(preferencesUtilisateur).set(data).where(eq(preferencesUtilisateur.userId, userId));
  return getPreferences(userId);
}
