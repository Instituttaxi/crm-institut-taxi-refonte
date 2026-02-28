import { describe, expect, it, vi } from "vitest";

vi.mock("./db", () => ({
  listProspects: vi.fn().mockImplementation(async (q: string) => {
    if (!q) return [];
    return [
      { id: 1, nom: "Amara", prenom: "Mohamed", phone: "0612345678", email: "m@test.fr", ville: "Paris", source: "MaFormation", formation: "Initiale Taxi", statut: "Nouveau", priorite: "haute", relance: "J+1", nbRelances: 0, nbRepositionnements: 0, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
    ];
  }),
  listStagiaires: vi.fn().mockImplementation(async (q: string) => {
    if (!q) return [];
    return [
      { id: 2, nom: "TOUATI", prenom: "Hanene", phone: "0698765432", email: "h@test.fr", ville: "Montreuil", financement: "CPF", formation: "Initiale VTC", montantTotal: "1350.00", statutCMA: "Non initié", numeroCMA: null, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date(), paiements: [], montantPaye: 0 },
    ];
  }),
  // Stubs for other db functions used in routers
  createProspect: vi.fn(),
  updateProspect: vi.fn(),
  deleteProspect: vi.fn(),
  getProspectById: vi.fn(),
  createStagiaire: vi.fn(),
  updateStagiaire: vi.fn(),
  deleteStagiaire: vi.fn(),
  getStagiaireById: vi.fn(),
  listPaiementsByStagiaire: vi.fn().mockResolvedValue([]),
  createPaiement: vi.fn(),
  sumPaiementsByStagiaire: vi.fn().mockResolvedValue(0),
}));

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createCtx(): TrpcContext {
  return {
    user: { id: 1, openId: "test-user", email: "admin@test.fr", name: "Admin", loginMethod: "manus", role: "admin", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

describe("search.global", () => {
  it("returns both prospects and stagiaires matching the query", async () => {
    const caller = appRouter.createCaller(createCtx());
    const results = await caller.search.global({ query: "am" });
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(2);
    const types = results.map(r => r.type);
    expect(types).toContain("prospect");
    expect(types).toContain("stagiaire");
  });

  it("each result has required fields", async () => {
    const caller = appRouter.createCaller(createCtx());
    const results = await caller.search.global({ query: "test" });
    for (const r of results) {
      expect(r).toHaveProperty("id");
      expect(r).toHaveProperty("type");
      expect(r).toHaveProperty("name");
      expect(r).toHaveProperty("phone");
      expect(r).toHaveProperty("badge");
    }
  });

  it("prospect result has correct name format", async () => {
    const caller = appRouter.createCaller(createCtx());
    const results = await caller.search.global({ query: "am" });
    const prospect = results.find(r => r.type === "prospect");
    expect(prospect?.name).toBe("Mohamed Amara");
  });

  it("stagiaire result has correct name format", async () => {
    const caller = appRouter.createCaller(createCtx());
    const results = await caller.search.global({ query: "to" });
    const stagiaire = results.find(r => r.type === "stagiaire");
    expect(stagiaire?.name).toBe("Hanene TOUATI");
  });
});
