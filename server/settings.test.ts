import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(overrides?: Partial<AuthenticatedUser>): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-1",
    email: "admin@institut-taxi.fr",
    name: "Admin Test",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
  return { ctx };
}

const caller = (ctx: TrpcContext) => appRouter.createCaller(ctx);

// ─── SMTP Router Tests ────────────────────────────────────────────────────────

describe("smtp router", () => {
  it("should return default SMTP config when none exists", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).smtp.get();
    expect(result).toBeDefined();
    expect(typeof result.host).toBe("string");
    expect(typeof result.port).toBe("number");
    expect(typeof result.actif).toBe("boolean");
  });

  it("should update SMTP config", async () => {
    const { ctx } = createAuthContext();
    const input = {
      host: "smtp.gmail.com",
      port: 587,
      secure: true,
      user: "test@gmail.com",
      pass: "app-password-123",
      fromEmail: "contact@institut-taxi.fr",
      fromName: "Institut Taxi CRM",
      actif: true,
    };
    const result = await caller(ctx).smtp.update(input);
    expect(result.success).toBe(true);

    // Verify it was saved
    const config = await caller(ctx).smtp.get();
    expect(config.host).toBe("smtp.gmail.com");
    expect(config.fromEmail).toBe("contact@institut-taxi.fr");
    expect(config.actif).toBe(true);
  });

  it("should fail test email when SMTP is disabled", async () => {
    const { ctx } = createAuthContext();
    // First disable SMTP
    await caller(ctx).smtp.update({
      host: "smtp.test.com", port: 587, secure: false,
      user: "u", pass: "p", fromEmail: "e@e.com", fromName: "T", actif: false,
    });
    await expect(
      caller(ctx).smtp.test({ destinataire: "test@example.com" })
    ).rejects.toThrow();
  });
});

// ─── SMS Config Router Tests ──────────────────────────────────────────────────

describe("smsConfig router", () => {
  it("should return default SMS config when none exists", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).smsConfig.get();
    expect(result).toBeDefined();
    expect(typeof result.provider).toBe("string");
    expect(typeof result.actif).toBe("boolean");
  });

  it("should update SMS config", async () => {
    const { ctx } = createAuthContext();
    const input = {
      provider: "twilio" as const,
      apiKey: "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      apiSecret: "auth-token-secret",
      senderNumber: "+33612345678",
      actif: true,
    };
    const result = await caller(ctx).smsConfig.update(input);
    expect(result.success).toBe(true);

    const config = await caller(ctx).smsConfig.get();
    expect(config.senderNumber).toBe("+33612345678");
    expect(config.actif).toBe(true);
  });
});

// ─── Utilisateurs Router Tests ────────────────────────────────────────────────

describe("utilisateurs router", () => {
  it("should list all users", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).utilisateurs.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should count users", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).utilisateurs.count();
    expect(typeof result).toBe("number");
    expect(result).toBeGreaterThanOrEqual(0);
  });

  it("should prevent non-admin from updating roles", async () => {
    const { ctx } = createAuthContext({ role: "user" });
    await expect(
      caller(ctx).utilisateurs.updateRole({ userId: 999, role: "admin" })
    ).rejects.toThrow("Seul un admin");
  });

  it("should prevent admin from changing own role", async () => {
    const { ctx } = createAuthContext({ id: 1, role: "admin" });
    await expect(
      caller(ctx).utilisateurs.updateRole({ userId: 1, role: "user" })
    ).rejects.toThrow("propre rôle");
  });

  it("should prevent non-admin from deleting users", async () => {
    const { ctx } = createAuthContext({ role: "user" });
    await expect(
      caller(ctx).utilisateurs.delete({ userId: 999 })
    ).rejects.toThrow("Seul un admin");
  });

  it("should prevent admin from deleting self", async () => {
    const { ctx } = createAuthContext({ id: 1, role: "admin" });
    await expect(
      caller(ctx).utilisateurs.delete({ userId: 1 })
    ).rejects.toThrow("vous-même");
  });
});

// ─── Profil Router Tests ──────────────────────────────────────────────────────

describe("profil router", () => {
  it("should get current user profile", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).profil.get();
    expect(result).toBeDefined();
    expect(result.name).toBeDefined();
  });

  it("should update user profile", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).profil.update({
      name: "Jean Dupont",
      phone: "+33612345678",
      poste: "Directeur",
    });
    expect(result.success).toBe(true);
  });
});

// ─── Preferences Router Tests ─────────────────────────────────────────────────

describe("preferences router", () => {
  it("should return default preferences", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).preferences.get();
    expect(result).toBeDefined();
    expect(typeof result.police).toBe("string");
    expect(typeof result.theme).toBe("string");
  });

  it("should update preferences", async () => {
    const { ctx } = createAuthContext();
    const result = await caller(ctx).preferences.update({
      police: "Poppins",
      theme: "emerald",
      glassEffect: true,
      kpiStyle: "gradient",
    });
    expect(result).toBeDefined();
  });
});
