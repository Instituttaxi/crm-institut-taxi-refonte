// ─── Source de vérité unique : types de financement Institut Taxi ─────────────
// Architecture validée — 7 types officiels
// Utilisée par TOUS les formulaires, filtres, tableaux et badges du CRM.

export const TYPES_FINANCEMENT = [
  "CPF",
  "ALMA",
  "France Travail",
  "CB",
  "Virement",
  "Espèces",
  "Chèque",
] as const;

export type TypeFinancement = typeof TYPES_FINANCEMENT[number];

/** Alias pour compatibilité ascendante */
export const FINANCEMENTS_ALL = TYPES_FINANCEMENT;
export type Financement = TypeFinancement;

/** Retourne la liste officielle des financements (unifiée) */
export function getFinancementsByTypeSession(_typeSession?: string | null): readonly string[] {
  return TYPES_FINANCEMENT;
}

/** Retourne true si le type de financement est CPF (dossier CPF requis) */
export function isCPF(financement: string): boolean {
  return financement === "CPF";
}

/** Retourne true si le financement est France Travail (ex-Pôle Emploi) */
export function isFranceTravail(financement: string): boolean {
  return financement === "France Travail";
}

/** Retourne true si le financement est ALMA (financement en plusieurs fois) */
export function isALMA(financement: string): boolean {
  return financement === "ALMA";
}

/** Retourne true si le financement est un paiement direct (CB, Virement, Espèces, Chèque) */
export function isPaiementDirect(financement: string): boolean {
  return ["CB", "Virement", "Espèces", "Chèque"].includes(financement);
}

/** Couleur badge pour chaque type de financement */
export const FINANCEMENT_COLORS: Record<string, string> = {
  "CPF":           "bg-blue-100 text-blue-800",
  "ALMA":          "bg-purple-100 text-purple-800",
  "France Travail":"bg-orange-100 text-orange-800",
  "CB":            "bg-green-100 text-green-800",
  "Virement":      "bg-teal-100 text-teal-800",
  "Espèces":       "bg-yellow-100 text-yellow-800",
  "Chèque":        "bg-gray-100 text-gray-800",
};

/** Champs CPF requis pour un financement CPF */
export const CPF_FIELDS = [
  "numeroDossierCPF",
  "dateEntreeFormation",
  "dateSortieFormation",
  "notifEntreeCPF",
  "notifSortieCPF",
] as const;
