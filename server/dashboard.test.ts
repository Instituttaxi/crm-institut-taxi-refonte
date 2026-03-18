import { describe, expect, it, vi } from "vitest";

vi.mock("./db", () => ({
  listProspects: vi.fn().mockResolvedValue([
    { id: 1, nom: "Amara", prenom: "Mohamed", phone: "0612345678", email: null, ville: "Paris", source: "MaFormation", formation: "Initiale Taxi", statut: "Contacté", priorite: "haute", relance: "Aujourd'hui", nbRelances: 1, nbRepositionnements: 0, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
    { id: 2, nom: "Dupont", prenom: "Jean", phone: "0698765432", email: null, ville: "Lyon", source: "Google", formation: "Initiale VTC", statut: "Inscrit", priorite: "normale", relance: "J+3", nbRelances: 2, nbRepositionnements: 1, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
    { id: 3, nom: "Martin", prenom: "Sophie", phone: "0611223344", email: null, ville: "Bordeaux", source: "Facebook", formation: "FCO Taxi", statut: "Perdu", priorite: "basse", relance: "J+7", nbRelances: 0, nbRepositionnements: 0, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
  ]),
  listStagiaires: vi.fn().mockResolvedValue([
    { id: 1, nom: "TOUATI", prenom: "Hanene", phone: "0698765432", email: null, ville: "Montreuil", financement: "CPF", formation: "Initiale VTC", montantTotal: "1350.00", statutCMA: "valide_cma", numeroCMA: "CMA-001", notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
    { id: 2, nom: "BENALI", prenom: "Karim", phone: "0611223344", email: null, ville: "Paris", financement: "Pôle Emploi", formation: "Initiale Taxi", montantTotal: "900.00", statutCMA: "non_initie", numeroCMA: null, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
  ]),
  listPaiementsByStagiaire: vi.fn().mockResolvedValue([]),
  paiementsStagiaires: {},
  // Required stubs
  createProspect: vi.fn(), updateProspect: vi.fn(), deleteProspect: vi.fn(), getProspectById: vi.fn(),
  createStagiaire: vi.fn(), updateStagiaire: vi.fn(), deleteStagiaire: vi.fn(), getStagiaireById: vi.fn(),
  createPaiement: vi.fn(), sumPaiementsByStagiaire: vi.fn().mockResolvedValue(0),
  listSessions: vi.fn().mockResolvedValue([]),
  createSession: vi.fn(), updateSession: vi.fn(), deleteSession: vi.fn(), getSessionById: vi.fn(),
  listInscriptionsBySession: vi.fn().mockResolvedValue([]),
  inscrireStagiaire: vi.fn(), updatePresence: vi.fn(), desinscrireStagiaire: vi.fn(),
  countInscriptionsBySession: vi.fn().mockResolvedValue(0),
  getDashboardStats: vi.fn().mockResolvedValue({
    totalProspects: 3, prospectsActifs: 1, totalStagiaires: 2,
    cmaValides: 1, cmaEnAttente: 0, caEncaisse: 0, caTotal: 2250,
    nouveauxProspectsMois: 3, nouveauxStagiairesMois: 2,
  }),
  getRecentActivity: vi.fn().mockResolvedValue([
    { id: 1, type: "prospect", name: "Mohamed Amara", detail: "MaFormation", statut: "Contacté", date: new Date() },
    { id: 1, type: "stagiaire", name: "Hanene TOUATI", detail: "CPF", statut: "valide_cma", date: new Date() },
  ]),
  getProspectsParStatut: vi.fn().mockResolvedValue([
    { statut: "Contacté", count: 1 },
    { statut: "Inscrit", count: 1 },
    { statut: "Perdu", count: 1 },
  ]),
  getStagiairesParFinancement: vi.fn().mockResolvedValue([
    { financement: "CPF", count: 1 },
    { financement: "Pôle Emploi", count: 1 },
  ]),
  getProspectsSansRelance: vi.fn().mockResolvedValue([
    { id: 1, name: "Mohamed Amara", phone: "0612345678", statut: "Contacté" },
  ]),
}));

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createCtx(): TrpcContext {
  return {
    user: { id: 1, openId: "test", email: "admin@test.fr", name: "Admin", loginMethod: "manus", role: "admin", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

describe("dashboard.stats", () => {
  it("retourne les statistiques du dashboard", async () => {
    const caller = appRouter.createCaller(createCtx());
    const stats = await caller.dashboard.stats();
    expect(stats).toHaveProperty("totalProspects");
    expect(stats).toHaveProperty("totalStagiaires");
    expect(stats).toHaveProperty("caEncaisse");
    expect(stats).toHaveProperty("cmaValides");
  });
});

describe("dashboard.recentActivity", () => {
  it("retourne les activités récentes", async () => {
    const caller = appRouter.createCaller(createCtx());
    const activity = await caller.dashboard.recentActivity({ limit: 5 });
    expect(Array.isArray(activity)).toBe(true);
    expect(activity.length).toBeGreaterThan(0);
    expect(activity[0]).toHaveProperty("type");
    expect(activity[0]).toHaveProperty("name");
  });
});

describe("dashboard.prospectsParStatut", () => {
  it("retourne les prospects groupés par statut", async () => {
    const caller = appRouter.createCaller(createCtx());
    const data = await caller.dashboard.prospectsParStatut();
    expect(Array.isArray(data)).toBe(true);
    expect(data[0]).toHaveProperty("statut");
    expect(data[0]).toHaveProperty("count");
  });
});

describe("dashboard.alertesRelances", () => {
  it("retourne les prospects à relancer aujourd'hui", async () => {
    const caller = appRouter.createCaller(createCtx());
    const alertes = await caller.dashboard.alertesRelances();
    expect(Array.isArray(alertes)).toBe(true);
    if (alertes.length > 0) {
      expect(alertes[0]).toHaveProperty("name");
      expect(alertes[0]).toHaveProperty("phone");
    }
  });
});
