import { eq, desc, like, or, and, isNull, isNotNull, sql, gte, lt, lte } from "drizzle-orm";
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
  documents, InsertDocument, Document as DbDocument,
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
  smtpConfig, InsertSmtpConfig, SmtpConfig,
  smsConfig, InsertSmsConfig, SmsConfig,
  preferencesUtilisateur, InsertPreferencesUtilisateur, PreferencesUtilisateur,
  iaMemory, InsertIaMemory, IaMemory,
  iaConversations, InsertIaConversation, IaConversation,
  prospectDossierLinks, InsertProspectDossierLink, ProspectDossierLink,
  prospectDocuments, InsertProspectDocument, ProspectDocument,
  documentTemplates, InsertDocumentTemplate, DocumentTemplate,
  relanceHistory, InsertRelanceHistory, RelanceHistory,
  activityLog, InsertActivityLog, ActivityLog,
  rdvNotifications, InsertRdvNotification, RdvNotification,
  rdvStagiaires, InsertRdvStagiaire, RdvStagiaire,
  relancesStagiaires, InsertRelanceStagiaire, RelanceStagiaire,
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
    const term = `%${search.trim().toLowerCase()}%`;
    return db.select().from(prospects)
      .where(and(notArchived, or(
        like(sql`LOWER(${prospects.nom})`, term),
        like(sql`LOWER(${prospects.prenom})`, term),
        like(prospects.phone, term),
        like(sql`LOWER(${prospects.email})`, term)
      )))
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
    const term = `%${search.trim().toLowerCase()}%`;
    return db.select().from(stagiaires)
      .where(and(notArchived, or(
        like(sql`LOWER(${stagiaires.nom})`, term),
        like(sql`LOWER(${stagiaires.prenom})`, term),
        like(stagiaires.phone, term),
        like(sql`LOWER(${stagiaires.email})`, term)
      )))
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

export async function updatePaiement(id: number, data: { montant?: string; date?: string; mode?: string; ref?: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(paiementsStagiaires).set(data).where(eq(paiementsStagiaires.id, id));
  return { success: true };
}
export async function deletePaiement(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(paiementsStagiaires).where(eq(paiementsStagiaires.id, id));
  return { success: true };
}
export async function sumPaiementsByStagiaire(stagiaireId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select().from(paiementsStagiaires).where(eq(paiementsStagiaires.stagiaireId, stagiaireId));
  return rows.reduce((sum, r) => sum + Number(r.montant), 0);
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function getDashboardStats(period: "day" | "week" | "month" = "month") {
  const db = await getDb();
  if (!db) return {
    totalProspects: 0, prospectsActifs: 0, totalStagiaires: 0,
    stagiairesEnFormation: 0, inscriptionsPeriode: 0,
    sourcesProspects: [] as { source: string; icon: string; count: number }[],
    nouveauxProspectsMois: 0, period,
  };

  const [allProspects, allStagiaires, allInscriptions, allSessions] = await Promise.all([
    db.select().from(prospects).orderBy(desc(prospects.createdAt)),
    db.select().from(stagiaires).orderBy(desc(stagiaires.createdAt)),
    db.select().from(inscriptionsSessions),
    db.select().from(sessions),
  ]);

  const now = new Date();
  let periodStart: Date;
  if (period === "day") {
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  } else if (period === "week") {
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
  } else {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  const prospectsActifs = allProspects.filter(p =>
    !["Inscrit", "Perdu", "Archivé"].includes(p.statut)
  ).length;

  const nouveauxProspectsMois = allProspects.filter(p =>
    new Date(p.createdAt) >= periodStart
  ).length;

  // Stagiaires en formation : inscrits dans une session dont dateDebut <= today <= dateFin
  const todayStr = now.toISOString().slice(0, 10);
  const sessionEnCoursIds = new Set(
    allSessions.filter(s => s.dateDebut <= todayStr && s.dateFin >= todayStr).map(s => s.id)
  );
  const stagiairesEnFormation = new Set(
    allInscriptions.filter(i => sessionEnCoursIds.has(i.sessionId)).map(i => i.stagiaireId)
  ).size;

  // Inscriptions créées dans la période
  const inscriptionsPeriode = allInscriptions.filter(i =>
    new Date(i.createdAt) >= periodStart
  ).length;

  // Sources de prospects dans la période
  const PRIORITY_SOURCES = ["MaFormation", "Appel téléphonique", "Bouche à oreille", "Site web"];
  const SOURCE_ICONS: Record<string, string> = {
    "MaFormation": "🎓", "Appel téléphonique": "📞",
    "Bouche à oreille": "🤝", "Site web": "🌐",
    "Publicité": "📢", "Partenaire": "👥",
    "Réseaux sociaux": "📱", "Google": "🔎",
  };
  const periodProspects = allProspects.filter(p => new Date(p.createdAt) >= periodStart);
  const sourceCounts: Record<string, number> = {};
  for (const p of periodProspects) {
    const src = p.source ?? "Autre";
    sourceCounts[src] = (sourceCounts[src] ?? 0) + 1;
  }
  const sourcesProspects = [
    ...PRIORITY_SOURCES.map(s => ({ source: s, icon: SOURCE_ICONS[s] ?? "📋", count: sourceCounts[s] ?? 0 })),
    ...Object.entries(sourceCounts)
      .filter(([s]) => !PRIORITY_SOURCES.includes(s))
      .map(([s, count]) => ({ source: s, icon: SOURCE_ICONS[s] ?? "📋", count })),
  ];

  return {
    totalProspects: allProspects.length,
    prospectsActifs,
    totalStagiaires: allStagiaires.length,
    stagiairesEnFormation,
    inscriptionsPeriode,
    sourcesProspects,
    nouveauxProspectsMois,
    period,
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
      detail: s.formation ?? "—",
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
    const f = s.formation ?? "—";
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

// ─── Dashboard extras ────────────────────────────────────────────────────────

export async function getSessionsParSemaine() {
  const db = await getDb();
  if (!db) return [];
  const allSessions = await db.select().from(sessions).where(isNull(sessions.archivedAt));
  // Group sessions by week (ISO week starting Monday)
  const weekCounts: Record<string, number> = {};
  for (const s of allSessions) {
    const d = new Date(s.dateDebut);
    // Get the Monday of the week
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    const weekKey = monday.toISOString().slice(0, 10);
    weekCounts[weekKey] = (weekCounts[weekKey] ?? 0) + 1;
  }
  // Return sorted by date, last 8 weeks
  return Object.entries(weekCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([week, count]) => {
      const d = new Date(week);
      const label = `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}`;
      return { week, label, count };
    });
}

export async function getRendezVousSemaine() {
  const db = await getDb();
  if (!db) return { sessions: [], rdvProspects: [] };
  const now = new Date();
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

  const allSessions = await db.select().from(sessions)
    .where(isNull(sessions.archivedAt))
    .orderBy(sessions.dateDebut);
  const sessionList = allSessions
    .filter(s => s.dateDebut <= sundayStr && s.dateFin >= mondayStr)
    .slice(0, 5)
    .map(s => ({
      id: s.id, titre: s.titre, typeFormation: s.typeFormation,
      dateDebut: s.dateDebut, dateFin: s.dateFin, heureDebut: s.heureDebut,
      lieu: s.lieu, statut: s.statut,
    }));

  // Get prospect RDVs from relance_history (motif = rdv_prevu)
  const allRdv = await db.select({
    id: relanceHistory.id, prospectId: relanceHistory.prospectId,
    notes: relanceHistory.notes, resultat: relanceHistory.resultat,
    rdvStatut: relanceHistory.rdvStatut,
    createdAt: relanceHistory.createdAt,
    prospectNom: prospects.nom, prospectPrenom: prospects.prenom,
    prospectPhone: prospects.phone,
  }).from(relanceHistory)
    .innerJoin(prospects, eq(relanceHistory.prospectId, prospects.id))
    .where(eq(relanceHistory.motif, "rdv_prevu"))
    .orderBy(relanceHistory.createdAt);

  const rdvProspects = allRdv.filter(r => {
    // Exclude archived RDVs
    if (r.rdvStatut === "archive") return false;
    // Try ISO date format first: "DATE_ISO: YYYY-MM-DD"
    const isoM = r.notes?.match(/DATE_ISO:\s*(\d{4}-\d{2}-\d{2})/);
    if (isoM) return isoM[1] >= mondayStr && isoM[1] <= sundayStr;
    // Fallback: try legacy "Date: YYYY-MM-DD" format
    const legacyM = r.notes?.match(/Date:\s*(\d{4}-\d{2}-\d{2})/);
    if (legacyM) return legacyM[1] >= mondayStr && legacyM[1] <= sundayStr;
    return false;
  }).map(r => {
    const isoM = r.notes?.match(/DATE_ISO:\s*(\d{4}-\d{2}-\d{2})/);
    const legacyM = r.notes?.match(/Date:\s*(\d{4}-\d{2}-\d{2})/);
    const dateM = isoM || legacyM;
    const heureM = r.notes?.match(/(?:Heure|à):\s*(\d{2}:\d{2})/) || r.notes?.match(/à\s+(\d{2}:\d{2})/);
    const typeM = r.notes?.match(/Type\s*:\s*([^\n]+)/);
    return {
      id: r.id, prospectId: r.prospectId,
      prospectNom: `${r.prospectPrenom || ""} ${r.prospectNom}`.trim(),
      date: dateM?.[1] || "", heure: heureM?.[1] || "",
      type: typeM?.[1]?.trim() || "Pr\u00e9sentiel",
      statut: r.resultat || "Programm\u00e9",
    };
  });

  return { sessions: sessionList, rdvProspects };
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

export async function listInscriptionsBySession(sessionId: number, includeAnnule = false) {
  const db = await getDb();
  if (!db) return [];
  const { ne } = await import("drizzle-orm");
  const baseWhere = eq(inscriptionsSessions.sessionId, sessionId);
  const whereClause = includeAnnule ? baseWhere : and(baseWhere, ne(inscriptionsSessions.statut, "annule"));
  return db.select({
    inscription: inscriptionsSessions,
    stagiaire: stagiaires,
  })
    .from(inscriptionsSessions)
    .innerJoin(stagiaires, eq(inscriptionsSessions.stagiaireId, stagiaires.id))
    .where(whereClause);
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
  const prefix = type === "facture" ? "FAC" : "DEV";
  const year = new Date().getFullYear();
  if (!db) return `${prefix}-${year}-001`;
  // Compteurs indépendants : on filtre par type ET par préfixe pour garantir la séparation
  const rows = await db.select({ numero: factures.numero })
    .from(factures)
    .where(eq(factures.type, type))
    .orderBy(desc(factures.numero));
  // Filtrer uniquement les numéros correspondant au préfixe et à l'année courante
  const matching = rows
    .map(r => r.numero)
    .filter(n => n.startsWith(`${prefix}-${year}-`))
    .map(n => parseInt(n.split("-")[2] || "0", 10))
    .filter(n => !isNaN(n));
  const lastNum = matching.length > 0 ? Math.max(...matching) : 0;
  return `${prefix}-${year}-${String(lastNum + 1).padStart(3, "0")}`;
}

export async function getNextNumeroContrat(): Promise<string> {
  const db = await getDb();
  const year = new Date().getFullYear();
  if (!db) return `CONT-${year}-001`;
  const rows = await db.select({ contratNumero: documents.contratNumero })
    .from(documents)
    .where(eq(documents.type, "contrat"))
    .orderBy(desc(documents.createdAt))
    .limit(1);
  if (rows.length === 0 || !rows[0].contratNumero) return `CONT-${year}-001`;
  const last = rows[0].contratNumero;
  const parts = last.split("-");
  const lastNum = parseInt(parts[parts.length - 1] || "0", 10);
  return `CONT-${year}-${String(lastNum + 1).padStart(3, "0")}`;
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
  if (sessionId === 0) {
    // sessionId=0 means list all programmes
    return db.select().from(programmesSessions).orderBy(desc(programmesSessions.createdAt));
  }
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
      detail: `Formation: ${s.formation ?? "—"}`,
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


// ─── SMTP Config ──────────────────────────────────────────────────────────────

export async function getSmtpConfig(): Promise<SmtpConfig | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(smtpConfig).limit(1);
  return rows[0] || null;
}

export async function upsertSmtpConfig(data: Partial<InsertSmtpConfig>): Promise<SmtpConfig> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(smtpConfig).limit(1);
  if (existing.length === 0) {
    await db.insert(smtpConfig).values(data as InsertSmtpConfig);
  } else {
    await db.update(smtpConfig).set(data).where(eq(smtpConfig.id, existing[0].id));
  }
  const updated = await db.select().from(smtpConfig).limit(1);
  return updated[0];
}

// ─── SMS Config ───────────────────────────────────────────────────────────────

export async function getSmsConfig(): Promise<SmsConfig | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(smsConfig).limit(1);
  return rows[0] || null;
}

export async function upsertSmsConfig(data: Partial<InsertSmsConfig>): Promise<SmsConfig> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(smsConfig).limit(1);
  if (existing.length === 0) {
    await db.insert(smsConfig).values(data as InsertSmsConfig);
  } else {
    await db.update(smsConfig).set(data).where(eq(smsConfig.id, existing[0].id));
  }
  const updated = await db.select().from(smsConfig).limit(1);
  return updated[0];
}

// ─── Gestion Utilisateurs ─────────────────────────────────────────────────────

export async function listAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: users.id, openId: users.openId, name: users.name, email: users.email,
    role: users.role, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn,
    avatar: users.avatar, phone: users.phone, poste: users.poste,
  }).from(users).orderBy(desc(users.createdAt));
}

export async function countUsers(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`count(*)` }).from(users);
  return result[0]?.count || 0;
}

export async function updateUserRole(userId: number, role: "admin" | "user") {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(users).where(eq(users.id, userId));
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return rows[0] || null;
}

export async function updateUserProfile(userId: number, data: { name?: string; phone?: string; poste?: string }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function updateUserAvatar(userId: number, avatarUrl: string | null) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set({ avatar: avatarUrl }).where(eq(users.id, userId));
}

// ─── Préférences Utilisateur ──────────────────────────────────────────────────

export async function getPreferencesUtilisateur(userId: number): Promise<PreferencesUtilisateur | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  return rows[0] || null;
}

export async function upsertPreferencesUtilisateur(userId: number, data: Partial<InsertPreferencesUtilisateur>): Promise<PreferencesUtilisateur> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  if (existing.length === 0) {
    await db.insert(preferencesUtilisateur).values({ ...data, userId } as InsertPreferencesUtilisateur);
  } else {
    await db.update(preferencesUtilisateur).set(data).where(eq(preferencesUtilisateur.userId, userId));
  }
  const updated = await db.select().from(preferencesUtilisateur).where(eq(preferencesUtilisateur.userId, userId)).limit(1);
  return updated[0];
}


// ═══════════════════════════════════════════════════════════════════════════════
// IA MEMORY
// ═══════════════════════════════════════════════════════════════════════════════

export async function listIaMemory() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iaMemory).orderBy(desc(iaMemory.updatedAt));
}

export async function getIaMemoryByCategorie(categorie: IaMemory["categorie"]) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iaMemory).where(eq(iaMemory.categorie, categorie));
}

export async function upsertIaMemory(cle: string, contenu: string, categorie: IaMemory["categorie"] = "autre") {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(iaMemory).where(eq(iaMemory.cle, cle)).limit(1);
  if (existing.length === 0) {
    await db.insert(iaMemory).values({ cle, contenu, categorie });
  } else {
    await db.update(iaMemory).set({ contenu, categorie }).where(eq(iaMemory.cle, cle));
  }
  return db.select().from(iaMemory).where(eq(iaMemory.cle, cle)).limit(1).then(r => r[0]);
}

export async function deleteIaMemory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(iaMemory).where(eq(iaMemory.id, id));
}

// ═══════════════════════════════════════════════════════════════════════════════
// IA CONVERSATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function listIaConversations(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iaConversations)
    .where(eq(iaConversations.userId, userId))
    .orderBy(desc(iaConversations.createdAt))
    .limit(limit);
}

export async function addIaConversation(data: { userId: number; role: "user" | "assistant" | "system"; content: string; metadata?: any }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(iaConversations).values(data as InsertIaConversation);
}

export async function clearIaConversations(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(iaConversations).where(eq(iaConversations.userId, userId));
}

// ─── Flyers Sessions ──────────────────────────────────────────────────────────

export async function updateSessionFlyer(sessionId: number, flyerUrl: string | null): Promise<void> {
  const db = await getDb();
  await db!.update(sessions).set({ flyerUrl }).where(eq(sessions.id, sessionId));
}
export async function getSessionFlyer(sessionId: number): Promise<string | null> {
  const db = await getDb();
  const result = await db!.select({ flyerUrl: sessions.flyerUrl }).from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  return result[0]?.flyerUrl ?? null;
}

// ─── Dossier Links (formulaire prospect en ligne) ─────────────────────────────
export async function createDossierLink(data: InsertProspectDossierLink): Promise<number> {
  const db = await getDb();
  const result = await db!.insert(prospectDossierLinks).values(data);
  return result[0].insertId;
}

export async function getDossierLinkByToken(token: string): Promise<ProspectDossierLink | null> {
  const db = await getDb();
  const rows = await db!.select().from(prospectDossierLinks).where(eq(prospectDossierLinks.token, token)).limit(1);
  return rows[0] ?? null;
}

export async function getDossierLinksByProspect(prospectId: number): Promise<ProspectDossierLink[]> {
  const db = await getDb();
  return db!.select().from(prospectDossierLinks).where(eq(prospectDossierLinks.prospectId, prospectId)).orderBy(desc(prospectDossierLinks.createdAt));
}

export async function markDossierCompleted(dossierId: number): Promise<void> {
  const db = await getDb();
  await db!.update(prospectDossierLinks).set({ completedAt: new Date() }).where(eq(prospectDossierLinks.id, dossierId));
}

// ─── Prospect Documents (pièces jointes uploadées par le prospect) ────────────
export async function addProspectDocument(data: InsertProspectDocument): Promise<number> {
  const db = await getDb();
  const result = await db!.insert(prospectDocuments).values(data);
  return result[0].insertId;
}

export async function getProspectDocuments(dossierId: number): Promise<ProspectDocument[]> {
  const db = await getDb();
  return db!.select().from(prospectDocuments).where(eq(prospectDocuments.dossierId, dossierId)).orderBy(prospectDocuments.createdAt);
}

export async function getDocumentsByProspect(prospectId: number): Promise<ProspectDocument[]> {
  const db = await getDb();
  return db!.select().from(prospectDocuments).where(eq(prospectDocuments.prospectId, prospectId)).orderBy(desc(prospectDocuments.createdAt));
}


// ─── Document Templates Qualiopi ─────────────────────────────────────────────

export async function listDocumentTemplates(bloc?: "inscription" | "intermediaire" | "final"): Promise<DocumentTemplate[]> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  if (bloc) {
    return db.select().from(documentTemplates).where(eq(documentTemplates.bloc, bloc)).orderBy(documentTemplates.ordre);
  }
  return db.select().from(documentTemplates).orderBy(documentTemplates.bloc, documentTemplates.ordre);
}

export async function getDocumentTemplate(id: number): Promise<DocumentTemplate | null> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const rows = await db.select().from(documentTemplates).where(eq(documentTemplates.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getDocumentTemplateBySlug(slug: string): Promise<DocumentTemplate | null> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const rows = await db.select().from(documentTemplates).where(eq(documentTemplates.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function createDocumentTemplate(data: InsertDocumentTemplate): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(documentTemplates).values(data);
  return result[0].insertId;
}

export async function updateDocumentTemplate(id: number, data: Partial<InsertDocumentTemplate>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(documentTemplates).set(data).where(eq(documentTemplates.id, id));
}

export async function deleteDocumentTemplate(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(documentTemplates).where(eq(documentTemplates.id, id));
}

// ─── Documents générés (Qualiopi) ────────────────────────────────────────────

export async function listGeneratedDocuments(filters?: {
  stagiaireId?: number;
  sessionId?: number;
  bloc?: "inscription" | "intermediaire" | "final";
  type?: string;
}): Promise<DbDocument[]> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const conditions: any[] = [];
  if (filters?.stagiaireId) conditions.push(eq(documents.stagiaireId, filters.stagiaireId));
  if (filters?.sessionId) conditions.push(eq(documents.sessionId, filters.sessionId));
  if (filters?.bloc) conditions.push(eq(documents.bloc, filters.bloc));
  if (conditions.length > 0) {
    return db.select().from(documents).where(and(...conditions)).orderBy(desc(documents.createdAt));
  }
  return db.select().from(documents).orderBy(desc(documents.createdAt));
}

export async function createGeneratedDocument(data: InsertDocument): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(documents).values(data);
  return result[0].insertId;
}

export async function deleteGeneratedDocument(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(documents).where(eq(documents.id, id));
}

export async function getGeneratedDocument(id: number): Promise<DbDocument | null> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const rows = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  return rows[0] ?? null;
}


// ─── Relance History ────────────────────────────────────────────────────────

export async function addRelance(data: Omit<InsertRelanceHistory, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) return { id: 0 };
  const [result] = await db.insert(relanceHistory).values(data);
  // Also increment nbRelances on the prospect
  await db.update(prospects)
    .set({ nbRelances: sql`nbRelances + 1`, relance: "Fait" })
    .where(eq(prospects.id, data.prospectId));
  return { id: result.insertId };
}

export async function listRelancesByProspect(prospectId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(relanceHistory)
    .where(eq(relanceHistory.prospectId, prospectId))
    .orderBy(desc(relanceHistory.createdAt));
}

export async function getRelancesAujourdhui() {
  const db = await getDb();
  if (!db) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return db.select().from(relanceHistory)
    .where(and(
      gte(relanceHistory.createdAt, today),
      lt(relanceHistory.createdAt, tomorrow),
    ));
}


// ─── Activity Log (Journal d'activité) ──────────────────────────────────────

export async function addActivityLog(data: Omit<InsertActivityLog, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(activityLog).values(data);
  } catch (e) {
    console.warn("[ActivityLog] Failed to log activity:", e);
  }
}

export async function listActivityLogs(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activityLog)
    .orderBy(desc(activityLog.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function countActivityLogs() {
  const db = await getDb();
  if (!db) return 0;
  const [row] = await db.select({ count: sql<number>`count(*)` }).from(activityLog);
  return row?.count ?? 0;
}

export async function listActivityLogsByModule(module: string, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activityLog)
    .where(eq(activityLog.module, module))
    .orderBy(desc(activityLog.createdAt))
    .limit(limit);
}

// ─── RDV Notifications (rappels automatiques) ───────────────────────────────

export async function createRdvNotification(data: InsertRdvNotification) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(rdvNotifications).values(data).$returningId();
  return result;
}

export async function getRdvNotificationByRelanceId(relanceId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(rdvNotifications).where(eq(rdvNotifications.relanceId, relanceId)).limit(1);
  return rows[0] ?? null;
}

export async function getPendingRdvNotifications() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select().from(rdvNotifications)
    .where(and(
      eq(rdvNotifications.status, "pending"),
      lte(rdvNotifications.scheduledFor, now)
    ))
    .orderBy(rdvNotifications.scheduledFor);
}

export async function updateRdvNotificationStatus(id: number, status: string, errorMessage?: string) {
  const db = await getDb();
  if (!db) return;
  const updateData: Record<string, unknown> = { status };
  if (status === "sent") updateData.sentAt = new Date();
  if (errorMessage) updateData.errorMessage = errorMessage;
  await db.update(rdvNotifications).set(updateData).where(eq(rdvNotifications.id, id));
}

export async function getNotificationsForProspect(prospectId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(rdvNotifications)
    .where(eq(rdvNotifications.prospectId, prospectId))
    .orderBy(desc(rdvNotifications.createdAt));
}

export async function getUpcomingRdvWithoutNotification() {
  const db = await getDb();
  if (!db) return [];
  // Find relances with motif "rdv_prevu" that don't have a notification yet
  // and whose date is in the future
  const allRdvRelances = await db.select().from(relanceHistory)
    .where(eq(relanceHistory.motif, "rdv_prevu"));
  
  const existingNotifRelanceIds = (await db.select({ relanceId: rdvNotifications.relanceId }).from(rdvNotifications))
    .map(n => n.relanceId);
  
  return allRdvRelances.filter(r => !existingNotifRelanceIds.includes(r.id));
}

// ─── Auth locale ─────────────────────────────────────────────────────────────

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return rows[0] || null;
}

export async function createLocalUser(data: {
  name: string;
  email: string;
  passwordHash: string;
  role?: "admin" | "user";
  phone?: string;
  poste?: string;
}) {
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
    lastSignedIn: new Date(),
  });
  return getUserByEmail(data.email);
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

export async function updateUserFull(userId: number, data: {
  name?: string;
  email?: string;
  phone?: string;
  poste?: string;
  role?: "admin" | "user";
  passwordHash?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const updateData: Record<string, any> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.poste !== undefined) updateData.poste = data.poste;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.passwordHash !== undefined) updateData.passwordHash = data.passwordHash;
  if (Object.keys(updateData).length > 0) {
    await db.update(users).set(updateData).where(eq(users.id, userId));
  }
}

// ─── RDV Stagiaires ────────────────────────────────────────────────────────

export async function listRdvByStagiaire(stagiaireId: number): Promise<RdvStagiaire[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(rdvStagiaires).where(eq(rdvStagiaires.stagiaireId, stagiaireId)).orderBy(rdvStagiaires.date);
}

export async function createRdvStagiaire(data: InsertRdvStagiaire): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(rdvStagiaires).values(data);
  return (result as any).insertId;
}

export async function updateRdvStagiaire(id: number, data: Partial<InsertRdvStagiaire>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(rdvStagiaires).set(data).where(eq(rdvStagiaires.id, id));
}

export async function deleteRdvStagiaire(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(rdvStagiaires).where(eq(rdvStagiaires.id, id));
}

export async function listRdvStagiairesWeek(startDate: string, endDate: string): Promise<(RdvStagiaire & { stagiaireNom: string; stagiairePrenom: string | null })[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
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
      stagiairePrenom: stagiaires.prenom,
    })
    .from(rdvStagiaires)
    .leftJoin(stagiaires, eq(rdvStagiaires.stagiaireId, stagiaires.id))
    .where(and(gte(rdvStagiaires.date, startDate), lte(rdvStagiaires.date, endDate)));
  return rows as any;
}

export async function getTopFormations(period: "day" | "week" | "month" = "month") {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  let periodStart: Date;
  if (period === "day") {
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  } else if (period === "week") {
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
  } else {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  }
  const rows = await db
    .select({
      typeFormation: sessions.typeFormation,
      createdAt: inscriptionsSessions.createdAt,
    })
    .from(inscriptionsSessions)
    .innerJoin(sessions, eq(inscriptionsSessions.sessionId, sessions.id))
    .where(gte(inscriptionsSessions.createdAt, periodStart));
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const formations = (row.typeFormation ?? "").split(",").map((f: string) => f.trim()).filter(Boolean);
    for (const f of formations) {
      counts[f] = (counts[f] ?? 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([formation, count]) => ({ formation, count }));
}


// Inscriptions globales

export async function listAllInscriptions(filters?: {
  formation?: string;
  sessionId?: number;
  financement?: string;
  statut?: string;
  statutCMA?: string;
}) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: inscriptionsSessions.id,
      sessionId: inscriptionsSessions.sessionId,
      stagiaireId: inscriptionsSessions.stagiaireId,
      creneau: inscriptionsSessions.creneau,
      zone: inscriptionsSessions.zone,
      financement: inscriptionsSessions.financement,
      present: inscriptionsSessions.present,
      statutPresence: inscriptionsSessions.statutPresence,
      statut: inscriptionsSessions.statut,
      montantTotal: inscriptionsSessions.montantTotal,
      montantPaye: inscriptionsSessions.montantPaye,
      notes: inscriptionsSessions.notes,
      createdAt: inscriptionsSessions.createdAt,
      statutFinancement: inscriptionsSessions.statutFinancement,
      statutCMA: inscriptionsSessions.statutCMA,
      numeroCMA: inscriptionsSessions.numeroCMA,
      datePaiementCMA: inscriptionsSessions.datePaiementCMA,
      dateEnvoiCMA: inscriptionsSessions.dateEnvoiCMA,
      dateValidationCMA: inscriptionsSessions.dateValidationCMA,
      statutDossier: inscriptionsSessions.statutDossier,
      stagiaireNom: stagiaires.nom,
      stagiairePrenom: stagiaires.prenom,
      stagiairePhone: stagiaires.phone,
      stagiaireEmail: stagiaires.email,
      sessionTitre: sessions.titre,
      sessionTypeFormation: sessions.typeFormation,
      sessionDateDebut: sessions.dateDebut,
      sessionDateFin: sessions.dateFin,
    })
    .from(inscriptionsSessions)
    .innerJoin(stagiaires, eq(inscriptionsSessions.stagiaireId, stagiaires.id))
    .innerJoin(sessions, eq(inscriptionsSessions.sessionId, sessions.id))
    .orderBy(desc(inscriptionsSessions.createdAt));

  let result = rows;
  if (filters?.sessionId) result = result.filter(r => r.sessionId === filters.sessionId);
  if (filters?.financement) result = result.filter(r => r.financement === filters.financement);
  if (filters?.statut) result = result.filter(r => r.statut === filters.statut);
  if (filters?.statutCMA) result = result.filter(r => r.statutCMA === filters.statutCMA);
  return result;
}

export async function getSessionKpi(sessionId: number) {
  const db = await getDb();
  if (!db) return { nbInscrits: 0, financementsValides: 0, dossiersComplets: 0, paiementsManquants: 0 };
  const rows = await db
    .select({
      statutFinancement: inscriptionsSessions.statutFinancement,
      statutDossier: inscriptionsSessions.statutDossier,
      statut: inscriptionsSessions.statut,
      montantTotal: inscriptionsSessions.montantTotal,
      montantPaye: inscriptionsSessions.montantPaye,
    })
    .from(inscriptionsSessions)
    .where(eq(inscriptionsSessions.sessionId, sessionId));

  const nbInscrits = rows.length;
  const financementsValides = rows.filter(r => r.statutFinancement === "valide").length;
  const dossiersComplets = rows.filter(r => r.statutDossier === "complet").length;
  const paiementsManquants = rows.filter(r => Number(r.montantTotal ?? 0) > 0 && Number(r.montantPaye ?? 0) < Number(r.montantTotal ?? 0)).length;
  return { nbInscrits, financementsValides, dossiersComplets, paiementsManquants };
}

// ─── Relances Stagiaires ──────────────────────────────────────────────────────

export async function insertRelanceStagiaire(data: InsertRelanceStagiaire): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(relancesStagiaires).values(data);
  return { id: Number(result[0].insertId) };
}

export async function listRelancesByStagiaire(stagiaireId: number): Promise<RelanceStagiaire[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select()
    .from(relancesStagiaires)
    .where(eq(relancesStagiaires.stagiaireId, stagiaireId))
    .orderBy(desc(relancesStagiaires.createdAt));
}
