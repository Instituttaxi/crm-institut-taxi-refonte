// ─── Source de vérité : Documents par type de session et par étape ────────────
//
// Logique métier :
//   - Chaque type de session (preparation / fco_taxi / fco_vtc / mobilite_75 / mobilite_92)
//     possède une liste de documents organisée en 3 étapes :
//       • "avant"   → Documents à remettre AVANT le début de la formation
//       • "pendant" → Documents à utiliser PENDANT la formation
//       • "apres"   → Documents à remettre APRÈS la formation (attestations, certificats)
//
// L'étape courante est déterminée automatiquement à partir des dates de la session :
//   - avant   : aujourd'hui < dateDebut
//   - pendant : dateDebut <= aujourd'hui <= dateFin
//   - apres   : aujourd'hui > dateFin

export type EtapeFormation = "avant" | "pendant" | "apres";

export interface DocInfo {
  type: string;          // correspond à QualiopiDocType
  label: string;         // libellé affiché
  needsStagiaire: boolean; // true = document individuel par stagiaire
  prioritaire?: boolean; // true = mis en avant (badge "Prioritaire")
  description?: string;  // info contextuelle affichée dans le panneau
}

export interface DocumentsParEtape {
  avant: DocInfo[];
  pendant: DocInfo[];
  apres: DocInfo[];
}

// ─── Préparation au permis taxi / VTC ────────────────────────────────────────
const DOCS_PREPARATION: DocumentsParEtape = {
  avant: [
    { type: "bulletin_inscription",  label: "Bulletin d'inscription",         needsStagiaire: true,  prioritaire: true, description: "À faire signer dès l'inscription" },
    { type: "convention",            label: "Convention de formation",         needsStagiaire: true,  prioritaire: true, description: "Obligatoire Qualiopi" },
    { type: "contrat",               label: "Contrat de formation",            needsStagiaire: true,  description: "Pour les financements CPF / ALMA" },
    { type: "convocation",           label: "Convocation à la formation",      needsStagiaire: true,  prioritaire: true, description: "À envoyer 1 semaine avant le démarrage" },
    { type: "reglement_interieur",   label: "Règlement intérieur",             needsStagiaire: false, description: "Document de session (1 exemplaire)" },
    { type: "programme",             label: "Programme de formation",          needsStagiaire: false, description: "Document de session" },
    { type: "livret_accueil",        label: "Livret d'accueil",                needsStagiaire: false, description: "Document de session" },
    { type: "attestation_entree",    label: "Attestation d'entrée en formation", needsStagiaire: true, prioritaire: true, description: "Obligatoire CPF — à faire signer le 1er jour" },
  ],
  pendant: [
    { type: "evaluation",            label: "Évaluation intermédiaire",        needsStagiaire: true,  description: "À mi-parcours de la formation" },
    { type: "attestation_assiduite", label: "Attestation d'assiduité",         needsStagiaire: true,  description: "En cas d'absence justifiée" },
  ],
  apres: [
    { type: "attestation",           label: "Attestation de fin de formation", needsStagiaire: true,  prioritaire: true, description: "À remettre à chaque stagiaire à l'issue" },
    { type: "attestation_competences", label: "Attestation de compétences",    needsStagiaire: true,  description: "Complément de l'attestation de fin" },
    { type: "certificat_realisation",  label: "Certificat de réalisation",     needsStagiaire: true,  prioritaire: true, description: "Obligatoire Qualiopi" },
    { type: "questionnaire_satisfaction", label: "Questionnaire de satisfaction", needsStagiaire: true, description: "Obligatoire Qualiopi" },
    { type: "bilan_pedagogique",     label: "Bilan pédagogique",               needsStagiaire: false, description: "Document de session — synthèse globale" },
  ],
};

// ─── FCO Taxi ─────────────────────────────────────────────────────────────────
const DOCS_FCO_TAXI: DocumentsParEtape = {
  avant: [
    { type: "convocation_fco",       label: "Convocation FCO",                 needsStagiaire: true,  prioritaire: true, description: "À envoyer avant la session FCO" },
    { type: "attestation_entree_fco", label: "Attestation d'entrée FCO",       needsStagiaire: true,  prioritaire: true, description: "À faire signer le 1er jour" },
  ],
  pendant: [
    { type: "emargement_fco",        label: "Feuille d'émargement FCO",        needsStagiaire: false, description: "Feuille collective par demi-journée" },
  ],
  apres: [
    { type: "attestation_fin_fco",   label: "Attestation de fin FCO",          needsStagiaire: true,  prioritaire: true, description: "À remettre à l'issue de la formation" },
    { type: "attestation_fco_taxi",  label: "Attestation réglementaire FCO TAXI", needsStagiaire: true, prioritaire: true, description: "Document réglementaire obligatoire" },
    { type: "certificat_realisation", label: "Certificat de réalisation",      needsStagiaire: true,  description: "Obligatoire Qualiopi" },
    { type: "questionnaire_satisfaction", label: "Questionnaire de satisfaction", needsStagiaire: true, description: "Obligatoire Qualiopi" },
  ],
};

// ─── FCO VTC ──────────────────────────────────────────────────────────────────
const DOCS_FCO_VTC: DocumentsParEtape = {
  avant: [
    { type: "convocation_fco",       label: "Convocation FCO",                 needsStagiaire: true,  prioritaire: true, description: "À envoyer avant la session FCO" },
    { type: "attestation_entree_fco", label: "Attestation d'entrée FCO",       needsStagiaire: true,  prioritaire: true, description: "À faire signer le 1er jour" },
  ],
  pendant: [
    { type: "emargement_fco",        label: "Feuille d'émargement FCO",        needsStagiaire: false, description: "Feuille collective par demi-journée" },
  ],
  apres: [
    { type: "attestation_fin_fco",   label: "Attestation de fin FCO",          needsStagiaire: true,  prioritaire: true, description: "À remettre à l'issue de la formation" },
    { type: "attestation_fco_vtc",   label: "Attestation réglementaire FCO VTC", needsStagiaire: true, prioritaire: true, description: "Document réglementaire obligatoire" },
    { type: "certificat_realisation", label: "Certificat de réalisation",      needsStagiaire: true,  description: "Obligatoire Qualiopi" },
    { type: "questionnaire_satisfaction", label: "Questionnaire de satisfaction", needsStagiaire: true, description: "Obligatoire Qualiopi" },
  ],
};

// ─── Mobilité 75 ──────────────────────────────────────────────────────────────
const DOCS_MOBILITE_75: DocumentsParEtape = {
  avant: [
    { type: "convocation_fco",       label: "Convocation Mobilité",            needsStagiaire: true,  prioritaire: true, description: "À envoyer avant la session" },
    { type: "attestation_entree_fco", label: "Attestation d'entrée",           needsStagiaire: true,  prioritaire: true, description: "À faire signer le 1er jour" },
  ],
  pendant: [
    { type: "emargement_fco",        label: "Feuille d'émargement",            needsStagiaire: false, description: "Feuille collective par demi-journée" },
  ],
  apres: [
    { type: "attestation_fin_fco",   label: "Attestation de fin",              needsStagiaire: true,  prioritaire: true, description: "À remettre à l'issue" },
    { type: "attestation_mobilite_75", label: "Attestation réglementaire Mobilité 75", needsStagiaire: true, prioritaire: true, description: "Document réglementaire obligatoire" },
    { type: "certificat_realisation", label: "Certificat de réalisation",      needsStagiaire: true,  description: "Obligatoire Qualiopi" },
    { type: "questionnaire_satisfaction", label: "Questionnaire de satisfaction", needsStagiaire: true, description: "Obligatoire Qualiopi" },
  ],
};

// ─── Mobilité 92 ──────────────────────────────────────────────────────────────
const DOCS_MOBILITE_92: DocumentsParEtape = {
  avant: [
    { type: "convocation_fco",       label: "Convocation Mobilité",            needsStagiaire: true,  prioritaire: true, description: "À envoyer avant la session" },
    { type: "attestation_entree_fco", label: "Attestation d'entrée",           needsStagiaire: true,  prioritaire: true, description: "À faire signer le 1er jour" },
  ],
  pendant: [
    { type: "emargement_fco",        label: "Feuille d'émargement",            needsStagiaire: false, description: "Feuille collective par demi-journée" },
  ],
  apres: [
    { type: "attestation_fin_fco",   label: "Attestation de fin",              needsStagiaire: true,  prioritaire: true, description: "À remettre à l'issue" },
    { type: "attestation_mobilite_92", label: "Attestation réglementaire Mobilité 92", needsStagiaire: true, prioritaire: true, description: "Document réglementaire obligatoire" },
    { type: "certificat_realisation", label: "Certificat de réalisation",      needsStagiaire: true,  description: "Obligatoire Qualiopi" },
    { type: "questionnaire_satisfaction", label: "Questionnaire de satisfaction", needsStagiaire: true, description: "Obligatoire Qualiopi" },
  ],
};

// ─── Mapping typeSession → documents ─────────────────────────────────────────
const DOCS_PAR_TYPE_SESSION: Record<string, DocumentsParEtape> = {
  preparation:  DOCS_PREPARATION,
  fco_taxi:     DOCS_FCO_TAXI,
  fco_vtc:      DOCS_FCO_VTC,
  mobilite_75:  DOCS_MOBILITE_75,
  mobilite_92:  DOCS_MOBILITE_92,
  // Alias courants
  "FCO TAXI":   DOCS_FCO_TAXI,
  "FCO VTC":    DOCS_FCO_VTC,
  "Mobilité 75": DOCS_MOBILITE_75,
  "Mobilité 92": DOCS_MOBILITE_92,
};

/** Retourne la liste de documents pour un type de session donné */
export function getDocumentsParTypeSession(typeSession: string | null | undefined): DocumentsParEtape {
  if (!typeSession) return DOCS_PREPARATION;
  return DOCS_PAR_TYPE_SESSION[typeSession] ?? DOCS_PREPARATION;
}

/** Détermine l'étape courante en fonction des dates de la session */
export function getEtapeCourante(dateDebut: string | null | undefined, dateFin: string | null | undefined): EtapeFormation {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  if (!dateDebut) return "avant";

  const debut = new Date(dateDebut);
  debut.setHours(0, 0, 0, 0);

  if (now < debut) return "avant";

  if (dateFin) {
    const fin = new Date(dateFin);
    fin.setHours(23, 59, 59, 999);
    if (now <= fin) return "pendant";
  }

  return "apres";
}

/** Retourne tous les documents de toutes les étapes (pour affichage complet) */
export function getAllDocuments(typeSession: string | null | undefined): DocInfo[] {
  const docs = getDocumentsParTypeSession(typeSession);
  return [...docs.avant, ...docs.pendant, ...docs.apres];
}

/** Retourne les documents de l'étape courante */
export function getDocumentsCourants(
  typeSession: string | null | undefined,
  dateDebut: string | null | undefined,
  dateFin: string | null | undefined,
): { etape: EtapeFormation; docs: DocInfo[] } {
  const etape = getEtapeCourante(dateDebut, dateFin);
  const docs = getDocumentsParTypeSession(typeSession);
  return { etape, docs: docs[etape] };
}

/** Label lisible pour une étape */
export const ETAPE_LABELS: Record<EtapeFormation, { label: string; color: string; bg: string; icon: string }> = {
  avant:   { label: "Avant la formation",   color: "oklch(0.40 0.15 240)", bg: "oklch(0.94 0.05 240)", icon: "📋" },
  pendant: { label: "En cours de formation", color: "oklch(0.40 0.15 145)", bg: "oklch(0.94 0.05 145)", icon: "📝" },
  apres:   { label: "Après la formation",    color: "oklch(0.40 0.15 85)",  bg: "oklch(0.94 0.05 85)",  icon: "🎓" },
};
