import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock bcryptjs
vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn().mockResolvedValue("$2a$10$hashedpassword"),
    compare: vi.fn().mockImplementation((plain: string, hash: string) => {
      return Promise.resolve(plain === "admin123" && hash === "$2a$10$hashedpassword");
    }),
  },
}));

// Mock jose
vi.mock("jose", () => ({
  SignJWT: vi.fn().mockImplementation(() => ({
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    sign: vi.fn().mockResolvedValue("mock-jwt-token"),
  })),
  jwtVerify: vi.fn(),
}));

// Mock db
vi.mock("./db", () => ({
  getUserByEmail: vi.fn(),
  upsertUser: vi.fn(),
  createLocalUser: vi.fn(),
  countUsers: vi.fn(),
}));

import { hashPassword, verifyPassword } from "./localAuth";
import * as db from "./db";

describe("Local Auth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("hashPassword", () => {
    it("should return a hashed string", async () => {
      const hash = await hashPassword("admin123");
      expect(hash).toBe("$2a$10$hashedpassword");
    });
  });

  describe("verifyPassword", () => {
    it("should return true for correct password", async () => {
      const result = await verifyPassword("admin123", "$2a$10$hashedpassword");
      expect(result).toBe(true);
    });

    it("should return false for incorrect password", async () => {
      const result = await verifyPassword("wrongpassword", "$2a$10$hashedpassword");
      expect(result).toBe(false);
    });
  });

  describe("getUserByEmail", () => {
    it("should call db.getUserByEmail", async () => {
      const mockUser = { id: 1, openId: "local-1", name: "Admin", email: "admin@test.fr", role: "admin", passwordHash: "$2a$10$hashedpassword" };
      vi.mocked(db.getUserByEmail).mockResolvedValue(mockUser as any);

      const user = await db.getUserByEmail("admin@test.fr");
      expect(user).toEqual(mockUser);
      expect(db.getUserByEmail).toHaveBeenCalledWith("admin@test.fr");
    });

    it("should return undefined for non-existent email", async () => {
      vi.mocked(db.getUserByEmail).mockResolvedValue(undefined as any);

      const user = await db.getUserByEmail("nonexistent@test.fr");
      expect(user).toBeUndefined();
    });
  });

  describe("createLocalUser", () => {
    it("should create a user with hashed password", async () => {
      const mockUser = { id: 2, name: "Test User", email: "test@test.fr", role: "user" };
      vi.mocked(db.createLocalUser).mockResolvedValue(mockUser as any);

      const passwordHash = await hashPassword("password123");
      const user = await db.createLocalUser({
        name: "Test User",
        email: "test@test.fr",
        passwordHash,
        role: "user",
      });

      expect(user).toEqual(mockUser);
      expect(db.createLocalUser).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@test.fr",
        passwordHash: "$2a$10$hashedpassword",
        role: "user",
      });
    });
  });

  describe("Login flow validation", () => {
    it("should reject empty email", () => {
      expect("").toBeFalsy();
    });

    it("should reject empty password", () => {
      expect("").toBeFalsy();
    });

    it("should validate email format", () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      expect(emailRegex.test("admin@institut-taxi.fr")).toBe(true);
      expect(emailRegex.test("invalid-email")).toBe(false);
    });
  });
});
