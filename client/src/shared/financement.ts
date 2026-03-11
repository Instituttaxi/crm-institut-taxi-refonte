/**
 * Calcule le statut de paiement d'un stagiaire à partir de son montant total et du montant payé.
 * Source de vérité unique — ne pas dupliquer cette logique dans les composants.
 */

// ─── Listes de financement normalisées ──────────────────────────────────────
export const FINANCEMENTS_PREPARATION = [
  "CPF", "ALMA", "CB", "Virement", "Chèque", "Espèce", "Financement entreprise", "Pôle emploi",
] as const;

export const FINANCEMENTS_FCO_MOBILITE = [
  "CB", "Virement", "Chèque", "Espèce", "Financement entreprise",
] as const;

export function getFinancementsByTypeSession(typeSession?: string | null): readonly string[] {
  if (typeSession === "fco" || typeSession === "mobilite") return FINANCEMENTS_FCO_MOBILITE;
  return FINANCEMENTS_PREPARATION;
}
export type StatutPaiement = "Non payé" | "En cours" | "Payé";

export function calcStatutPaiement(totalFormation: number, totalPaye: number): StatutPaiement {
  if (totalPaye <= 0) return "Non payé";
  if (totalPaye >= totalFormation) return "Payé";
  return "En cours";
}

export const STATUT_PAIEMENT_CFG: Record<StatutPaiement, { color: string; bg: string }> = {
  "Non payé":  { color: "oklch(0.45 0.20 25)",  bg: "oklch(0.97 0.04 25)" },
  "En cours":  { color: "oklch(0.50 0.17 70)",  bg: "oklch(0.97 0.04 70)" },
  "Payé":      { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
};
