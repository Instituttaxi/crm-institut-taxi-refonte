// ─── Source de vérité : liste des formations ─────────────────────────────────
// Utilisée par ProspectFormModal, ProspectSlideOver, StagiaireFormModal,
// InscriptionRapideModal (Dashboard) et filtres Sessions.

export const FORMATIONS_INITIALE = [
  "Initial Taxi",
  "Initial VTC",
  "Passerelle Taxi",
  "Passerelle VTC",
] as const;

export const FORMATIONS_CONTINUE = [
  "FCO Taxi",
  "FCO VTC",
] as const;

export const FORMATIONS_MOBILITE = [
  "Mobilité Taxi",
] as const;

export const FORMATIONS_ALL = [
  ...FORMATIONS_INITIALE,
  ...FORMATIONS_CONTINUE,
  ...FORMATIONS_MOBILITE,
] as const;

export type Formation = typeof FORMATIONS_ALL[number];

/** Retourne true si la formation concerne la catégorie Taxi */
export function isTaxiFormation(formation: string): boolean {
  return formation.toLowerCase().includes("taxi");
}

/** Retourne true si la formation concerne la catégorie VTC */
export function isVtcFormation(formation: string): boolean {
  return formation.toLowerCase().includes("vtc");
}

export function getFormationsForType(type?: "preparation" | "fco" | "mobilite"): readonly string[] {
  if (type === "fco") return FORMATIONS_CONTINUE;
  if (type === "mobilite") return FORMATIONS_MOBILITE;
  if (type === "preparation") return FORMATIONS_INITIALE;
  return FORMATIONS_ALL;
}
