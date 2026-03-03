import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import type { Express, Request, Response } from "express";
import * as db from "./db";

const SALT_ROUNDS = 10;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET ?? "default-secret";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

async function createLocalSessionToken(user: { id: number; openId: string; name: string | null }): Promise<string> {
  const secretKey = getJwtSecret();
  const expiresInMs = ONE_YEAR_MS;
  const expirationSeconds = Math.floor((Date.now() + expiresInMs) / 1000);

  return new SignJWT({
    openId: user.openId,
    appId: process.env.VITE_APP_ID || "local",
    name: user.name || "",
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(expirationSeconds)
    .sign(secretKey);
}

export function registerLocalAuthRoutes(app: Express) {
  // ─── Login ──────────────────────────────────────────────────────────────────
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: "Email et mot de passe requis" });
        return;
      }

      const user = await db.getUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: "Email ou mot de passe incorrect" });
        return;
      }

      if (!user.passwordHash) {
        res.status(401).json({ error: "Ce compte utilise une autre méthode de connexion. Contactez l'administrateur pour définir un mot de passe." });
        return;
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: "Email ou mot de passe incorrect" });
        return;
      }

      // Update last signed in
      await db.upsertUser({ openId: user.openId, lastSignedIn: new Date() });

      // Create session token and set cookie
      const token = await createLocalSessionToken(user);
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error: any) {
      console.error("[Auth] Login failed:", error);
      res.status(500).json({ error: "Erreur lors de la connexion" });
    }
  });

  // ─── Register (admin only, called from tRPC, but also available as API) ────
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { name, email, password, role, phone, poste } = req.body;

      if (!name || !email || !password) {
        res.status(400).json({ error: "Nom, email et mot de passe requis" });
        return;
      }

      // Check if email already exists
      const existing = await db.getUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: "Un utilisateur avec cet email existe déjà" });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await db.createLocalUser({
        name,
        email,
        passwordHash,
        role: role || "user",
        phone,
        poste,
      });

      res.json({ success: true, user });
    } catch (error: any) {
      console.error("[Auth] Register failed:", error);
      res.status(500).json({ error: "Erreur lors de la création du compte" });
    }
  });

  // ─── Seed admin if no users exist ──────────────────────────────────────────
  seedDefaultAdmin();
}

async function seedDefaultAdmin() {
  try {
    const count = await db.countUsers();
    if (count === 0) {
      const passwordHash = await hashPassword("admin123");
      await db.createLocalUser({
        name: "Administrateur",
        email: "admin@institut-taxi.fr",
        passwordHash,
        role: "admin",
      });
      console.log("[Auth] Compte admin par défaut créé: admin@institut-taxi.fr / admin123");
    }
  } catch (error) {
    console.error("[Auth] Failed to seed default admin:", error);
  }
}
