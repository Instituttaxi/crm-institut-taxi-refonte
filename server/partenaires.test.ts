import { describe, expect, it, beforeAll } from "vitest";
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
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("partenaires", () => {
  const ctx = createAuthContext();
  const caller = appRouter.createCaller(ctx);
  let createdId: number;

  it("lists partenaires (initially may be empty or have data)", async () => {
    const result = await caller.partenaires.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a partenaire", async () => {
    const result = await caller.partenaires.create({
      categorie: "cabinet_comptable",
      nom: "Cabinet Test Vitest",
      contact: "M. Dupont",
      telephone: "01 23 45 67 89",
      email: "contact@cabinet-test.fr",
      ville: "Paris",
      specialite: "Spécialisé taxi/VTC",
      recommande: true,
      actif: true,
    });
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
    createdId = result.id;
  });

  it("lists partenaires and finds the created one", async () => {
    const result = await caller.partenaires.list();
    const found = result.find((p: any) => p.id === createdId);
    expect(found).toBeDefined();
    expect(found?.nom).toBe("Cabinet Test Vitest");
    expect(found?.categorie).toBe("cabinet_comptable");
    expect(found?.recommande).toBe(true);
  });

  it("gets a partenaire by id", async () => {
    const result = await caller.partenaires.getById({ id: createdId });
    expect(result).toBeDefined();
    expect(result?.nom).toBe("Cabinet Test Vitest");
    expect(result?.telephone).toBe("01 23 45 67 89");
  });

  it("updates a partenaire", async () => {
    const result = await caller.partenaires.update({
      id: createdId,
      nom: "Cabinet Test Modifié",
      categorie: "assurance",
      recommande: false,
    });
    expect(result).toEqual({ success: true });

    const updated = await caller.partenaires.getById({ id: createdId });
    expect(updated?.nom).toBe("Cabinet Test Modifié");
    expect(updated?.categorie).toBe("assurance");
    expect(updated?.recommande).toBe(false);
  });

  it("filters by categorie", async () => {
    const result = await caller.partenaires.list({ categorie: "assurance" });
    const found = result.find((p: any) => p.id === createdId);
    expect(found).toBeDefined();
  });

  it("filters by search", async () => {
    const result = await caller.partenaires.list({ search: "Modifié" });
    const found = result.find((p: any) => p.id === createdId);
    expect(found).toBeDefined();
  });

  it("deletes a partenaire", async () => {
    const result = await caller.partenaires.delete({ id: createdId });
    expect(result).toEqual({ success: true });

    const deleted = await caller.partenaires.getById({ id: createdId });
    expect(deleted).toBeUndefined();
  });
});
