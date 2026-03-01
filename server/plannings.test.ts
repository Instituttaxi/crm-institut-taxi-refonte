import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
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

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("formateurs", () => {
  it("list returns an array", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.formateurs.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("planningsTheoriques", () => {
  it("list returns an array", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.planningsTheoriques.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("getById returns null for non-existent planning", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.planningsTheoriques.getById({ id: 999999 });
    expect(result).toBeNull();
  });
});

describe("planningsPratiques", () => {
  it("list returns an array", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.planningsPratiques.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("getById returns null for non-existent planning", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.planningsPratiques.getById({ id: 999999 });
    expect(result).toBeNull();
  });
});
