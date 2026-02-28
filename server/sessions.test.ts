import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("sessions router", () => {
  it("sessions.list retourne un tableau", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.sessions.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("sessions.create valide les champs requis", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.sessions.create({
        titre: "",
        typeFormation: "Initiale Taxi",
        dateDebut: "2026-03-01",
        dateFin: "2026-03-14",
        capaciteMax: 12,
        statut: "Planifiée",
      })
    ).rejects.toThrow();
  });

  it("sessions.create accepte une session valide", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.sessions.create({
      titre: "Test Session Vitest",
      typeFormation: "Initiale Taxi",
      dateDebut: "2026-03-01",
      dateFin: "2026-03-14",
      heureDebut: "08:00",
      heureFin: "17:00",
      lieu: "Salle Test",
      formateur: "M. Test",
      capaciteMax: 10,
      statut: "Planifiée",
      notes: "Session de test automatique",
    });
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("sessions.getById retourne null pour un id inexistant", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.sessions.getById({ id: 999999 });
    expect(result).toBeNull();
  });
});
