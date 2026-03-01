import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAuthContext(): { ctx: TrpcContext } {
  const user = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
  return { ctx };
}

describe("organisme router", () => {
  it("get returns null or settings object", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.organisme.get();
    // Either null (not set) or an object with nom field
    expect(result === null || typeof result === "object").toBe(true);
  });
});

describe("documents router", () => {
  it("list returns an array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.documents.list({});
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("pedagogie router", () => {
  it("getProgrammes returns an array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.pedagogie.getProgrammes({ sessionId: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("getQuestions returns an array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.pedagogie.getQuestions({ programmeId: 999 });
    expect(Array.isArray(result)).toBe(true);
  });
});
