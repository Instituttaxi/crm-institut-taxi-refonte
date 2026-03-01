import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-ia-user",
    email: "test@institut-taxi.fr",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
  return { ctx };
}

describe("IA Router", () => {
  const caller = appRouter.createCaller;

  describe("ia.suggestions", () => {
    it("should return an array of suggestion strings", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      const suggestions = await trpc.ia.suggestions();
      expect(Array.isArray(suggestions)).toBe(true);
      // Each suggestion should be a string
      suggestions.forEach((s: any) => {
        expect(typeof s).toBe("string");
      });
    });
  });

  describe("ia.history", () => {
    it("should return an array of conversation entries", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      const history = await trpc.ia.history();
      expect(Array.isArray(history)).toBe(true);
    });
  });

  describe("ia.memory", () => {
    it("should list memory entries (initially may be empty)", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      const memories = await trpc.ia.memory.list();
      expect(Array.isArray(memories)).toBe(true);
    });

    it("should upsert a memory entry and then list it", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      // Upsert a memory
      const result = await trpc.ia.memory.upsert({
        cle: "test_tarif_taxi",
        contenu: "Le tarif de la formation Taxi est de 1500€ HT",
        categorie: "tarif",
      });
      expect(result).toBeDefined();

      // List and verify it exists
      const memories = await trpc.ia.memory.list();
      const found = memories.find((m: any) => m.cle === "test_tarif_taxi");
      expect(found).toBeDefined();
      expect(found?.contenu).toBe("Le tarif de la formation Taxi est de 1500€ HT");
      expect(found?.categorie).toBe("tarif");
    });

    it("should update an existing memory entry with same key", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      // Upsert with same key but different content
      await trpc.ia.memory.upsert({
        cle: "test_tarif_taxi",
        contenu: "Le tarif de la formation Taxi est de 1800€ HT",
        categorie: "tarif",
      });

      const memories = await trpc.ia.memory.list();
      const found = memories.find((m: any) => m.cle === "test_tarif_taxi");
      expect(found?.contenu).toBe("Le tarif de la formation Taxi est de 1800€ HT");
    });

    it("should delete a memory entry", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      const memories = await trpc.ia.memory.list();
      const testEntry = memories.find((m: any) => m.cle === "test_tarif_taxi");
      if (testEntry) {
        const result = await trpc.ia.memory.delete({ id: testEntry.id });
        expect(result.success).toBe(true);

        // Verify it's gone
        const afterDelete = await trpc.ia.memory.list();
        const found = afterDelete.find((m: any) => m.cle === "test_tarif_taxi");
        expect(found).toBeUndefined();
      }
    });
  });

  describe("ia.clearHistory", () => {
    it("should clear conversation history", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      const result = await trpc.ia.clearHistory();
      expect(result.success).toBe(true);

      // Verify history is empty
      const history = await trpc.ia.history();
      expect(history.length).toBe(0);
    });
  });

  describe("ia.chat", () => {
    it("should return a response with the correct structure", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      // This test calls the actual LLM, so we just verify the structure
      const result = await trpc.ia.chat({ message: "Bonjour" });
      expect(result).toHaveProperty("response");
      expect(typeof result.response).toBe("string");
      expect(result.response.length).toBeGreaterThan(0);
      expect(result).toHaveProperty("actions");
      expect(Array.isArray(result.actions)).toBe(true);
    }, 30000); // 30s timeout for LLM call

    it("should reject empty messages", async () => {
      const { ctx } = createAuthContext();
      const trpc = caller(ctx);
      await expect(trpc.ia.chat({ message: "" })).rejects.toThrow();
    });
  });
});
