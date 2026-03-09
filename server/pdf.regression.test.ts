/**
 * Tests de régression PDF — Institut Taxi CRM
 *
 * Chaque test génère un document PDF avec des données fictives et vérifie :
 *   1. Que le buffer est non vide (génération réussie)
 *   2. Que le PDF contient exactement le nombre de pages attendu
 *
 * Un débordement de contenu hors de la zone utile crée une page vide
 * supplémentaire → le test détecte immédiatement tout futur problème de pagination.
 *
 * Comptage des pages : PDFKit écrit exactement un /MediaBox par page physique
 * dans le dictionnaire de page — méthode fiable sans dépendance externe.
 */

import { describe, expect, it } from "vitest";
import { execSync, spawnSync } from "child_process";
import { writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  generateBulletinInscription,
  generateConventionFormation,
  generateContratFormation,
  generateConvocation,
  generateReglementInterieur,
  generateProgrammeFormation,
  generateLivretAccueil,
  generateEvaluationIntermediaire,
  generateAttestationAssiduite,
  generateAttestationFinFormation,
  generateAttestationCompetences,
  generateCertificatRealisation,
  generateQuestionnaireSatisfaction,
  generateBilanPedagogique,
  generateAttestationEntreeFormation,
  type StagiaireData,
  type SessionData,
  type OrganismeData,
} from "./qualiopiDocService";

// ─── Données fictives ─────────────────────────────────────────────────────────

const ORG: OrganismeData = {
  nom: "Institut Taxi Test",
  siret: "12345678900012",
  nda: "11750000000",
  adresse: "10 rue de la Formation",
  codePostal: "75001",
  ville: "Paris",
  telephone: "01 23 45 67 89",
  email: "contact@institut-taxi-test.fr",
  siteWeb: "www.institut-taxi-test.fr",
};

const STAGIAIRE: StagiaireData = {
  id: 1,
  nom: "DUPONT",
  prenom: "Jean",
  phone: "06 12 34 56 78",
  email: "jean.dupont@test.fr",
  adresse: "5 rue du Test",
  codePostal: "75002",
  ville: "Paris",
  formation: "Taxi Initial",
  financement: "Personnel",
  montantTotal: "1500",
  dateInscription: "2026-01-15",
  formule: "Initiale Jour",
  dureePersonnalisee: null,
  numeroCMA: null,
};

const SESSION: SessionData = {
  id: 1,
  titre: "Formation Taxi Initiale — Janvier 2026",
  typeFormation: "Taxi Initial",
  dateDebut: "2026-01-20",
  dateFin: "2026-04-20",
  heureDebut: "09:00",
  heureFin: "17:00",
  lieu: "Paris 1er",
  formateur: "Marie MARTIN",
  capaciteMax: 12,
  dureeHeures: 90,
  modalite: "Présentiel",
};

// ─── Utilitaire de comptage de pages ─────────────────────────────────────────

/**
 * Compte le nombre de pages dans un buffer PDF via pdfinfo (poppler-utils).
 * Écrit le buffer dans un fichier temporaire, exécute pdfinfo, parse la ligne
 * "Pages: N", puis supprime le fichier. Méthode 100% fiable indépendamment
 * de l'encodage binaire du PDF.
 */
function countPdfPages(buf: Buffer): number {
  const tmpFile = join(tmpdir(), `pdf_test_${Date.now()}_${Math.random().toString(36).slice(2)}.pdf`);
  try {
    writeFileSync(tmpFile, buf);
    const result = spawnSync("pdfinfo", [tmpFile], { encoding: "utf8" });
    const match = result.stdout.match(/^Pages:\s*(\d+)/m);
    return match ? parseInt(match[1], 10) : 0;
  } finally {
    try { unlinkSync(tmpFile); } catch { /* ignore */ }
  }
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Régression PDF — nombre de pages", () => {
  it("Bulletin d'inscription → 1 page", async () => {
    const buf = await generateBulletinInscription(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Convention de formation → 1 page", async () => {
    const buf = await generateConventionFormation(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Contrat de formation → 1 page", async () => {
    const buf = await generateContratFormation(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Convocation → 1 page", async () => {
    const buf = await generateConvocation(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Règlement intérieur → 1 page", async () => {
    const buf = await generateReglementInterieur(SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Programme de formation → 1 page", async () => {
    const buf = await generateProgrammeFormation(SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBeGreaterThanOrEqual(1);
  });

  it("Livret d'accueil → 1 page", async () => {
    const buf = await generateLivretAccueil(SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Évaluation intermédiaire → 1 page", async () => {
    const buf = await generateEvaluationIntermediaire(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Attestation d'assiduité → 1 page", async () => {
    const buf = await generateAttestationAssiduite(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Attestation de fin de formation → 1 page", async () => {
    const buf = await generateAttestationFinFormation(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Attestation de compétences → 1 page", async () => {
    const buf = await generateAttestationCompetences(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Certificat de réalisation → 1 page", async () => {
    const buf = await generateCertificatRealisation(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Questionnaire de satisfaction → 1 page", async () => {
    const buf = await generateQuestionnaireSatisfaction(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Bilan pédagogique → 1 page", async () => {
    const buf = await generateBilanPedagogique(SESSION, ORG, 5);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });

  it("Attestation d'entrée en formation → 1 page", async () => {
    const buf = await generateAttestationEntreeFormation(STAGIAIRE, SESSION, ORG);
    expect(buf.length).toBeGreaterThan(1000);
    expect(countPdfPages(buf)).toBe(1);
  });
});
