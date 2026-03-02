import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@institut-taxi.fr",
    name: "Admin Test",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "normal-user",
    email: "user@institut-taxi.fr",
    name: "User Test",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("BLOC 1 — Organisme", () => {
  it("organisme.get returns organisme settings", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.organisme.get();
    // Should return an object (possibly null for first run, or with fields)
    expect(result).toBeDefined();
  });

  it("organisme.update saves and returns success", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.organisme.update({
      nom: "Institut Taxi Test",
      siret: "12345678901234",
      nda: "NDA-TEST-123",
      email: "test@institut-taxi.fr",
      telephone: "0612345678",
    });
    expect(result).toEqual({ success: true });

    // Verify the data was saved
    const org = await caller.organisme.get();
    expect(org).toBeDefined();
    if (org) {
      expect(org.nom).toBe("Institut Taxi Test");
      expect(org.nda).toBe("NDA-TEST-123");
    }
  });
});

describe("BLOC 2 — Dashboard", () => {
  it("dashboard.stats returns all expected KPI fields", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const stats = await caller.dashboard.stats();
    expect(stats).toBeDefined();
    expect(typeof stats.totalProspects).toBe("number");
    expect(typeof stats.totalStagiaires).toBe("number");
  });

  it("dashboard.sessionsParSemaine returns weekly session data", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.sessionsParSemaine();
    expect(Array.isArray(result)).toBe(true);
  });

  it("dashboard.rendezVousSemaine returns sessions and rdvProspects for the week", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.dashboard.rendezVousSemaine();
    expect(result).toHaveProperty("sessions");
    expect(result).toHaveProperty("rdvProspects");
    expect(Array.isArray(result.sessions)).toBe(true);
    expect(Array.isArray(result.rdvProspects)).toBe(true);
  });
});

describe("BLOC 3 — Prospects", () => {
  it("prospects.list returns an array", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.prospects.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("prospects.addRelance creates a relance entry", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    // First get a prospect
    const prospects = await caller.prospects.list();
    if (prospects.length > 0) {
      const prospectId = prospects[0].id;
      const result = await caller.prospects.addRelance({
        prospectId,
        type: "telephone",
        motif: "relance_standard",
        notes: "Test relance vitest",
        resultat: "repondu",
      });
      expect(result).toBeDefined();
      expect(typeof result.id).toBe("number");

      // Verify the relance was saved
      const relances = await caller.prospects.listRelances({ prospectId });
      expect(Array.isArray(relances)).toBe(true);
      expect(relances.length).toBeGreaterThan(0);
    }
  });
});

describe("Corrections Prospect — Relances & RDV", () => {
  it("prospects.addRelance with documents_manquants motif stores doc list in notes", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const prospects = await caller.prospects.list();
    if (prospects.length > 0) {
      const prospectId = prospects[0].id;
      const result = await caller.prospects.addRelance({
        prospectId,
        type: "email",
        motif: "documents_manquants",
        notes: "Documents demandés :\n- Pièce d'identité\n- Justificatif de domicile",
        resultat: "repondu",
      });
      expect(result).toBeDefined();
      expect(typeof result.id).toBe("number");
    }
  });

  it("prospects.addRelance with rdv_prevu motif stores RDV info", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const prospects = await caller.prospects.list();
    if (prospects.length > 0) {
      const prospectId = prospects[0].id;
      const result = await caller.prospects.addRelance({
        prospectId,
        type: "email",
        motif: "rdv_prevu",
        notes: "📅 lundi 3 mars 2026 à 10:00\nType : Présentiel\nProspect : Test",
      });
      expect(result).toBeDefined();
      expect(typeof result.id).toBe("number");

      // Verify it appears in the relances list
      const relances = await caller.prospects.listRelances({ prospectId });
      const rdvRelances = relances.filter((r: any) => r.motif === "rdv_prevu");
      expect(rdvRelances.length).toBeGreaterThan(0);
    }
  });

  it("prospects.update saves modified fields", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const prospects = await caller.prospects.list();
    if (prospects.length > 0) {
      const prospectId = prospects[0].id;
      const result = await caller.prospects.update({
        id: prospectId,
        data: {
          phone: "0699887766",
          ville: "Paris 75001",
          notes: "Test modification champs",
        },
      });
      expect(result).toEqual({ success: true });
    }
  });
});

describe("BLOC 5 — Utilisateurs & Journal", () => {
  it("utilisateurs.list returns users array", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.utilisateurs.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("utilisateurs.count returns a number", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.utilisateurs.count();
    expect(typeof result).toBe("number");
  });

  it("utilisateurs.activityLog returns logs with total", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.utilisateurs.activityLog({ limit: 10 });
    expect(result).toBeDefined();
    expect(Array.isArray(result.logs)).toBe(true);
    expect(typeof result.total).toBe("number");
  });

  it("non-admin cannot delete users", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.utilisateurs.delete({ userId: 999 })).rejects.toThrow();
  });

  it("non-admin cannot change roles", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.utilisateurs.updateRole({ userId: 999, role: "admin" })
    ).rejects.toThrow();
  });
});
