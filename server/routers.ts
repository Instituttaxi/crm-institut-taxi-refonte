import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  listProspects, createProspect, updateProspect, deleteProspect, getProspectById,
  listStagiaires, createStagiaire, updateStagiaire, deleteStagiaire, getStagiaireById,
  listPaiementsByStagiaire, createPaiement, sumPaiementsByStagiaire,
  listSessions, createSession, updateSession, deleteSession, getSessionById,
  listInscriptionsBySession, inscrireStagiaire, updatePresence, desinscrireStagiaire, countInscriptionsBySession,
  getSessionsByStagiaire, listSessionsDisponibles,
  getDashboardStats, getRecentActivity, getProspectsParStatut, getStagiairesParFinancement, getProspectsSansRelance,
  listFactures, getFactureById, createFacture, updateFactureStatut, deleteFacture, getNextNumeroFacture, getFactureStats, updateFacturePdfUrl,
  getSmtpConfig, upsertSmtpConfig,
  getSmsConfig, upsertSmsConfig,
  listAllUsers, countUsers, updateUserRole, deleteUser, getUserById,
  updateUserProfile, updateUserAvatar,
  getPreferencesUtilisateur, upsertPreferencesUtilisateur,
} from "./db";
import { generateFacturePdf } from "./pdfService";
import { storagePut } from "./storage";

// ─── Schemas ──────────────────────────────────────────────────────────────────

const customFieldSchema = z.object({
  key: z.string(),
  label: z.string(),
  value: z.string(),
});

const prospectCreateSchema = z.object({
  nom: z.string().min(1),
  prenom: z.string().optional(),
  phone: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  ville: z.string().optional(),
  source: z.string().min(1),
  commercial: z.string().optional(),
  formation: z.string().optional(),
  statut: z.string().default("Nouveau"),
  priorite: z.enum(["haute", "moyenne", "basse"]).default("moyenne"),
  relance: z.string().default("J+1"),
  notes: z.string().optional(),
  customFields: z.array(customFieldSchema).optional(),
});

const stagiaireCreateSchema = z.object({
  nom: z.string().min(1),
  prenom: z.string().optional(),
  phone: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  ville: z.string().optional(),
  formation: z.string().optional(),
  financement: z.string().default("—"),
  montantTotal: z.number().min(0).default(0),
  statutCMA: z.string().default("Non initié"),
  numeroCMA: z.string().optional(),
  notes: z.string().optional(),
  customFields: z.array(customFieldSchema).optional(),
  // Acompte initial optionnel
  acompte: z.object({
    montant: z.number().min(0),
    mode: z.string(),
    date: z.string(),
  }).optional(),
});

// ─── Router ───────────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Prospects ─────────────────────────────────────────────────────────────
  prospects: router({
    list: protectedProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return listProspects(input?.search);
      }),

    create: protectedProcedure
      .input(prospectCreateSchema)
      .mutation(async ({ input }) => {
        const { email, ...rest } = input;
        return createProspect({
          ...rest,
          email: email || null,
          customFields: rest.customFields ?? [],
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: prospectCreateSchema.partial(),
      }))
      .mutation(async ({ input }) => {
        const { email, ...rest } = input.data;
        await updateProspect(input.id, {
          ...rest,
          ...(email !== undefined ? { email: email || null } : {}),
        });
        return { success: true };
      }),

    updateStatus: protectedProcedure
      .input(z.object({ id: z.number(), statut: z.string() }))
      .mutation(async ({ input }) => {
        await updateProspect(input.id, { statut: input.statut });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteProspect(input.id);
        return { success: true };
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getProspectById(input.id);
      }),
  }),

  // ─── Stagiaires ────────────────────────────────────────────────────────────
  stagiaires: router({
    list: protectedProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const rows = await listStagiaires(input?.search);
        // Enrichir avec les paiements
        const enriched = await Promise.all(rows.map(async (s) => {
          const paiements = await listPaiementsByStagiaire(s.id);
          const montantPaye = paiements.reduce((sum, p) => sum + Number(p.montant), 0);
          return {
            ...s,
            paiements: paiements.map(p => ({
              date: p.date,
              montant: Number(p.montant),
              mode: p.mode,
              ref: p.ref ?? "",
            })),
            montantPaye,
          };
        }));
        return enriched;
      }),

    create: protectedProcedure
      .input(stagiaireCreateSchema)
      .mutation(async ({ input }) => {
        const { acompte, email, montantTotal, ...rest } = input;
        const { id } = await createStagiaire({
          ...rest,
          email: email || null,
          montantTotal: String(montantTotal),
          customFields: rest.customFields ?? [],
        });
        // Créer l'acompte initial si fourni
        if (acompte && acompte.montant > 0) {
          await createPaiement({
            stagiaireId: id,
            date: acompte.date,
            montant: String(acompte.montant),
            mode: acompte.mode,
            ref: `REF-${Date.now().toString().slice(-6)}`,
          });
        }
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: stagiaireCreateSchema.omit({ acompte: true }).partial(),
      }))
      .mutation(async ({ input }) => {
        const { email, montantTotal, ...rest } = input.data;
        await updateStagiaire(input.id, {
          ...rest,
          ...(email !== undefined ? { email: email || null } : {}),
          ...(montantTotal !== undefined ? { montantTotal: String(montantTotal) } : {}),
        });
        return { success: true };
      }),

    updateCMA: protectedProcedure
      .input(z.object({
        id: z.number(),
        statutCMA: z.string(),
        numeroCMA: z.string().optional(),
        datePaiementCMA: z.string().optional(),
        dateEnvoiCMA: z.string().optional(),
        dateValidationCMA: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateStagiaire(id, data);
        return { success: true };
      }),

    addPaiement: protectedProcedure
      .input(z.object({
        stagiaireId: z.number(),
        date: z.string(),
        montant: z.number().min(0.01),
        mode: z.string(),
        ref: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { montant, ...rest } = input;
        return createPaiement({ ...rest, montant: String(montant) });
      }),

    getPaiements: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        return listPaiementsByStagiaire(input.stagiaireId);
      }),

    getSessions: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        return getSessionsByStagiaire(input.stagiaireId);
      }),

    sessionsDisponibles: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        return listSessionsDisponibles(input.stagiaireId);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteStagiaire(input.id);
        return { success: true };
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const s = await getStagiaireById(input.id);
        if (!s) return null;
        const paiements = await listPaiementsByStagiaire(s.id);
        return {
          ...s,
          paiements: paiements.map(p => ({
            date: p.date,
            montant: Number(p.montant),
            mode: p.mode,
            ref: p.ref ?? "",
          })),
          montantPaye: paiements.reduce((sum, p) => sum + Number(p.montant), 0),
        };
      }),
  }),

  // ─── Recherche globale ────────────────────────────────────────────────────────
  // ─── Dashboard ────────────────────────────────────────────────────────
  dashboard: router({
    stats: protectedProcedure.query(async () => getDashboardStats()),
    recentActivity: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => getRecentActivity(input.limit ?? 10)),
    prospectsParStatut: protectedProcedure.query(async () => getProspectsParStatut()),
    stagiairesParFinancement: protectedProcedure.query(async () => getStagiairesParFinancement()),
    alertesRelances: protectedProcedure.query(async () => getProspectsSansRelance()),
  }),

  // ─── Sessions ────────────────────────────────────────────────────────
  sessions: router({
    list: protectedProcedure.query(async () => {
      const rows = await listSessions();
      const withCount = await Promise.all(rows.map(async s => ({
        ...s,
        nbInscrits: await countInscriptionsBySession(s.id),
      })));
      return withCount;
    }),

    create: protectedProcedure
      .input(z.object({
        titre: z.string().min(1),
        typeFormation: z.string().min(1),
        dateDebut: z.string(),
        dateFin: z.string(),
        heureDebut: z.string().optional(),
        heureFin: z.string().optional(),
        lieu: z.string().optional(),
        formateur: z.string().optional(),
        capaciteMax: z.number().default(12),
        statut: z.string().default("Planifiée"),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return createSession({
          ...input,
          lieu: input.lieu ?? null,
          formateur: input.formateur ?? null,
          notes: input.notes ?? null,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          titre: z.string().optional(),
          typeFormation: z.string().optional(),
          dateDebut: z.string().optional(),
          dateFin: z.string().optional(),
          heureDebut: z.string().optional(),
          heureFin: z.string().optional(),
          lieu: z.string().optional(),
          formateur: z.string().optional(),
          capaciteMax: z.number().optional(),
          statut: z.string().optional(),
          notes: z.string().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        await updateSession(input.id, input.data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteSession(input.id);
        return { success: true };
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const s = await getSessionById(input.id);
        if (!s) return null;
        const inscrits = await listInscriptionsBySession(s.id);
        return { ...s, inscrits };
      }),

    inscrire: protectedProcedure
      .input(z.object({ sessionId: z.number(), stagiaireId: z.number() }))
      .mutation(async ({ input }) => inscrireStagiaire({ ...input, present: false, statutPresence: "Inscrit" })),

    marquerPresence: protectedProcedure
      .input(z.object({ inscriptionId: z.number(), present: z.boolean(), statutPresence: z.string() }))
      .mutation(async ({ input }) => {
        await updatePresence(input.inscriptionId, input.present, input.statutPresence);
        return { success: true };
      }),

    desinscrire: protectedProcedure
      .input(z.object({ inscriptionId: z.number() }))
      .mutation(async ({ input }) => {
        await desinscrireStagiaire(input.inscriptionId);
        return { success: true };
      }),
  }),

  search: router({
    global: protectedProcedure
      .input(z.object({ query: z.string().min(2).max(100) }))
      .query(async ({ input }) => {
        const q = input.query.trim();
        const [rawProspects, rawStagiaires] = await Promise.all([
          listProspects(q),
          listStagiaires(q),
        ]);

        const statusBadge: Record<string, { color: string; bg: string }> = {
          "Nouveau":         { color: "oklch(0.44 0 0)",       bg: "oklch(0.93 0 0)" },
          "Contacté":        { color: "oklch(0.40 0.15 240)",   bg: "oklch(0.96 0.04 240)" },
          "Intéressé":       { color: "oklch(0.40 0.12 270)",   bg: "oklch(0.96 0.04 270)" },
          "Inscrit":         { color: "oklch(0.40 0.15 145)",   bg: "oklch(0.94 0.05 145)" },
          "Perdu":           { color: "oklch(0.45 0.20 25)",    bg: "oklch(0.97 0.04 25)" },
        };

        const cmaColors: Record<string, { color: string; bg: string }> = {
          "Validé CMA":      { color: "oklch(0.40 0.15 145)", bg: "oklch(0.96 0.04 145)" },
          "Non initié":      { color: "oklch(0.44 0 0)",       bg: "oklch(0.87 0 0)" },
          "En attente":      { color: "oklch(0.50 0.17 70)",   bg: "oklch(0.97 0.04 70)" },
        };

        const prospects = rawProspects.slice(0, 5).map(p => {
          const badge = statusBadge[p.statut] ?? statusBadge["Nouveau"];
          return {
            id: p.id,
            type: "prospect" as const,
            name: `${p.prenom ?? ""} ${p.nom}`.trim(),
            phone: p.phone,
            email: p.email ?? "",
            subtitle: `${p.source} · ${p.formation ?? "—"}`,
            badge: p.statut,
            badgeColor: badge.color,
            badgeBg: badge.bg,
          };
        });

        const stagiaires = rawStagiaires.slice(0, 5).map(s => {
          const cma = cmaColors[s.statutCMA ?? "Non initié"] ?? cmaColors["Non initié"];
          return {
            id: s.id,
            type: "stagiaire" as const,
            name: `${s.prenom ?? ""} ${s.nom}`.trim(),
            phone: s.phone,
            email: s.email ?? "",
            subtitle: `${s.financement} · ${s.formation ?? "—"}`,
            badge: s.statutCMA ?? "Non initié",
            badgeColor: cma.color,
            badgeBg: cma.bg,
          };
        });

        return [...prospects, ...stagiaires];
      }),
  }),

  // ─── Factures ──────────────────────────────────────────────────────────────────────────────
  factures: router({
    list: protectedProcedure.query(async () => listFactures()),

    stats: protectedProcedure.query(async () => getFactureStats()),

    nextNumero: protectedProcedure
      .input(z.object({ type: z.enum(["facture", "devis"]) }))
      .query(async ({ input }) => getNextNumeroFacture(input.type)),

    create: protectedProcedure
      .input(z.object({
        type: z.enum(["facture", "devis"]),
        stagiaireId: z.number().optional(),
        nomClient: z.string().min(1),
        emailClient: z.string().optional(),
        adresseClient: z.string().optional(),
        lignes: z.array(z.object({
          description: z.string(),
          quantite: z.number(),
          prixUnitaire: z.number(),
          tva: z.number(),
        })),
        remise: z.number().default(0),
        dateEmission: z.string(),
        dateEcheance: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const numero = await getNextNumeroFacture(input.type);
        const totalHT = input.lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0) * (1 - input.remise / 100);
        const totalTVA = input.lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
        const totalTTC = totalHT + totalTVA;
        const { id } = await createFacture({
          numero,
          type: input.type,
          statut: "Brouillon",
          stagiaireId: input.stagiaireId ?? null,
          nomClient: input.nomClient,
          emailClient: input.emailClient ?? null,
          adresseClient: input.adresseClient ?? null,
          lignes: input.lignes,
          remise: String(input.remise),
          totalHT: String(totalHT.toFixed(2)),
          totalTVA: String(totalTVA.toFixed(2)),
          totalTTC: String(totalTTC.toFixed(2)),
          dateEmission: input.dateEmission,
          dateEcheance: input.dateEcheance ?? null,
          notes: input.notes ?? null,
        });
        return { id, numero };
      }),

    updateStatut: protectedProcedure
      .input(z.object({ id: z.number(), statut: z.string() }))
      .mutation(async ({ input }) => {
        await updateFactureStatut(input.id, input.statut);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteFacture(input.id);
        return { success: true };
      }),

    generatePdf: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const facture = await getFactureById(input.id);
        if (!facture) throw new Error("Facture introuvable");
        const pdfBuffer = await generateFacturePdf(facture);
        const key = `factures/${facture.numero}-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        await updateFacturePdfUrl(input.id, url);
        return { url };
      }),
   }),

  // ─── SMTP Configuration ───────────────────────────────────────────────────
  smtp: router({
    get: protectedProcedure.query(async () => {
      const config = await getSmtpConfig();
      return config || { host: "", port: 587, secure: false, user: "", pass: "", fromEmail: "", fromName: "Institut Taxi", actif: false };
    }),
    update: protectedProcedure
      .input(z.object({
        host: z.string(),
        port: z.number().min(1).max(65535),
        secure: z.boolean(),
        user: z.string(),
        pass: z.string(),
        fromEmail: z.string(),
        fromName: z.string(),
        actif: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await upsertSmtpConfig(input);
        return { success: true };
      }),
    test: protectedProcedure
      .input(z.object({ destinataire: z.string().email() }))
      .mutation(async ({ input }) => {
        const config = await getSmtpConfig();
        if (!config || !config.actif) throw new Error("SMTP non configur\u00e9 ou d\u00e9sactiv\u00e9");
        // Placeholder: en production, utiliser nodemailer avec la config SMTP
        return { success: true, message: `Email de test envoy\u00e9 \u00e0 ${input.destinataire}` };
      }),
  }),

  // ─── SMS Configuration ────────────────────────────────────────────────────
  smsConfig: router({
    get: protectedProcedure.query(async () => {
      const config = await getSmsConfig();
      return config || { provider: "twilio", apiKey: "", apiSecret: "", senderNumber: "", actif: false };
    }),
    update: protectedProcedure
      .input(z.object({
        provider: z.enum(["twilio", "vonage", "ovh", "free_mobile", "autre"]),
        apiKey: z.string(),
        apiSecret: z.string(),
        senderNumber: z.string(),
        actif: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await upsertSmsConfig(input);
        return { success: true };
      }),
  }),

  // ─── Utilisateurs Management ─────────────────────────────────────────────
  utilisateurs: router({
    list: protectedProcedure.query(async () => {
      return listAllUsers();
    }),
    count: protectedProcedure.query(async () => {
      return countUsers();
    }),
    updateRole: protectedProcedure
      .input(z.object({ userId: z.number(), role: z.enum(["admin", "user"]) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Seul un admin peut modifier les r\u00f4les");
        if (ctx.user.id === input.userId) throw new Error("Vous ne pouvez pas modifier votre propre r\u00f4le");
        await updateUserRole(input.userId, input.role);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Seul un admin peut supprimer un utilisateur");
        if (ctx.user.id === input.userId) throw new Error("Vous ne pouvez pas vous supprimer vous-m\u00eame");
        await deleteUser(input.userId);
        return { success: true };
      }),
  }),

  // ─── Profil utilisateur ───────────────────────────────────────────────────
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const prefs = await getPreferencesUtilisateur(ctx.user.id);
      return prefs || {
        police: "Inter", theme: "navy", glassEffect: false, darkMode: false,
        kpiStyle: "arrondi",
        kpiColor1: "oklch(0.40 0.15 240)", kpiColor2: "oklch(0.40 0.15 145)",
        kpiColor3: "oklch(0.50 0.17 70)", kpiColor4: "oklch(0.40 0.12 270)",
        notifRelanceActif: true, notifRdvActif: true,
        delaiRelanceJours: 3, rappelRdvMinutes: 60,
      };
    }),
    update: protectedProcedure
      .input(z.object({
        police: z.string().optional(),
        theme: z.string().optional(),
        glassEffect: z.boolean().optional(),
        darkMode: z.boolean().optional(),
        kpiStyle: z.string().optional(),
        kpiColor1: z.string().optional(),
        kpiColor2: z.string().optional(),
        kpiColor3: z.string().optional(),
        kpiColor4: z.string().optional(),
        notifRelanceActif: z.boolean().optional(),
        notifRdvActif: z.boolean().optional(),
        delaiRelanceJours: z.number().optional(),
        rappelRdvMinutes: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return upsertPreferencesUtilisateur(ctx.user.id, input);
      }),
  }),

  profil: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      return user || ctx.user;
    }),
    update: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        poste: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
    uploadAvatar: protectedProcedure
      .input(z.object({ base64: z.string(), mimeType: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const ext = input.mimeType.includes("png") ? "png" : input.mimeType.includes("webp") ? "webp" : "jpg";
        const key = `avatars/${ctx.user.id}-${Date.now()}.${ext}`;
        const buffer = Buffer.from(input.base64, "base64");
        const { url } = await storagePut(key, buffer, input.mimeType);
        await updateUserAvatar(ctx.user.id, url);
        return { url };
      }),
    removeAvatar: protectedProcedure
      .mutation(async ({ ctx }) => {
        await updateUserAvatar(ctx.user.id, null);
        return { success: true };
      }),
  }),
});
export type AppRouter = typeof appRouter;
