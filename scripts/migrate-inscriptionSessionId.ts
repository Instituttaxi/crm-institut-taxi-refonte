import { and, eq, isNull, isNotNull } from "drizzle-orm";
import { getDb, findInscriptionForStagiaireAndSession } from "../server/db";
import {
  documents,
  factures,
  paiementsStagiaires,
  creneauxPratiques,
  sousFichesStagiaires,
} from "../drizzle/schema";

async function migrateDocuments() {
  const db = await getDb();
  if (!db) {
    console.warn("[migrate] DB not available, skipping documents");
    return;
  }

  const toUpdate = await db
    .select({
      id: documents.id,
      stagiaireId: documents.stagiaireId,
      sessionId: documents.sessionId,
    })
    .from(documents)
    .where(
      and(
        isNull(documents.inscriptionSessionId),
        isNotNull(documents.stagiaireId),
        isNotNull(documents.sessionId),
      ),
    );

  let updated = 0;

  for (const row of toUpdate) {
    if (!row.stagiaireId || !row.sessionId) continue;
    const inscription = await findInscriptionForStagiaireAndSession(
      row.stagiaireId,
      row.sessionId,
    );
    if (inscription) {
      await db
        .update(documents)
        .set({ inscriptionSessionId: inscription.id })
        .where(eq(documents.id, row.id));
      updated++;
    }
  }

  console.log(`[migrate] documents: ${updated} lignes mises à jour`);
}

async function migrateSousFiches() {
  const db = await getDb();
  if (!db) {
    console.warn("[migrate] DB not available, skipping sous_fiches_stagiaires");
    return;
  }

  const toUpdate = await db
    .select({
      id: sousFichesStagiaires.id,
      stagiaireId: sousFichesStagiaires.stagiaireId,
      sessionId: sousFichesStagiaires.sessionId,
    })
    .from(sousFichesStagiaires)
    .where(
      and(
        isNull(sousFichesStagiaires.inscriptionSessionId),
        isNotNull(sousFichesStagiaires.stagiaireId),
        isNotNull(sousFichesStagiaires.sessionId),
      ),
    );

  let updated = 0;

  for (const row of toUpdate) {
    if (!row.stagiaireId || !row.sessionId) continue;
    const inscription = await findInscriptionForStagiaireAndSession(
      row.stagiaireId,
      row.sessionId,
    );
    if (inscription) {
      await db
        .update(sousFichesStagiaires)
        .set({ inscriptionSessionId: inscription.id })
        .where(eq(sousFichesStagiaires.id, row.id));
      updated++;
    }
  }

  console.log(`[migrate] sous_fiches_stagiaires: ${updated} lignes mises à jour`);
}

async function migrateFactures() {
  // La table factures ne contient pas de sessionId aujourd'hui.
  // On ne peut donc pas déduire de manière fiable une inscription.
  console.log(
    "[migrate] factures: aucune migration automatique possible (sessionId absent), 0 ligne mise à jour",
  );
}

async function migratePaiements() {
  // La table paiements_stagiaires ne contient pas de sessionId aujourd'hui.
  // On ne peut donc pas déduire de manière fiable une inscription.
  console.log(
    "[migrate] paiements_stagiaires: aucune migration automatique possible (sessionId absent), 0 ligne mise à jour",
  );
}

async function migrateCreneauxPratiques() {
  // La table creneaux_pratiques ne contient pas de sessionId aujourd'hui.
  // On ne peut donc pas déduire de manière fiable une inscription.
  console.log(
    "[migrate] creneaux_pratiques: aucune migration automatique possible (sessionId absent), 0 ligne mise à jour",
  );
}

async function main() {
  console.log("[migrate] Début migration inscriptionSessionId");
  await migrateDocuments();
  await migrateSousFiches();
  await migrateFactures();
  await migratePaiements();
  await migrateCreneauxPratiques();
  console.log("[migrate] Fin migration inscriptionSessionId");
}

// Exécution directe via `node scripts/migrate-inscriptionSessionId.ts` (avec transpilation TS appropriée)
main().catch((err) => {
  console.error("[migrate] Erreur pendant la migration inscriptionSessionId:", err);
  process.exit(1);
});

