import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  listProspects, createProspect, updateProspect, deleteProspect, getProspectById,
  listStagiaires, createStagiaire, updateStagiaire, deleteStagiaire, getStagiaireById,
  listPaiementsByStagiaire, createPaiement, sumPaiementsByStagiaire,
} from "./db";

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
});

export type AppRouter = typeof appRouter;
