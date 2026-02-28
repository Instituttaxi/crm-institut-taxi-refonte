import { describe, expect, it, vi, beforeEach } from "vitest";

// ─── Mock DB helpers ──────────────────────────────────────────────────────────
// We test the router logic by mocking DB calls, avoiding real DB connections in tests.

vi.mock("./db", () => ({
  listProspects: vi.fn().mockResolvedValue([
    { id: 1, nom: "Amara", prenom: "Mohamed", phone: "0612345678", email: "m@test.fr", ville: "Paris", source: "MaFormation", commercial: "Admin", formation: "Initiale Taxi", statut: "Nouveau", priorite: "haute", relance: "J+1", nbRelances: 0, nbRepositionnements: 0, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date() },
  ]),
  createProspect: vi.fn().mockResolvedValue({ id: 42 }),
  updateProspect: vi.fn().mockResolvedValue(undefined),
  deleteProspect: vi.fn().mockResolvedValue(undefined),
  getProspectById: vi.fn().mockResolvedValue(null),
  listStagiaires: vi.fn().mockResolvedValue([
    { id: 1, nom: "TOUATI", prenom: "Hanene", phone: "0698765432", email: "h@test.fr", ville: "Montreuil", financement: "CPF", formation: "Initiale VTC", montantTotal: "1350.00", statutCMA: "Non initié", numeroCMA: null, notes: null, customFields: [], createdAt: new Date(), updatedAt: new Date(), paiements: [], montantPaye: 0 },
  ]),
  createStagiaire: vi.fn().mockResolvedValue({ id: 99 }),
  updateStagiaire: vi.fn().mockResolvedValue(undefined),
  deleteStagiaire: vi.fn().mockResolvedValue(undefined),
  getStagiaireById: vi.fn().mockResolvedValue(null),
  listPaiementsByStagiaire: vi.fn().mockResolvedValue([]),
  createPaiement: vi.fn().mockResolvedValue({ id: 10 }),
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

describe("prospects router", () => {
  it("list returns prospects array", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.prospects.list({});
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0].nom).toBe("Amara");
  });

  it("create returns new id", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.prospects.create({
      nom: "Dupont",
      phone: "0612345678",
      source: "Google Ads",
      statut: "Nouveau",
      priorite: "moyenne",
      relance: "J+1",
    });
    expect(result.id).toBe(42);
  });

  it("updateStatus calls update with correct statut", async () => {
    const { updateProspect } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    await caller.prospects.updateStatus({ id: 1, statut: "Contacté" });
    expect(updateProspect).toHaveBeenCalledWith(1, { statut: "Contacté" });
  });

  it("delete calls deleteProspect", async () => {
    const { deleteProspect } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    await caller.prospects.delete({ id: 1 });
    expect(deleteProspect).toHaveBeenCalledWith(1);
  });
});

describe("stagiaires router", () => {
  it("list returns stagiaires array", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.stagiaires.list({});
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0].nom).toBe("TOUATI");
  });

  it("create returns new id", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.stagiaires.create({
      nom: "MARTIN",
      phone: "0698765432",
      financement: "CPF",
      montantTotal: 1350,
      statutCMA: "Non initié",
    });
    expect(result.id).toBe(99);
  });

  it("delete calls deleteStagiaire", async () => {
    const { deleteStagiaire } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    await caller.stagiaires.delete({ id: 1 });
    expect(deleteStagiaire).toHaveBeenCalledWith(1);
  });

  it("addPaiement calls createPaiement", async () => {
    const { createPaiement } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    await caller.stagiaires.addPaiement({
      stagiaireId: 1,
      date: "01/03/2026",
      montant: 500,
      mode: "Virement",
    });
    expect(createPaiement).toHaveBeenCalledWith(expect.objectContaining({
      stagiaireId: 1,
      montant: "500",
      mode: "Virement",
    }));
  });
});
