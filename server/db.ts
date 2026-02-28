import { eq, desc, like, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  prospects, InsertProspect, Prospect,
  stagiaires, InsertStagiaire, Stagiaire,
  paiementsStagiaires, InsertPaiementStagiaire,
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
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return db.select().from(prospects)
      .where(or(like(prospects.nom, term), like(prospects.prenom, term), like(prospects.phone, term), like(prospects.email, term)))
      .orderBy(desc(prospects.createdAt));
  }
  return db.select().from(prospects).orderBy(desc(prospects.createdAt));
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
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return db.select().from(stagiaires)
      .where(or(like(stagiaires.nom, term), like(stagiaires.prenom, term), like(stagiaires.phone, term), like(stagiaires.email, term)))
      .orderBy(desc(stagiaires.createdAt));
  }
  return db.select().from(stagiaires).orderBy(desc(stagiaires.createdAt));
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
