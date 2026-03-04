// ─── Source de vérité : liste des formations ─────────────────────────────────
// Utilisée par ProspectFormModal, ProspectSlideOver, StagiaireFormModal,
// InscriptionRapideModal (Dashboard) et filtres Sessions.

export const FORMATIONS_INITIALE = [
  "Taxi 75",
  "Taxi 93",
  "VTC",
  "Passerelle Taxi 75",
  "Passerelle Taxi 93",
  "Passerelle VTC",
] as const;

export const FORMATIONS_CONTINUE = [
  "Continue Taxi",
  "Continue VTC",
] as const;

export const FORMATIONS_MOBILITE = [
  "Mobilité Taxi 75",
  "Mobilité Taxi 93",
] as const;

export const FORMATIONS_ALL = [
  ...FORMATIONS_INITIALE,
  ...FORMATIONS_CONTINUE,
  ...FORMATIONS_MOBILITE,
] as const;

export type Formation = typeof FORMATIONS_ALL[number];

export function getFormationsForType(type?: "initiale" | "continue" | "mobilite"): readonly string[] {
  if (type === "initiale") return FORMATIONS_INITIALE;
  if (type === "continue") return FORMATIONS_CONTINUE;
  if (type === "mobilite") return FORMATIONS_MOBILITE;
  return FORMATIONS_ALL;
}
