// ─── Source de vérité unique : formations Institut Taxi ──────────────────────
// Architecture validée — 8 formations officielles
// Utilisée par TOUS les formulaires, filtres, tableaux et badges du CRM.
// NE PAS modifier sans mettre à jour la base de données.

// ─── Formations officielles ───────────────────────────────────────────────────

export const FORMATIONS_TAXI = [
  "Taxi initial",
  "Passerelle Taxi",
  "FCO Taxi",
  "Mobilité Taxi 75",
  "Mobilité Taxi 92",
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

// ─── Départements disponibles pour les formations Taxi ───────────────────────
// Uniquement pour : Taxi initial, Passerelle Taxi
export const DEPARTEMENTS_TAXI = ["75", "93"] as const;
export type DepartementTaxi = typeof DEPARTEMENTS_TAXI[number];

/** Retourne true si la formation nécessite un choix de département */
export function needsDepartement(formation: string): boolean {
  return formation === "Taxi initial" || formation === "Passerelle Taxi";
}

// ─── Créneaux disponibles ─────────────────────────────────────────────────────
export const CRENEAUX = ["jour", "soir", "weekend", "repassage"] as const;
export type Creneau = typeof CRENEAUX[number];

export const CRENEAU_LABELS: Record<Creneau, string> = {
  jour: "Jour",
  soir: "Soir",
  weekend: "Week-end",
  repassage: "Repassage",
};

// ─── Durées réglementaires par formation et créneau ──────────────────────────
// null = durée libre (saisie manuelle)
type DureeConfig = {
  jour: number | null;
  soir: number | null;
  weekend: number | null;
  repassage: number | null;
};

export const DUREES_FORMATION: Record<Formation, DureeConfig> = {
  "Taxi initial":      { jour: 90,   soir: 60,   weekend: 60,   repassage: null },
  "Passerelle Taxi":   { jour: 30,   soir: 15,   weekend: 15,   repassage: null },
  "FCO Taxi":          { jour: 14,   soir: 14,   weekend: 14,   repassage: null },
  "Mobilité Taxi 75":  { jour: 35,   soir: 35,   weekend: 35,   repassage: null },
  "Mobilité Taxi 92":  { jour: 14,   soir: 14,   weekend: 14,   repassage: null },
  "VTC initial":       { jour: 90,   soir: 60,   weekend: 60,   repassage: null },
  "Passerelle VTC":    { jour: 30,   soir: 15,   weekend: 15,   repassage: null },
  "FCO VTC":           { jour: 14,   soir: 14,   weekend: 14,   repassage: null },
};

/**
 * Retourne la durée pré-remplie pour une formation + créneau donné.
 * Retourne null si la durée doit être saisie manuellement.
 */
export function getDureeAuto(formation: string, creneau: string): number | null {
  const cfg = DUREES_FORMATION[formation as Formation];
  if (!cfg) return null;
  return cfg[creneau as Creneau] ?? null;
}

// ─── Types de session ─────────────────────────────────────────────────────────
export const SESSION_TYPES = [
  { value: "preparation", label: "Préparation examen" },
  { value: "fco",         label: "FCO" },
  { value: "mobilite",    label: "Mobilité" },
] as const;
export type TypeSession = "preparation" | "fco" | "mobilite";

/** Retourne les formations compatibles avec un type de session */
export function getFormationsByTypeSession(type: TypeSession): readonly Formation[] {
  if (type === "fco")      return ["FCO Taxi", "FCO VTC"];
  if (type === "mobilite") return ["Mobilité Taxi 75", "Mobilité Taxi 92"];
  return ["Taxi initial", "VTC initial", "Passerelle Taxi", "Passerelle VTC"];
}

/** Retourne le titre suggéré pour une session selon son type et sa date de début */
export function getTitreSuggere(type: TypeSession, dateDebut?: string): string {
  if (!dateDebut) return "";
  const d = new Date(dateDebut);
  const mois = d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const moisCap = mois.charAt(0).toUpperCase() + mois.slice(1);
  if (type === "preparation") return moisCap;
  const jour = d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  if (type === "fco")      return `FCO du ${jour}`;
  if (type === "mobilite") return `Mobilité du ${jour}`;
  return moisCap;
}

// ─── Normalisation des anciennes valeurs ─────────────────────────────────────
export const FORMATION_NORMALIZE: Record<string, Formation> = {
  "Initial Taxi":     "Taxi initial",
  "Initiale Taxi":    "Taxi initial",
  "Taxi Initial":     "Taxi initial",
  "taxi initial":     "Taxi initial",
  "Initial VTC":      "VTC initial",
  "Initiale VTC":     "VTC initial",
  "VTC Initial":      "VTC initial",
  "vtc initial":      "VTC initial",
  "Passerelle":       "Passerelle Taxi",
  "passerelle taxi":  "Passerelle Taxi",
  "Passerelle taxi":  "Passerelle Taxi",
  "passerelle vtc":   "Passerelle VTC",
  "Passerelle vtc":   "Passerelle VTC",
  "FCO":              "FCO Taxi",
  "fco taxi":         "FCO Taxi",
  "fco vtc":          "FCO VTC",
  "Mobilité Taxi":    "Mobilité Taxi 75",
  "mobilite taxi":    "Mobilité Taxi 75",
  "Mobilité 75":      "Mobilité Taxi 75",
  "Mobilité 92":      "Mobilité Taxi 92",
  "Préparation examen": "Taxi initial",
};

export function normalizeFormation(formation: string): Formation | null {
  if (!formation) return null;
  if (FORMATIONS_ALL.includes(formation as Formation)) return formation as Formation;
  return FORMATION_NORMALIZE[formation] ?? null;
}

// ─── Helpers de classification ────────────────────────────────────────────────
export function isTaxiFormation(formation: string): boolean {
  return FORMATIONS_TAXI.includes(formation as typeof FORMATIONS_TAXI[number]);
}
export function isVtcFormation(formation: string): boolean {
  return FORMATIONS_VTC.includes(formation as typeof FORMATIONS_VTC[number]);
}
export function isFCOFormation(formation: string): boolean {
  return formation === "FCO Taxi" || formation === "FCO VTC";
}
export function isMobiliteFormation(formation: string): boolean {
  return formation === "Mobilité Taxi 75" || formation === "Mobilité Taxi 92";
}
export function isInitialeFormation(formation: string): boolean {
  return formation === "Taxi initial" || formation === "VTC initial";
}
export function isPasrerelleFormation(formation: string): boolean {
  return formation === "Passerelle Taxi" || formation === "Passerelle VTC";
}

// ─── Compatibilité ascendante ─────────────────────────────────────────────────
/** @deprecated Utiliser getFormationsByTypeSession */
export function getFormationsForType(type?: "preparation" | "fco" | "mobilite"): readonly string[] {
  if (!type) return FORMATIONS_ALL;
  return getFormationsByTypeSession(type);
}
export const FORMATIONS_INITIALE = ["Taxi initial", "VTC initial", "Passerelle Taxi", "Passerelle VTC"] as const;
export const FORMATIONS_CONTINUE = ["FCO Taxi", "FCO VTC"] as const;
export const FORMATIONS_MOBILITE = ["Mobilité Taxi 75", "Mobilité Taxi 92"] as const;
