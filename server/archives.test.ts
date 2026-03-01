import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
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

describe("archives", () => {
  it("archives.list returns an array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.archives.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("archives.archive validates entity type", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    // Should throw for invalid entity
    await expect(
      caller.archives.archive({ entity: "invalid_entity" as any, id: 999 })
    ).rejects.toThrow();
  });

  it("archives.restore validates entity type", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.archives.restore({ entity: "invalid_entity" as any, id: 999 })
    ).rejects.toThrow();
  });

  it("archives.deletePermanently validates entity type", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.archives.deletePermanently({ entity: "invalid_entity" as any, id: 999 })
    ).rejects.toThrow();
  });

  it("archives.list items have required fields", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.archives.list();
    // Each item should have entity, id, label, detail, archivedAt
    for (const item of result) {
      expect(item).toHaveProperty("entity");
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("label");
      expect(item).toHaveProperty("detail");
      expect(item).toHaveProperty("archivedAt");
    }
  });
});
