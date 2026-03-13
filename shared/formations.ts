// ─── Source de vérité : liste officielle des formations ──────────────────────
// Architecture : Prospect → Inscription → Session → Stagiaire
// Utilisée par tous les formulaires, filtres, tableaux et badges du CRM.

export const FORMATIONS_TAXI = [
  "Taxi initial",
  "Passerelle Taxi",
  "Mobilité Taxi",
  "FCO Taxi",
] as const;

export const FORMATIONS_VTC = [
  "VTC initial",
  "Passerelle VTC",
  "FCO VTC",
] as const;

export const FORMATIONS_ALL = [
  ...FORMATIONS_TAXI,
  ...FORMATIONS_VTC,
] as const;

export type Formation = typeof FORMATIONS_ALL[number];

/** Retourne true si la formation nécessite un département taxi */
export function isTaxiFormation(formation: string): boolean {
  return FORMATIONS_TAXI.includes(formation as typeof FORMATIONS_TAXI[number]);
}

/** Retourne true si la formation est VTC (pas de département taxi) */
export function isVtcFormation(formation: string): boolean {
  return FORMATIONS_VTC.includes(formation as typeof FORMATIONS_VTC[number]);
}

export function getFormationsForType(type?: "preparation" | "fco" | "mobilite"): readonly string[] {
  if (type === "fco") return ["FCO Taxi", "FCO VTC"];
  if (type === "mobilite") return ["Mobilité Taxi"];
  if (type === "preparation") return ["Taxi initial", "VTC initial", "Passerelle Taxi", "Passerelle VTC"];
  return FORMATIONS_ALL;
}

// Alias pour compatibilité avec l'ancien code
export const FORMATIONS_INITIALE = ["Taxi initial", "VTC initial", "Passerelle Taxi", "Passerelle VTC"] as const;
export const FORMATIONS_CONTINUE = ["FCO Taxi", "FCO VTC"] as const;
export const FORMATIONS_MOBILITE = ["Mobilité Taxi"] as const;
