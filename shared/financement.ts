// ─── Liste officielle des financements ───────────────────────────────────────
// Architecture : Prospect → Inscription → Session → Stagiaire
// Source unique de vérité pour tous les formulaires, filtres et tableaux du CRM.

/** Liste officielle des financements (toutes formations confondues) */
export const FINANCEMENTS_ALL = [
  "Personnel",
  "CPF",
  "France Travail",
  "Entreprise",
  "Autre financement",
] as const;

export type Financement = typeof FINANCEMENTS_ALL[number];

/** Alias pour compatibilité */
export const FINANCEMENTS_PREPARATION = FINANCEMENTS_ALL;
export const FINANCEMENTS_FCO_MOBILITE = FINANCEMENTS_ALL;

/** Retourne la liste officielle des financements (unifiée) */
export function getFinancementsByTypeSession(_typeSession?: string | null): readonly string[] {
  return FINANCEMENTS_ALL;
}
