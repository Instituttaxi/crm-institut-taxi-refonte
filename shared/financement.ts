// ─── Listes de financement normalisées ──────────────────────────────────────
// Source unique de vérité pour tous les formulaires du CRM

/** Financements disponibles pour les sessions de type "preparation" */
export const FINANCEMENTS_PREPARATION = [
  "CPF",
  "ALMA",
  "CB",
  "Virement",
  "Chèque",
  "Espèce",
  "Financement entreprise",
  "Pôle emploi",
] as const;

/** Financements disponibles pour les sessions de type "fco" ou "mobilite" */
export const FINANCEMENTS_FCO_MOBILITE = [
  "CB",
  "Virement",
  "Chèque",
  "Espèce",
  "Financement entreprise",
] as const;

/** Retourne la liste de financements selon le type de session */
export function getFinancementsByTypeSession(typeSession?: string | null): readonly string[] {
  if (typeSession === "fco" || typeSession === "mobilite") {
    return FINANCEMENTS_FCO_MOBILITE;
  }
  return FINANCEMENTS_PREPARATION;
}
