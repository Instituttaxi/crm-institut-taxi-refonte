/**
 * Calcule le statut de paiement d'un stagiaire à partir de son montant total et du montant payé.
 * Source de vérité unique — ne pas dupliquer cette logique dans les composants.
 */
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
