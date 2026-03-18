import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  listProspects, createProspect, updateProspect, deleteProspect, getProspectById,
  listStagiaires, createStagiaire, updateStagiaire, deleteStagiaire, getStagiaireById,
  listPaiementsByStagiaire, createPaiement, updatePaiement, deletePaiement, sumPaiementsByStagiaire,
  listSessions, createSession, updateSession, deleteSession, getSessionById,
  listInscriptionsBySession, inscrireStagiaire, updatePresence, desinscrireStagiaire, countInscriptionsBySession,
  getSessionsByStagiaire, listSessionsDisponibles,
  getDashboardStats, getRecentActivity, getProspectsParStatut, getStagiairesParFinancement, getProspectsSansRelance,
  listFactures, getFactureById, createFacture, updateFactureStatut, deleteFacture, getNextNumeroFacture, getFactureStats, updateFacturePdfUrl, getNextNumeroContrat,
  getOrganismeSettings, upsertOrganismeSettings,
  getDocuments, createDocument, updateDocumentStatut,
  getProgrammesBySession, createProgramme, updateProgramme, deleteProgramme,
  getQuestionsByProgramme, createQuestion, updateQuestion, deleteQuestion,
  getSousFichesByStagiaire, createSousFiche,
  getFormationsCatalogue, getFormationById, createFormation, updateFormation, deleteFormation,
  listPartenaires, createPartenaire, updatePartenaire, deletePartenaire, getPartenaireById,
  archiveEntity, restoreEntity, deletePermanently, listArchived,
  listFormateurs, createFormateur, updateFormateur, deleteFormateur,
  listPlanningsTheoriques, getPlanningTheoriqueById, createPlanningTheorique, updatePlanningTheorique, deletePlanningTheorique,
  getCreneauxByPlanning, createCreneauxTheoriquesBatch, deleteCreneauxByPlanning,
  listPlanningsPratiques, getPlanningPratiqueById, createPlanningPratique, updatePlanningPratique, deletePlanningPratique,
  getCreneauxPratiquesByPlanning, createCreneauxPratiquesBatch, deleteCreneauxByPlanningPratique, updateCreneauPratique,
  getSmtpConfig, upsertSmtpConfig,
  getSmsConfig, upsertSmsConfig,
  listAllUsers, countUsers, updateUserRole, deleteUser, getUserById,
  updateUserProfile, updateUserAvatar,
  getPreferencesUtilisateur, upsertPreferencesUtilisateur,
  updateSessionFlyer, getSessionFlyer,
  listDocumentTemplates, getDocumentTemplate, createDocumentTemplate, updateDocumentTemplate, deleteDocumentTemplate,
  listGeneratedDocuments, createGeneratedDocument, deleteGeneratedDocument, getGeneratedDocument,
  getSessionsParSemaine, getRendezVousSemaine, getTopFormations,
  listRdvByStagiaire, createRdvStagiaire, updateRdvStagiaire, deleteRdvStagiaire, listRdvStagiairesWeek,
  listAllInscriptions, getSessionKpi,
} from "./db";
import { generateFacturePdf, generateEmargementPdf, generatePartenairesPdf, generatePlanningTheoriquePdf, generatePlanningPratiquePdf } from "./pdfService";
import { generateQualiopiDocument, generateSituationFinanciere, DOC_TYPE_INFO, type QualiopiDocType, type OrganismeData, type StagiaireData, type SessionData, type PaiementData } from "./qualiopiDocService";
import { iaChat, getIaSuggestions } from "./iaAssistant";
import { storagePut } from "./storage";
import { sendEmail, buildPartenairesEmailHtml } from "./emailService";
import { processRdvReminders, scheduleRdvNotifications } from "./rappelRdvService";
import { getNotificationsForProspect, createRdvNotification, updateRdvNotificationStatus, getUserByEmail, createLocalUser, updateUserFull, updateUserPassword } from "./db";
import { hashPassword } from "./localAuth";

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
  adresse: z.string().optional(),
  codePostal: z.string().optional(),
  ville: z.string().optional(),
  source: z.string().min(1),
  commercial: z.string().optional(),
  formation: z.string().optional(),
  zone: z.string().max(8).optional(),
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
  adresse: z.string().optional(),
  codePostal: z.string().optional(),
  ville: z.string().optional(),
  formation: z.string().optional(),
  financement: z.string().optional(),
  formule: z.string().optional(),
  dureePersonnalisee: z.number().int().positive().optional(),
  montantTotal: z.number().min(0).default(0),
  statutCMA: z.string().default("Non initié"),
  numeroCMA: z.string().optional(),
  statutExamenTheorique: z.enum(["en_attente", "reussi", "echoue"]).optional(),
  // FCO / Mobilité
  dateNaissance: z.string().optional(),
  lieuNaissance: z.string().optional(),
  numCarteProf: z.string().optional(),
  prefectureDelivrance: z.string().optional(),
  typeFormationFCO: z.string().optional(),
  dateAttestationFCO: z.string().optional(),
  notes: z.string().optional(),
  customFields: z.array(customFieldSchema).optional(),
  documentsDossier: z.record(z.string(), z.boolean()).optional(),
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

    // Relances
    addRelance: protectedProcedure
      .input(z.object({
        prospectId: z.number(),
        type: z.string(), // "telephone", "email", "sms", "courrier"
        motif: z.string().optional(), // "documents_manquants", "financement", etc.
        notes: z.string().optional(),
        resultat: z.string().optional(), // "repondu", "pas_repondu", "messagerie", "rappeler"
      }))
      .mutation(async ({ ctx, input }) => {
        const { addRelance } = await import("./db");
        return addRelance({
          prospectId: input.prospectId,
          type: input.type,
          motif: input.motif ?? null,
          notes: input.notes ?? null,
          resultat: input.resultat ?? null,
          auteur: ctx.user.name || "Utilisateur",
        });
      }),

    listRelances: protectedProcedure
      .input(z.object({ prospectId: z.number() }))
      .query(async ({ input }) => {
        const { listRelancesByProspect } = await import("./db");
        return listRelancesByProspect(input.prospectId);
      }),

    updateRdvStatut: protectedProcedure
      .input(z.object({
        id: z.number(),
        rdvStatut: z.enum(["prevu", "effectue", "annule", "archive"]),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const { relanceHistory } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        await db.update(relanceHistory).set({ rdvStatut: input.rdvStatut }).where(eq(relanceHistory.id, input.id));
        return { success: true };
      }),

    // ── Notifications de rappel RDV ──
    listNotifications: protectedProcedure
      .input(z.object({ prospectId: z.number() }))
      .query(async ({ input }) => {
        return getNotificationsForProspect(input.prospectId);
      }),

    scheduleRdvReminder: protectedProcedure
      .input(z.object({
        relanceId: z.number(),
        prospectId: z.number(),
        scheduledFor: z.string(), // ISO date string
      }))
      .mutation(async ({ input }) => {
        const result = await createRdvNotification({
          relanceId: input.relanceId,
          prospectId: input.prospectId,
          type: "email",
          status: "pending",
          scheduledFor: new Date(input.scheduledFor),
        });
        return result;
      }),

    cancelRdvReminder: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        await updateRdvNotificationStatus(input.notificationId, "cancelled");
        return { success: true };
      }),

    // Trigger manual processing of RDV reminders
    processReminders: protectedProcedure
      .mutation(async () => {
        return processRdvReminders();
      }),

    // Convertir un prospect en stagiaire et l'inscrire dans une session
    inscrireEnSession: protectedProcedure
      .input(z.object({
        prospectId: z.number(),
        sessionId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const prospect = await getProspectById(input.prospectId);
        if (!prospect) throw new Error("Prospect introuvable");

        // ── 1. Bloquer la double conversion ──────────────────────────────────
        // Chercher un stagiaire existant avec le même email ou téléphone
        const existingStagiaires = await listStagiaires();
        const alreadyExists = existingStagiaires.find(s =>
          (prospect.email && s.email && s.email.toLowerCase() === prospect.email.toLowerCase()) ||
          (prospect.phone && s.phone && s.phone === prospect.phone)
        );

        let stagiaireId: number;

        if (alreadyExists) {
          // Réutiliser le stagiaire existant sans en créer un doublon
          stagiaireId = alreadyExists.id;
        } else {
          // ── 2. Créer le stagiaire avec tous les champs du prospect ──────────
          const result = await createStagiaire({
            nom: prospect.nom,
            prenom: prospect.prenom ?? null,
            phone: prospect.phone,
            email: prospect.email ?? null,
            adresse: prospect.adresse ?? null,
            codePostal: prospect.codePostal ?? null,
            ville: prospect.ville ?? null,
            formation: prospect.formation ?? null,
            montantTotal: "0",
            statutCMA: "Non initié",
            notes: prospect.notes ?? null,
            customFields: (prospect.customFields as any) ?? [],
            // ── 3. Lien de traçabilité vers le prospect d'origine ─────────────
            prospectId: prospect.id,
          });
          stagiaireId = result.id;
        }

        // Inscrire le stagiaire dans la session
        await inscrireStagiaire({
          sessionId: input.sessionId,
          stagiaireId,
          present: false,
          statutPresence: "Inscrit",
        });

        // Archiver le prospect (retrait du pipeline actif) et noter la conversion
        await updateProspect(input.prospectId, { statut: "Inscrit" });
        await archiveEntity("prospect", input.prospectId);

        // Historique automatique : enregistrer la conversion dans relance_history
        const { addRelance } = await import("./db");
        const session = await getSessionById(input.sessionId);
        await addRelance({
          prospectId: input.prospectId,
          type: "conversion",
          motif: "conversion_stagiaire",
          notes: `Prospect converti en stagiaire${session ? ` — Session : ${session.titre ?? ("#" + session.id)}` : ""}`,
          resultat: "converti",
          auteur: "Système",
        });

        return { stagiaireId, success: true, wasExisting: !!alreadyExists };
      }),

    envoyerDocumentsInscription: protectedProcedure
      .input(z.object({
        prospectEmail: z.string().email(),
        prospectPrenom: z.string(),
        formation: z.string().optional(),
        documentsRequis: z.array(z.string()),
      }))
      .mutation(async ({ input }) => {
        console.log("[DEBUT envoyerDocumentsInscription]");
        console.log("prospectEmail:", input.prospectEmail);
        console.log("SMTP_FROM:", process.env.SMTP_FROM ?? "(non défini)");

        try {
          if (!input.prospectEmail) {
            throw new Error("Ce prospect n'a pas d'email");
          }

          const organisme = await getOrganismeSettings();
          // replyTo = adresse Gmail d'envoi (SMTP_USER) pour que le prospect réponde directement à taxi.institut@gmail.com
          const adminEmail = process.env.SMTP_USER ?? organisme?.email ?? process.env.SMTP_FROM ?? "";
          const orgNom = (organisme?.nom && organisme.nom !== "Institut Taxi Test") ? organisme.nom : (process.env.VITE_APP_TITLE ?? "Institut Taxi");

          const docsList = input.documentsRequis.map(d => `<li style="margin-bottom:6px">${d}</li>`).join("");
          const html = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#222">
              <h2 style="color:#1a1a1a">Documents d'inscription — ${input.formation || 'Formation Taxi/VTC'}</h2>
              <p>Bonjour ${input.prospectPrenom},</p>
              <p>Suite à notre échange, nous vous invitons à nous transmettre les documents nécessaires à votre inscription à la formation <strong>${input.formation || 'Taxi/VTC'}</strong>.</p>
              <p><strong>Documents à fournir :</strong></p>
              <ul>${docsList}</ul>
              <p>Merci de nous les transmettre en répondant directement à cet email.</p>
              <p>Cordialement,<br/><strong>${orgNom}</strong></p>
            </div>
          `;

          console.log("[envoyerDocumentsInscription] adminEmail:", adminEmail);
          console.log("[envoyerDocumentsInscription] orgNom:", orgNom);

          const result = await sendEmail({
            to: input.prospectEmail,
            subject: `Documents d'inscription - ${input.formation || 'Formation Taxi/VTC'} - ${orgNom}`,
            html,
            replyTo: adminEmail || undefined,
          });

          console.log("[envoyerDocumentsInscription] EMAIL ENVOYÉ:", result);
          return { success: true };
        } catch (err: any) {
          console.error("[ERREUR COMPLETE envoyerDocumentsInscription]:", err?.message ?? err);
          console.error("[ERREUR STACK]:", err?.stack);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: err?.message ?? "Erreur lors de l'envoi de l'email",
          });
        }
      }),

    envoyerRelance: protectedProcedure
      .input(z.object({
        prospectId: z.number(),
        prospectEmail: z.string().email(),
        prospectPrenom: z.string(),
        formation: z.string().optional(),
        sujet: z.string(),
        contenu: z.string(),
        motif: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { sendEmail } = await import("./emailService");
        const { addRelance, getOrganismeSettings } = await import("./db");
        const org = await getOrganismeSettings();
        const orgNom = org?.nom ?? "Institut Taxi";
        const adminEmail = process.env.SMTP_USER ?? "taxi.institut@gmail.com";

        const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 22px;">📋 ${input.sujet}</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${orgNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px;">Bonjour <strong>${input.prospectPrenom}</strong>,</p>
    <div style="line-height: 1.7; white-space: pre-wrap;">${input.contenu.replace(/\n/g, '<br>')}</div>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">Cordialement,<br><strong>${orgNom}</strong></p>
  </div>
</body>
</html>`;

        await sendEmail({
          to: input.prospectEmail,
          subject: input.sujet,
          html,
          replyTo: adminEmail,
        });

        // Enregistrer dans l'historique
        await addRelance({
          prospectId: input.prospectId,
          type: "email",
          motif: input.motif ?? null,
          notes: input.notes ?? null,
          resultat: null,
          auteur: ctx.user.name || "Utilisateur",
        });

        return { success: true };
      }),

    envoyerConfirmationRdv: protectedProcedure
      .input(z.object({
        prospectId: z.number(),
        prospectEmail: z.string().email(),
        prospectPrenom: z.string(),
        rdvNotes: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { sendEmail } = await import("./emailService");
        const { addRelance, getOrganismeSettings } = await import("./db");
        const org = await getOrganismeSettings();
        const orgNom = org?.nom ?? "Institut Taxi";
        const adminEmail = process.env.SMTP_USER ?? "taxi.institut@gmail.com";

        const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 22px;">&#128197; Confirmation de rendez-vous</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${orgNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px;">Bonjour <strong>${input.prospectPrenom}</strong>,</p>
    <p>Nous vous confirmons votre rendez-vous :</p>
    <div style="background: #f9fafb; border-left: 4px solid #1e2d5a; padding: 16px; border-radius: 0 8px 8px 0; margin: 16px 0; white-space: pre-wrap; font-size: 14px; line-height: 1.6;">${input.rdvNotes.replace(/\n/g, '<br>')}</div>
    <p style="margin-top: 24px; color: #666; font-size: 14px;">&#192; bient&#244;t,<br><strong>${orgNom}</strong></p>
  </div>
</body>
</html>`;

        await sendEmail({
          to: input.prospectEmail,
          subject: `Confirmation de rendez-vous - ${orgNom}`,
          html,
          replyTo: adminEmail,
        });

        await addRelance({
          prospectId: input.prospectId,
          type: "email",
          motif: "rdv_confirme",
          notes: `Confirmation RDV envoyée par email`,
          resultat: null,
          auteur: ctx.user.name || "Utilisateur",
        });

        return { success: true };
      }),
  }),

  // ─── Stagiaires ────────────────────────────────────────────────────────────
  stagiaires: router({
    list: protectedProcedure
      .input(z.object({ search: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const rows = await listStagiaires(input?.search);
        // Enrichir avec paiements + inscription (sessionId, sessionTitre, financement)
        const { getDb } = await import("./db");
        const { inscriptionsSessions: insc, sessions: sess } = await import("../drizzle/schema");
        const { eq, desc } = await import("drizzle-orm");
        const db = await getDb();
        const enriched = await Promise.all(rows.map(async (s) => {
          const paiements = await listPaiementsByStagiaire(s.id);
          const montantPaye = paiements.reduce((sum, p) => sum + Number(p.montant), 0);
          // Dernière inscription
          let sessionId: number | null = null;
          let sessionTitre: string | null = null;
          let inscriptionFinancement: string | null = null;
          if (db) {
            const inscriptions = await db.select({
              sessionId: insc.sessionId,
              financement: insc.financement,
              sessionTitre: sess.titre,
              sessionTypeFormation: sess.typeFormation,
              formationSuivie: insc.formationSuivie,
              creneau: insc.creneau,
              statutPresence: insc.statutPresence,
              resultatExamen: insc.resultatExamen,
              dateInscription: insc.createdAt,
              statut: insc.statut,
            })
            .from(insc)
            .innerJoin(sess, eq(insc.sessionId, sess.id))
            .where(eq(insc.stagiaireId, s.id))
            .orderBy(desc(insc.createdAt))
            .limit(1);
            if (inscriptions.length > 0) {
              sessionId = inscriptions[0].sessionId;
              sessionTitre = inscriptions[0].sessionTitre;
              inscriptionFinancement = inscriptions[0].financement ?? null;
              (s as any)._inscriptionCreneau = inscriptions[0].creneau;
              (s as any)._sessionTypeFormation = inscriptions[0].sessionTypeFormation;
              (s as any)._formationSuivie = inscriptions[0].formationSuivie;
              (s as any)._statutPresence = inscriptions[0].statutPresence;
              (s as any)._resultatExamen = inscriptions[0].resultatExamen;
              (s as any)._dateInscription = inscriptions[0].dateInscription;
              (s as any)._inscriptionStatut = inscriptions[0].statut;
            }
          }
          return {
            ...s,
            paiements: paiements.map(p => ({
              date: p.date,
              montant: Number(p.montant),
              mode: p.mode,
              ref: p.ref ?? "",
            })),
            montantPaye,
            sessionId,
            sessionTitre,
            inscriptionFinancement,
            inscriptionCreneau: (s as any)._inscriptionCreneau ?? null,
            sessionTypeFormation: (s as any)._sessionTypeFormation ?? null,
            formationSuivie: (s as any)._formationSuivie ?? null,
            statutPresence: (s as any)._statutPresence ?? null,
            resultatExamen: (s as any)._resultatExamen ?? null,
            inscriptionStatut: (s as any)._inscriptionStatut ?? null,
            dateInscription: (s as any)._dateInscription ?? null,
          };
        }));
        return enriched;
      }),

    create: protectedProcedure
      .input(stagiaireCreateSchema)
      .mutation(async ({ input }) => {
        const { acompte, email, montantTotal, documentsDossier, ...rest } = input;
        const { id } = await createStagiaire({
          ...rest,
          email: email || null,
          montantTotal: String(montantTotal),
          customFields: rest.customFields ?? [],
          ...(documentsDossier ? { documentsDossier } : {}),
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

    updateDocumentsDossier: protectedProcedure
      .input(z.object({
        id: z.number(),
        documentsDossier: z.record(z.string(), z.boolean()),
      }))
      .mutation(async ({ input }) => {
        await updateStagiaire(input.id, { documentsDossier: input.documentsDossier as Record<string, boolean> });
        return { success: true };
      }),

    updateReglementInterieur: protectedProcedure
      .input(z.object({
        id: z.number(),
        statut: z.enum(["Non remis", "Remis", "Signé"]),
      }))
      .mutation(async ({ input }) => {
        await updateStagiaire(input.id, { statutReglementInterieur: input.statut });
        return { success: true };
      }),

    updateLivretAccueil: protectedProcedure
      .input(z.object({
        id: z.number(),
        signe: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await updateStagiaire(input.id, { livretAccueilSigne: input.signe });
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
        sendRecu: z.boolean().optional().default(true),
      }))
      .mutation(async ({ input }) => {
        const { montant, sendRecu, ...rest } = input;
        const paiement = await createPaiement({ ...rest, montant: String(montant) });
        if (sendRecu !== false) {
          try {
            const [stagiaire, organisme, tousPaiements] = await Promise.all([
              getStagiaireById(input.stagiaireId),
              getOrganismeSettings(),
              listPaiementsByStagiaire(input.stagiaireId),
            ]);
            if (stagiaire?.email) {
              const orgNom = organisme?.nom ?? process.env.VITE_APP_TITLE ?? "Institut Taxi";
              const montantTotal = Number(stagiaire.montantTotal ?? 0);
              const totalPaye = tousPaiements.reduce((s, p) => s + Number(p.montant), 0);
              const reste = montantTotal > 0 ? Math.max(0, montantTotal - totalPaye) : 0;
              const dateFormatted = new Date(input.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
              const lignesPaiements = tousPaiements.map(p =>
                `<tr><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${new Date(p.date).toLocaleDateString("fr-FR")}</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${Number(p.montant).toLocaleString("fr-FR")} \u20ac</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${p.mode}</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${p.ref ?? "\u2014"}</td></tr>`
              ).join("");
              const soldeLine = reste > 0
                ? `<div style="display:flex;justify-content:space-between;margin-top:6px"><span style="font-size:14px;color:#e53e3e">Reste \u00e0 payer</span><strong style="color:#e53e3e">${reste.toLocaleString("fr-FR")} \u20ac</strong></div>`
                : `<div style="color:#38a169;font-weight:bold;margin-top:8px">\u2713 Formation enti\u00e8rement r\u00e9gl\u00e9e</div>`;
              const totalBlock = montantTotal > 0
                ? `<table style="width:100%;border-collapse:collapse;margin:20px 0"><thead><tr style="background:#f5f5f5"><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">Date</th><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">Montant</th><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">Mode</th><th style="padding:8px 12px;text-align:left;font-size:12px;color:#888">R\u00e9f\u00e9rence</th></tr></thead><tbody>${lignesPaiements}</tbody></table><div style="border-top:2px solid #1a2744;padding-top:12px;display:flex;justify-content:space-between"><span style="font-size:14px;color:#333">Total pay\u00e9</span><strong style="color:#1a2744">${totalPaye.toLocaleString("fr-FR")} \u20ac / ${montantTotal.toLocaleString("fr-FR")} \u20ac</strong></div>${soldeLine}`
                : "";
              const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;background:#f9f9f9;margin:0;padding:0"><div style="max-width:600px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)"><div style="background:#1a2744;padding:28px 32px"><h1 style="color:#fff;margin:0;font-size:22px">${orgNom}</h1><p style="color:#c9a227;margin:6px 0 0;font-size:13px">Re\u00e7u de paiement</p></div><div style="padding:28px 32px"><p style="color:#333;font-size:15px">Bonjour <strong>${stagiaire.prenom ?? ""} ${stagiaire.nom}</strong>,</p><p style="color:#555;font-size:14px">Nous avons bien enregistr\u00e9 votre paiement du <strong>${dateFormatted}</strong>.</p><div style="background:#f0f4ff;border-radius:8px;padding:16px 20px;margin:20px 0"><div style="font-size:28px;font-weight:bold;color:#1a2744">${Number(montant).toLocaleString("fr-FR")} \u20ac</div><div style="color:#666;font-size:13px;margin-top:4px">Mode : ${input.mode}${input.ref ? " \u00b7 R\u00e9f. " + input.ref : ""}</div></div>${totalBlock}<p style="color:#888;font-size:12px;margin-top:28px">Ce re\u00e7u est g\u00e9n\u00e9r\u00e9 automatiquement par ${orgNom}.<br>Pour toute question : ${organisme?.email ?? ""}.</p></div></div></body></html>`;
              await sendEmail({
                to: stagiaire.email,
                subject: `Re\u00e7u de paiement \u2014 ${Number(montant).toLocaleString("fr-FR")} \u20ac \u2014 ${orgNom}`,
                html,
              });
            }
          } catch (e) {
            console.error("[addPaiement] Erreur envoi re\u00e7u email:", e);
          }
        }
        return paiement;
      }),

    getPaiements: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        return listPaiementsByStagiaire(input.stagiaireId);
      }),

    updatePaiement: protectedProcedure
      .input(z.object({
        id: z.number(),
        montant: z.number().min(0.01).optional(),
        date: z.string().optional(),
        mode: z.string().optional(),
        ref: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, montant, ...rest } = input;
        return updatePaiement(id, { ...rest, ...(montant !== undefined ? { montant: String(montant) } : {}) });
      }),

    deletePaiement: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return deletePaiement(input.id);
      }),

    updateMontantTotal: protectedProcedure
      .input(z.object({ id: z.number(), montantTotal: z.number().min(0) }))
      .mutation(async ({ input }) => {
        await updateStagiaire(input.id, { montantTotal: String(input.montantTotal) });
        return { success: true };
      }),

    getSessions: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        const rows = await getSessionsByStagiaire(input.stagiaireId);
        // Enrichir chaque inscription avec les paiements et montants
        const enriched = await Promise.all(rows.map(async (row) => {
          const paiements = await listPaiementsByStagiaire(input.stagiaireId);
          const montantTotal = Number(row.inscription.montantTotal ?? 0);
          const montantPaye = paiements.reduce((sum, p) => sum + Number(p.montant), 0);
          return {
            ...row,
            inscription: {
              ...row.inscription,
              montantTotal,
              montantPaye,
              paiements: paiements.map(p => ({ date: p.date, montant: Number(p.montant), mode: p.mode, ref: p.ref ?? "" })),
            },
          };
        }));
        return enriched;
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
        // Enrichir avec le nom, commercial et source du prospect d'origine si disponible
        let prospectNom: string | null = null;
        let prospectCommercial: string | null = null;
        let prospectSource: string | null = null;
        if (s.prospectId) {
          const prospect = await getProspectById(s.prospectId);
          if (prospect) {
            prospectNom = `${prospect.prenom ?? ""} ${prospect.nom}`.trim();
            prospectCommercial = prospect.commercial ?? null;
            prospectSource = prospect.source ?? null;
          }
        }
        return {
          ...s,
          paiements: paiements.map(p => ({
            id: p.id,
            date: p.date,
            montant: Number(p.montant),
            mode: p.mode,
            ref: p.ref ?? "",
          })),
          montantPaye: paiements.reduce((sum, p) => sum + Number(p.montant), 0),
          prospectNom,
          prospectCommercial,
          prospectSource,
        };
      }),
    situationFinanciere: protectedProcedure
      .input(z.object({
        stagiaireId: z.number(),
        sessionId: z.number(),
        paiementJusquAuId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const [stagiaire, session, orgSettings, allPaiements] = await Promise.all([
          getStagiaireById(input.stagiaireId),
          getSessionById(input.sessionId),
          getOrganismeSettings(),
          listPaiementsByStagiaire(input.stagiaireId),
        ]);
        if (!stagiaire || !session || !orgSettings) throw new TRPCError({ code: "NOT_FOUND" });
        // Filtrer les paiements jusqu'au paiement sélectionné
        let paiementsFiltered = allPaiements;
        if (input.paiementJusquAuId) {
          const idx = allPaiements.findIndex(p => p.id === input.paiementJusquAuId);
          if (idx >= 0) paiementsFiltered = allPaiements.slice(0, idx + 1);
        }
        const paiementsData: PaiementData[] = paiementsFiltered.map(p => ({
          id: p.id,
          date: p.date,
          montant: Number(p.montant),
          mode: p.mode,
          ref: p.ref ?? null,
        }));
        const montantTotal = Number(stagiaire.montantTotal ?? 0);
        const org: OrganismeData = {
          nom: orgSettings.nom || "Institut Taxi",
          siret: orgSettings.siret || "",
          nda: orgSettings.nda || "",
          adresse: orgSettings.adresse || "",
          codePostal: orgSettings.codePostal || "",
          ville: orgSettings.ville || "",
          telephone: orgSettings.telephone || "",
          email: orgSettings.email || "",
          siteWeb: orgSettings.siteWeb || "",
          logoUrl: orgSettings.logoUrl || "",
          couleurPrincipale: orgSettings.couleurPrincipale || "",
          cachetUrl: orgSettings.cachetUrl || null,
        };
        const stagData: StagiaireData = {
          id: stagiaire.id,
          nom: stagiaire.nom,
          prenom: stagiaire.prenom ?? null,
          phone: stagiaire.phone,
          email: stagiaire.email ?? null,
          adresse: stagiaire.adresse ?? null,
          codePostal: stagiaire.codePostal ?? null,
          ville: stagiaire.ville ?? null,
          formation: stagiaire.formation ?? null,
          
          montantTotal: stagiaire.montantTotal ?? null,
        };
        const sessData: SessionData = {
          id: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation || "",
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut ?? null,
          heureFin: session.heureFin ?? null,
          lieu: session.lieu ?? null,
          formateur: session.formateur ?? null,
          capaciteMax: session.capaciteMax || 0,
          dureeHeures: (session as any).dureeHeures ?? null,
        };
        const pdfBuffer = await generateSituationFinanciere(stagData, sessData, org, paiementsData, montantTotal);
        const fileName = `situation_financiere_${stagiaire.nom}_${Date.now()}.pdf`;
        const { url } = await storagePut(`situations/${fileName}`, pdfBuffer, "application/pdf");
        return { url };
      }),
    // ─── RDV Stagiaires
    listRdv: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => listRdvByStagiaire(input.stagiaireId)),
    addRdv: protectedProcedure
      .input(z.object({
        stagiaireId: z.number(),
        date: z.string(),
        heure: z.string().optional(),
        type: z.string().optional(),
        notes: z.string().optional(),
        statut: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const id = await createRdvStagiaire({ ...input, auteur: ctx.user?.name ?? "" });
        return { id };
      }),
    updateRdv: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          date: z.string().optional(),
          heure: z.string().optional(),
          type: z.string().optional(),
          notes: z.string().optional(),
          statut: z.string().optional(),
        }),
      }))
      .mutation(async ({ input }) => { await updateRdvStagiaire(input.id, input.data); }),
    deleteRdv: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => { await deleteRdvStagiaire(input.id); }),

    sendRdvReminder: protectedProcedure
      .input(z.object({ rdvId: z.number(), stagiaireId: z.number() }))
      .mutation(async ({ input }) => {
        const stagiaire = await getStagiaireById(input.stagiaireId);
        if (!stagiaire) throw new TRPCError({ code: "NOT_FOUND", message: "Stagiaire introuvable" });
        if (!stagiaire.email) throw new TRPCError({ code: "BAD_REQUEST", message: "Ce stagiaire n'a pas d'adresse email" });
        const rdvs = await listRdvByStagiaire(input.stagiaireId);
        const rdv = rdvs.find(r => r.id === input.rdvId);
        if (!rdv) throw new TRPCError({ code: "NOT_FOUND", message: "RDV introuvable" });
        const dateStr = new Date(rdv.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        const heureStr = rdv.heure ? ` \u00e0 ${rdv.heure}` : "";
        const typeLabel = rdv.type === "telephone" ? "t\u00e9l\u00e9phonique" : rdv.type === "email" ? "par email" : "en pr\u00e9sentiel";
        await sendEmail({
          to: stagiaire.email,
          subject: `Rappel de votre rendez-vous ${typeLabel} \u2014 ${dateStr}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
              <h2 style="color: #1a2e4a; margin-bottom: 8px;">Rappel de rendez-vous</h2>
              <p style="color: #555;">Bonjour ${stagiaire.prenom ?? ""} ${stagiaire.nom ?? ""},</p>
              <p style="color: #333;">Nous vous rappelons votre rendez-vous <strong>${typeLabel}</strong> pr\u00e9vu le&nbsp;:</p>
              <div style="background: #f4f6fa; border-left: 4px solid #1a2e4a; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; font-size: 18px; font-weight: bold; color: #1a2e4a;">${dateStr}${heureStr}</p>
                ${rdv.notes ? `<p style="margin: 8px 0 0; color: #555; font-size: 14px;">${rdv.notes}</p>` : ""}
              </div>
              <p style="color: #555;">En cas d'emp\u00eachement, n'h\u00e9sitez pas \u00e0 nous contacter pour reporter ce rendez-vous.</p>
              <p style="color: #555; margin-top: 32px;">Cordialement,<br/><strong>Institut Taxi</strong></p>
            </div>
          `,
        });
        return { success: true };
      }),
  }),
  // ─── Recherche globalee ────────────────────────────────────────────────────────
  // ─── Dashboard ────────────────────────────────────────────────────────
  dashboard: router({
    stats: protectedProcedure
      .input(z.object({ period: z.enum(["day", "week", "month"]).optional() }).optional())
      .query(async ({ input }) => getDashboardStats(input?.period ?? "month")),
    recentActivity: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => getRecentActivity(input.limit ?? 10)),
    prospectsParStatut: protectedProcedure.query(async () => getProspectsParStatut()),
    stagiairesParFinancement: protectedProcedure.query(async () => getStagiairesParFinancement()),
    alertesRelances: protectedProcedure.query(async () => getProspectsSansRelance()),
    sessionsParSemaine: protectedProcedure.query(async () => getSessionsParSemaine()),
    topFormations: protectedProcedure
      .input(z.object({ period: z.enum(["day", "week", "month"]).optional() }))
      .query(async ({ input }) => getTopFormations(input.period ?? "month")),
    rendezVousSemaine: protectedProcedure.query(async () => {
      const [rdvProspects, rdvStagiairesWeek] = await Promise.all([
        getRendezVousSemaine().then(r => r.rdvProspects),
        (() => {
          const now = new Date();
          const day = now.getDay();
          const monday = new Date(now); monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
          const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
          const fmt = (d: Date) => d.toISOString().slice(0, 10);
          return listRdvStagiairesWeek(fmt(monday), fmt(sunday));
        })(),
      ]);
      return { rdvProspects, rdvStagiaires: rdvStagiairesWeek };
    }),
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
        typeSession: z.enum(["preparation", "fco", "mobilite"]).default("preparation"),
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
          typeSession: z.enum(["preparation", "fco", "mobilite"]).optional(),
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
        const inscrits = await listInscriptionsBySession(s.id, true); // inclure les annulés pour l'affichage
        const inscritsEnriched = await Promise.all(inscrits.map(async (i) => {
          // BUG FIX : lire montantTotal et montantPaye DEPUIS l'inscription (source de vérité unique)
          // Ne pas recalculer depuis listPaiementsByStagiaire qui mélange toutes les sessions
          const montantTotal = Number(i.inscription.montantTotal ?? 0);
          const montantPaye = Number(i.inscription.montantPaye ?? 0);
          const resteDu = Math.max(0, montantTotal - montantPaye);
          // Paiements globaux conservés uniquement pour l'historique dans la fiche stagiaire
          const paiements = await listPaiementsByStagiaire(i.stagiaire.id);
          const paiementsMapped = paiements.map(p => ({
            date: p.date,
            montant: Number(p.montant),
            mode: p.mode,
            ref: p.ref ?? "",
          }));
          return {
            ...i,
            stagiaire: {
              ...i.stagiaire,
              montantTotal,
              montantPaye,
              resteDu,
              paiements: paiementsMapped,
            },
          };
        }));
        return { ...s, inscrits: inscritsEnriched };
      }),

    inscrire: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        stagiaireId: z.number(),
        creneau: z.enum(["jour", "soir", "weekend", "repassage"]).optional(),
        parcours: z.enum(["initiale", "passerelle", "repassage"]).optional(),
        categorie: z.enum(["taxi", "vtc"]).optional(),
        zone: z.string().max(8).optional(),
        financement: z.string().optional(),
        montantTotal: z.number().min(0).optional(), // BUG FIX : stocker le montant dès la création
        montantPaye: z.number().min(0).optional(),  // BUG FIX : stocker l'acompte initial si présent
      }))
      .mutation(async ({ input }) => inscrireStagiaire({
        ...input,
        creneau: input.creneau ?? "jour",
        present: false,
        statutPresence: "Inscrit",
        financement: input.financement ?? undefined,
        montantTotal: input.montantTotal !== undefined ? String(input.montantTotal) : "0",
        montantPaye: input.montantPaye !== undefined ? String(input.montantPaye) : "0",
      })),

    marquerPresence: protectedProcedure
      .input(z.object({ inscriptionId: z.number(), present: z.boolean(), statutPresence: z.string() }))
      .mutation(async ({ input }) => {
        await updatePresence(input.inscriptionId, input.present, input.statutPresence);
        return { success: true };
      }),
    updateCreneau: protectedProcedure
      .input(z.object({ inscriptionId: z.number(), creneau: z.enum(["jour", "soir", "weekend", "repassage"]) }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const { inscriptionsSessions } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        await db.update(inscriptionsSessions).set({ creneau: input.creneau }).where(eq(inscriptionsSessions.id, input.inscriptionId));
        return { success: true };
      }),

    desinscrire: protectedProcedure
      .input(z.object({ inscriptionId: z.number() }))
      .mutation(async ({ input }) => {
        await desinscrireStagiaire(input.inscriptionId);
        return { success: true };
      }),
    annulerInscription: protectedProcedure
      .input(z.object({ inscriptionId: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        await db.update(is).set({ statut: "annule", statutPresence: "Annulé" }).where(eq(is.id, input.inscriptionId));
        return { success: true };
      }),
    updateMontantsInscription: protectedProcedure
      .input(z.object({ inscriptionId: z.number(), montantTotal: z.number().min(0), montantPaye: z.number().min(0) }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        await db.update(is).set({ montantTotal: String(input.montantTotal), montantPaye: String(input.montantPaye) }).where(eq(is.id, input.inscriptionId));
        return { success: true };
      }),
    kpi: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        return getSessionKpi(input.sessionId);
      }),

    updateResultatExamen: protectedProcedure
      .input(z.object({
        inscriptionId: z.number(),
        resultatExamen: z.enum(["reussi", "echoue", "en_attente", "absent"]),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        await db.update(is).set({ resultatExamen: input.resultatExamen }).where(eq(is.id, input.inscriptionId));
        return { success: true };
      }),
    generateEmargement: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ input }) => {
        const session = await getSessionById(input.sessionId);
        if (!session) throw new Error("Session introuvable");
        const inscriptions = await listInscriptionsBySession(input.sessionId);
        const organisme = await getOrganismeSettings();
        const stagiaires = inscriptions.map(i => ({
          nom: i.stagiaire.nom,
          prenom: i.stagiaire.prenom ?? null,
          formation: i.stagiaire.formation ?? null,
          financement: (i.inscription as any).financement ?? null,
        }));
        const pdfBuffer = await generateEmargementPdf(
          {
            titre: session.titre,
            typeFormation: session.typeFormation,
            dateDebut: session.dateDebut,
            dateFin: session.dateFin,
            heureDebut: session.heureDebut ?? null,
            heureFin: session.heureFin ?? null,
            lieu: session.lieu ?? null,
            formateur: session.formateur ?? null,
          },
          stagiaires,
          organisme ? {
            nom: organisme.nom ?? null,
            siret: organisme.siret ?? null,
            nda: organisme.nda ?? null,
            adresse: organisme.adresse ?? null,
            codePostal: organisme.codePostal ?? null,
            ville: organisme.ville ?? null,
            telephone: organisme.telephone ?? null,
            email: organisme.email ?? null,
            logoUrl: organisme.logoUrl ?? null,
          } : null,
        );
        const key = `emargements/session-${input.sessionId}-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        return { url };
      }),
    uploadFlyer: protectedProcedure
      .input(z.object({ sessionId: z.number(), flyerBase64: z.string(), fileName: z.string(), mimeType: z.string() }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.flyerBase64, "base64");
        const ext = input.fileName.split(".").pop() || "pdf";
        const key = `flyers/session-${input.sessionId}-${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        await updateSessionFlyer(input.sessionId, url);
        return { url };
      }),
    deleteFlyer: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ input }) => {
        await updateSessionFlyer(input.sessionId, null);
        return { success: true };
      }),
    getFlyer: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        const url = await getSessionFlyer(input.sessionId);
        return { flyerUrl: url };
      }),
    getStats: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        const { getDb } = await import('./db');
        const db = await getDb();
        if (!db) return null;
        const { inscriptionsSessions: insc, stagiaires: stag, sessions: sess } = await import('../drizzle/schema');
        const { eq } = await import('drizzle-orm');
        // Stats de la session courante
        const rows = await db.select({ inscription: insc, stagiaire: stag })
          .from(insc)
          .innerJoin(stag, eq(insc.stagiaireId, stag.id))
          .where(eq(insc.sessionId, input.sessionId));
        const total = rows.length;
        const reussi = rows.filter(r => r.stagiaire.statutExamenTheorique === 'reussi').length;
        const echoue = rows.filter(r => r.stagiaire.statutExamenTheorique === 'echoue').length;
        const enAttente = rows.filter(r => r.stagiaire.statutExamenTheorique === 'en_attente').length;
        const ayantPasse = reussi + echoue;
        const tauxReussite = ayantPasse > 0 ? Math.round((reussi / ayantPasse) * 100) : 0;
        // Par formule
        const formuleMap: Record<string, { reussi: number; echoue: number }> = {};
        for (const r of rows) {
          const f = r.stagiaire.formule ?? 'Non renseigné';
          if (!formuleMap[f]) formuleMap[f] = { reussi: 0, echoue: 0 };
          if (r.stagiaire.statutExamenTheorique === 'reussi') formuleMap[f].reussi++;
          else if (r.stagiaire.statutExamenTheorique === 'echoue') formuleMap[f].echoue++;
        }
        const parFormule = Object.entries(formuleMap).map(([formule, v]) => ({
          formule,
          reussi: v.reussi,
          echoue: v.echoue,
          taux: (v.reussi + v.echoue) > 0 ? Math.round((v.reussi / (v.reussi + v.echoue)) * 100) : 0,
        }));
        // Par formation
        const formationMap: Record<string, { reussi: number; echoue: number }> = {};
        for (const r of rows) {
          const f = r.stagiaire.formation ?? 'Non renseigné';
          if (!formationMap[f]) formationMap[f] = { reussi: 0, echoue: 0 };
          if (r.stagiaire.statutExamenTheorique === 'reussi') formationMap[f].reussi++;
          else if (r.stagiaire.statutExamenTheorique === 'echoue') formationMap[f].echoue++;
        }
        const parFormation = Object.entries(formationMap).map(([formation, v]) => ({
          formation,
          reussi: v.reussi,
          echoue: v.echoue,
          taux: (v.reussi + v.echoue) > 0 ? Math.round((v.reussi / (v.reussi + v.echoue)) * 100) : 0,
        }));
        // Listing pour export CMA
        const listing = rows.map(r => ({
          id: r.stagiaire.id,
          nom: r.stagiaire.nom,
          prenom: r.stagiaire.prenom ?? '',
          email: r.stagiaire.email ?? '',
          phone: r.stagiaire.phone,
          formation: r.stagiaire.formation ?? '',
          formule: r.stagiaire.formule ?? '',
          statutExamenTheorique: r.stagiaire.statutExamenTheorique,
          numeroCMA: r.stagiaire.numeroCMA ?? '',
        }));
        // Comparaison toutes sessions
        const allSessions = await db.select().from(sess).orderBy(sess.dateDebut);
        const comparaison = await Promise.all(allSessions.map(async (s) => {
          const sRows = await db.select({ stagiaire: stag })
            .from(insc)
            .innerJoin(stag, eq(insc.stagiaireId, stag.id))
            .where(eq(insc.sessionId, s.id));
          const sr = sRows.filter(r => r.stagiaire.statutExamenTheorique === 'reussi').length;
          const se = sRows.filter(r => r.stagiaire.statutExamenTheorique === 'echoue').length;
          const ap = sr + se;
          return {
            id: s.id,
            titre: s.titre,
            dateDebut: s.dateDebut,
            typeFormation: s.typeFormation,
            total: sRows.length,
            reussi: sr,
            echoue: se,
            taux: ap > 0 ? Math.round((sr / ap) * 100) : 0,
          };
        }));
        return { total, reussi, echoue, enAttente, ayantPasse, tauxReussite, parFormule, parFormation, listing, comparaison };
      }),

    // ─── Panneau Financement ──────────────────────────────────────────────────
    updateInscriptionFinancement: protectedProcedure
      .input(z.object({
        inscriptionId: z.number(),
        financement: z.string().optional(),
        statutFinancement: z.enum(["en_attente", "valide", "refuse"]).optional(),
        numeroDossierCPF: z.string().optional(),
        dateEntreeFormation: z.string().optional(),
        dateSortieFormation: z.string().optional(),
        notifEntreeCPF: z.string().optional(),
        notifSortieCPF: z.string().optional(),
        commentaireFinancement: z.string().optional(),
        montantTotal: z.number().min(0).optional(),
        montantPaye: z.number().min(0).optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        const { inscriptionId, ...data } = input;
        const updateData: Record<string, unknown> = {};
        if (data.financement !== undefined) updateData.financement = data.financement;
        if (data.statutFinancement !== undefined) updateData.statutFinancement = data.statutFinancement;
        if (data.numeroDossierCPF !== undefined) updateData.numeroDossierCPF = data.numeroDossierCPF || null;
        if (data.dateEntreeFormation !== undefined) updateData.dateEntreeFormation = data.dateEntreeFormation || null;
        if (data.dateSortieFormation !== undefined) updateData.dateSortieFormation = data.dateSortieFormation || null;
        if (data.notifEntreeCPF !== undefined) updateData.notifEntreeCPF = data.notifEntreeCPF || null;
        if (data.notifSortieCPF !== undefined) updateData.notifSortieCPF = data.notifSortieCPF || null;
        if (data.commentaireFinancement !== undefined) updateData.commentaireFinancement = data.commentaireFinancement || null;
        if (data.montantTotal !== undefined) updateData.montantTotal = String(data.montantTotal);
        if (data.montantPaye !== undefined) updateData.montantPaye = String(data.montantPaye);
        if (Object.keys(updateData).length > 0) {
          await db.update(is).set(updateData).where(eq(is.id, inscriptionId));
        }
        return { success: true };
      }),

    // Paiements par inscription
    listPaiementsInscription: protectedProcedure
      .input(z.object({ inscriptionId: z.number() }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return [];
        const { paiementsInscriptions } = await import("../drizzle/schema.js");
        const { eq, desc } = await import("drizzle-orm");
        return db.select().from(paiementsInscriptions)
          .where(eq(paiementsInscriptions.inscriptionId, input.inscriptionId))
          .orderBy(desc(paiementsInscriptions.createdAt));
      }),

    addPaiementInscription: protectedProcedure
      .input(z.object({
        inscriptionId: z.number(),
        date: z.string(),
        montant: z.number().min(0),
        mode: z.string(),
        ref: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { paiementsInscriptions } = await import("../drizzle/schema.js");
        const { inscriptionId, montant, ...rest } = input;
        const [result] = await db.insert(paiementsInscriptions).values({
          inscriptionId,
          montant: String(montant),
          ...rest,
          ref: rest.ref ?? null,
          notes: rest.notes ?? null,
        });
        return { id: (result as any).insertId };
      }),

    deletePaiementInscription: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { paiementsInscriptions } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        await db.delete(paiementsInscriptions).where(eq(paiementsInscriptions.id, input.id));
        return { success: true };
      }),

    // ─── Panneau CMA ─────────────────────────────────────────────────────────
    updateInscriptionCMA: protectedProcedure
      .input(z.object({
        inscriptionId: z.number(),
        statutCMA: z.string().optional(),
        numeroCMA: z.string().optional(),
        datePaiementCMA: z.string().optional(),
        dateEnvoiCMA: z.string().optional(),
        dateValidationCMA: z.string().optional(),
        commentaireCMA: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        const { inscriptionId, ...data } = input;
        const updateData: Record<string, unknown> = {};
        if (data.statutCMA !== undefined) updateData.statutCMA = data.statutCMA;
        if (data.numeroCMA !== undefined) updateData.numeroCMA = data.numeroCMA || null;
        if (data.datePaiementCMA !== undefined) updateData.datePaiementCMA = data.datePaiementCMA || null;
        if (data.dateEnvoiCMA !== undefined) updateData.dateEnvoiCMA = data.dateEnvoiCMA || null;
        if (data.dateValidationCMA !== undefined) updateData.dateValidationCMA = data.dateValidationCMA || null;
        if (data.commentaireCMA !== undefined) updateData.commentaireCMA = data.commentaireCMA || null;
        if (Object.keys(updateData).length > 0) {
          await db.update(is).set(updateData).where(eq(is.id, inscriptionId));
        }
        return { success: true };
      }),

    listNotesCMA: protectedProcedure
      .input(z.object({ inscriptionId: z.number() }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return [];
        const { notesCma } = await import("../drizzle/schema.js");
        const { eq, asc } = await import("drizzle-orm");
        return db.select().from(notesCma)
          .where(eq(notesCma.inscriptionId, input.inscriptionId))
          .orderBy(asc(notesCma.createdAt));
      }),

    addNoteCMA: protectedProcedure
      .input(z.object({
        inscriptionId: z.number(),
        contenu: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { notesCma } = await import("../drizzle/schema.js");
        const [result] = await db.insert(notesCma).values({
          inscriptionId: input.inscriptionId,
          contenu: input.contenu,
          auteur: ctx.user.name || "Utilisateur",
        });
        return { id: (result as any).insertId };
      }),

    deleteNoteCMA: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { notesCma } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        await db.delete(notesCma).where(eq(notesCma.id, input.id));
        return { success: true };
      }),

    // ─── Émargement par formule / semaine ─────────────────────────────────────
    generateEmargementParFormule: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        formule: z.enum(["jour", "soir", "weekend", "repassage"]).optional(),
        semaine: z.number().int().min(1).max(53).optional(), // numéro de semaine ISO
        annee: z.number().int().min(2020).max(2099).optional(),
      }))
      .mutation(async ({ input }) => {
        const session = await getSessionById(input.sessionId);
        if (!session) throw new Error("Session introuvable");
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is, stagiaires: stag } = await import("../drizzle/schema.js");
        const { eq, and } = await import("drizzle-orm");
        // Filtrer par formule si précisé
        let query = db.select({ inscription: is, stagiaire: stag })
          .from(is)
          .innerJoin(stag, eq(is.stagiaireId, stag.id))
          .where(eq(is.sessionId, input.sessionId));
        const rows = await query;
        let filtered = rows.filter(r => r.inscription.statut !== "annule");
        if (input.formule) {
          filtered = filtered.filter(r => r.inscription.creneau === input.formule);
        }
        const organisme = await getOrganismeSettings();
        const stagiaires = filtered.map(r => ({
          nom: r.stagiaire.nom,
          prenom: r.stagiaire.prenom ?? null,
          formation: r.stagiaire.formation ?? null,
          financement: (r.inscription as any).financement ?? null,
        }));
        // Calculer les dates de la semaine si précisé
        let sessionData = {
          titre: session.titre + (input.formule ? ` — ${input.formule.charAt(0).toUpperCase() + input.formule.slice(1)}` : ""),
          typeFormation: session.typeFormation,
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut ?? null,
          heureFin: session.heureFin ?? null,
          lieu: session.lieu ?? null,
          formateur: session.formateur ?? null,
        };
        if (input.semaine && input.annee) {
          // Calculer lundi de la semaine ISO
          const jan4 = new Date(input.annee, 0, 4);
          const startOfWeek = new Date(jan4);
          startOfWeek.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (input.semaine - 1) * 7);
          const endOfWeek = new Date(startOfWeek);
          endOfWeek.setDate(startOfWeek.getDate() + 4); // vendredi
          const fmt = (d: Date) => d.toISOString().split("T")[0];
          sessionData = { ...sessionData, dateDebut: fmt(startOfWeek), dateFin: fmt(endOfWeek) };
        }
        const pdfBuffer = await generateEmargementPdf(
          sessionData,
          stagiaires,
          organisme ? {
            nom: organisme.nom ?? null,
            siret: organisme.siret ?? null,
            nda: organisme.nda ?? null,
            adresse: organisme.adresse ?? null,
            codePostal: organisme.codePostal ?? null,
            ville: organisme.ville ?? null,
            telephone: organisme.telephone ?? null,
            email: organisme.email ?? null,
            logoUrl: organisme.logoUrl ?? null,
          } : null,
        );
        const label = input.formule ? `-${input.formule}` : "";
        const weekLabel = input.semaine ? `-S${input.semaine}` : "";
        const key = `emargements/session-${input.sessionId}${label}${weekLabel}-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        return { url };
      }),
    // ─── Alertes sidebar ──────────────────────────────────────────────────────
    alertes: protectedProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return { total: 0, impayes: 0, dossiers: 0 };
      const { inscriptionsSessions: is, sessions: sess } = await import("../drizzle/schema.js");
      const { inArray, and } = await import("drizzle-orm");
      const activeSessions = await db.select({ id: sess.id })
        .from(sess)
        .where(inArray(sess.statut, ["planifiee", "en_cours"]));
      if (activeSessions.length === 0) return { total: 0, impayes: 0, dossiers: 0 };
      const sessionIds = activeSessions.map((s: { id: number }) => s.id);
      const { eq: eqDrizzle } = await import("drizzle-orm");
      const inscriptions = await db.select().from(is)
        .where(and(
          inArray(is.sessionId, sessionIds),
          eqDrizzle(is.statut, "actif"),
        ));
      const impayes = inscriptions.filter((i: any) => {
        const total = Number(i.montantTotal ?? 0);
        const paye = Number(i.montantPaye ?? 0);
        return total > 0 && paye < total;
      }).length;
      const dossiers = inscriptions.filter((i: any) => !i.financement).length;
      const alertedSessions = new Set([
        ...inscriptions.filter((i: any) => {
          const total = Number(i.montantTotal ?? 0);
          const paye = Number(i.montantPaye ?? 0);
          return total > 0 && paye < total;
        }).map((i: any) => i.sessionId),
        ...inscriptions.filter((i: any) => !i.financement).map((i: any) => i.sessionId),
      ]).size;
      return { total: alertedSessions, impayes, dossiers };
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
            subtitle: `${s.formation ?? "—"}`,
            badge: s.statutCMA ?? "Non initié",
            badgeColor: cma.color,
            badgeBg: cma.bg,
          };
        });
        return [...prospects, ...stagiaires];
      }),
  }),
  // ─── Relances stagiaires (router séparé pour éviter la limite de types tRPC) ─────────────────────────────────────────────────
  relancesStagiaires: router({
    envoyer: protectedProcedure
      .input(z.object({
        stagiaireId: z.number(),
        inscriptionId: z.number().optional(),
        type: z.enum(["cma", "financement"]),
        stagiaireNom: z.string(),
        stagiairePrenom: z.string(),
        stagiaireEmail: z.string().email(),
        montantTotal: z.number().optional(),
        montantPaye: z.number().optional(),
        resteDu: z.number().optional(),
        statutCMA: z.string().optional(),
        sujetCustom: z.string().optional(),
        corpsCustom: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { insertRelanceStagiaire, getOrganismeSettings } = await import("./db");
        const org = await getOrganismeSettings();
        const orgNom = org?.nom ?? "Institut Taxi";
        const adminEmail = process.env.SMTP_USER ?? "taxi.institut@gmail.com";
        const prenom = input.stagiairePrenom || input.stagiaireNom;

        let sujet: string;
        let corps: string;

        if (input.type === "cma") {
          sujet = input.sujetCustom ?? `[${orgNom}] Votre dossier CMA — Documents manquants`;
          corps = input.corpsCustom ?? `Bonjour ${prenom},\n\nNous revenons vers vous concernant votre dossier CMA.\n\nStatut actuel : ${input.statutCMA ?? "En attente"}.\n\nAfin de finaliser votre dossier, nous vous invitons \u00e0 nous faire parvenir les documents manquants dans les meilleurs d\u00e9lais.\n\nPour toute question, n'h\u00e9sitez pas \u00e0 nous contacter.\n\nCordialement,\n${orgNom}`;
        } else {
          const reste = input.resteDu ?? ((input.montantTotal ?? 0) - (input.montantPaye ?? 0));
          sujet = input.sujetCustom ?? `[${orgNom}] Rappel de paiement \u2014 Reste d\u00fb : ${reste} \u20ac`;
          corps = input.corpsCustom ?? `Bonjour ${prenom},\n\nNous vous contactons au sujet du r\u00e8glement de votre formation.\n\nMontant total : ${input.montantTotal ?? 0} \u20ac\nMontant r\u00e9gl\u00e9 : ${input.montantPaye ?? 0} \u20ac\nReste d\u00fb : ${reste} \u20ac\n\nNous vous remercions de bien vouloir r\u00e9gulariser cette situation dans les meilleurs d\u00e9lais.\n\nPour toute question, n'h\u00e9sitez pas \u00e0 nous contacter.\n\nCordialement,\n${orgNom}`;
        }

        const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"></head><body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;"><div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;"><h1 style="color: #f0b429; margin: 0; font-size: 22px;">${sujet.replace(/^\[.*?\]\s*/, '')}</h1><p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${orgNom}</p></div><div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;"><div style="line-height: 1.7; white-space: pre-wrap;">${corps.replace(/\n/g, '<br>')}</div><p style="margin-top: 30px; color: #666; font-size: 14px;">Cordialement,<br><strong>${orgNom}</strong></p></div></body></html>`;

        let statut: "envoye" | "erreur" = "envoye";
        let erreurMessage: string | undefined;
        try {
          await sendEmail({ to: input.stagiaireEmail, subject: sujet, html, replyTo: adminEmail });
        } catch (err: any) {
          statut = "erreur";
          erreurMessage = err?.message ?? "Erreur inconnue";
        }

        await insertRelanceStagiaire({
          stagiaireId: input.stagiaireId,
          inscriptionId: input.inscriptionId ?? null,
          type: input.type,
          sujet,
          corps,
          envoyeA: input.stagiaireEmail,
          auteur: ctx.user.name || "Utilisateur",
          statut,
          erreurMessage: erreurMessage ?? null,
        });

        if (statut === "erreur") throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: erreurMessage });
        return { success: true, sujet, corps };
      }),

    listRelances: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        const { listRelancesByStagiaire } = await import("./db");
        return listRelancesByStagiaire(input.stagiaireId);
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
        telephoneClient: z.string().optional(),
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
        conditionsPaiement: z.string().optional(),
        ajouterProspect: z.boolean().optional(),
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
          conditionsPaiement: input.conditionsPaiement ?? null,
        });
        // Création automatique de prospect si demandé (devis uniquement)
        let prospectId: number | undefined;
        if (input.ajouterProspect && input.type === "devis") {
          const { getDb } = await import('./db');
          const { prospects: prospectsTable } = await import('../drizzle/schema');
          const { eq } = await import('drizzle-orm');
          const db2 = await getDb();
          let existingId: number | undefined;
          if (input.emailClient && db2) {
            const existing = await db2.select({ id: prospectsTable.id })
              .from(prospectsTable)
              .where(eq(prospectsTable.email, input.emailClient))
              .limit(1);
            if (existing.length > 0) existingId = existing[0]!.id;
          }
          if (!existingId) {
            const parts = input.nomClient.trim().split(" ");
            const prenom = parts.length > 1 ? parts[0] : undefined;
            const nom = parts.length > 1 ? parts.slice(1).join(" ") : parts[0] ?? input.nomClient;
            const newProspect = await createProspect({
              nom,
              prenom: prenom ?? null,
              phone: input.telephoneClient ?? "—",
              email: input.emailClient ?? null,
              adresse: input.adresseClient ?? null,
              source: "devis",
              statut: "Nouveau",
              priorite: "moyenne",
            });
            prospectId = newProspect.id;
          } else {
            prospectId = existingId;
          }
        }
        return { id, numero, prospectId };
      }),

    updateStatut: protectedProcedure
      .input(z.object({ id: z.number(), statut: z.string() }))
      .mutation(async ({ input }) => {
        await updateFactureStatut(input.id, input.statut);
        return { success: true };
      }),

    convertirEnFacture: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const devis = await getFactureById(input.id);
        if (!devis) throw new TRPCError({ code: "NOT_FOUND", message: "Devis introuvable" });
        if (devis.type !== "devis") throw new TRPCError({ code: "BAD_REQUEST", message: "Ce document n'est pas un devis" });
        const numero = await getNextNumeroFacture("facture");
        // Date émission = aujourd'hui, échéance = +30 jours
        const today = new Date();
        const echeance = new Date(today);
        echeance.setDate(echeance.getDate() + 30);
        const dateEmission = today.toISOString().split("T")[0]!;
        const dateEcheance = echeance.toISOString().split("T")[0]!;
        const { id } = await createFacture({
          numero,
          type: "facture",
          statut: "Brouillon",
          stagiaireId: devis.stagiaireId ?? null,
          nomClient: devis.nomClient,
          emailClient: devis.emailClient ?? null,
          adresseClient: devis.adresseClient ?? null,
          lignes: devis.lignes as { description: string; quantite: number; prixUnitaire: number; tva: number }[],
          remise: devis.remise ?? "0",
          totalHT: devis.totalHT,
          totalTVA: devis.totalTVA,
          totalTTC: devis.totalTTC,
          dateEmission,
          dateEcheance,
          notes: devis.notes ?? null,
          conditionsPaiement: (devis as any).conditionsPaiement ?? null,
          sourceDevisId: devis.id,
          sourceDevisNumero: devis.numero,
        });
        // Marquer le devis comme accepté
        await updateFactureStatut(input.id, "Accepté");
        return { id, numero };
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
        const organisme = await getOrganismeSettings();
        const pdfBuffer = await generateFacturePdf(facture, organisme);
        const key = `factures/${facture.numero}-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        await updateFacturePdfUrl(input.id, url);
        return { url };
      }),

    envoyerParEmail: protectedProcedure
      .input(z.object({
        id: z.number(),
        emailDestinataire: z.string().email(),
        messagePersonnalise: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const facture = await getFactureById(input.id);
        if (!facture) throw new Error("Facture/devis introuvable");
        const organisme = await getOrganismeSettings();
        // Générer le PDF
        const pdfBuffer = await generateFacturePdf(facture, organisme);
        const docLabel = facture.type === "devis" ? "Devis" : "Facture";
        const nomOrganisme = organisme?.nom ?? "Institut Taxi";
        const messageDefaut = facture.type === "devis"
          ? `Bonjour,\n\nVeuillez trouver ci-joint votre devis ${facture.numero} d'un montant de ${facture.totalTTC} €.\n\nCe devis est valable 30 jours. N'hésitez pas à nous contacter pour toute question.\n\nCordialement,\n${nomOrganisme}`
          : `Bonjour,\n\nVeuillez trouver ci-joint votre facture ${facture.numero} d'un montant de ${facture.totalTTC} €.\n\nCordialement,\n${nomOrganisme}`;
        const messageHtml = (input.messagePersonnalise ?? messageDefaut)
          .replace(/\n/g, "<br>");
        await sendEmail({
          to: input.emailDestinataire,
          subject: `${docLabel} ${facture.numero} – ${nomOrganisme}`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
              <div style="background:#1e3a5f;padding:20px;border-radius:8px 8px 0 0;">
                <h2 style="color:#fff;margin:0;">${nomOrganisme}</h2>
                <p style="color:#d4af37;margin:4px 0 0;">${docLabel} N° ${facture.numero}</p>
              </div>
              <div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
                <p style="color:#374151;line-height:1.6;">${messageHtml}</p>
                <div style="background:#f3f4f6;padding:16px;border-radius:6px;margin:20px 0;">
                  <p style="margin:0;color:#6b7280;font-size:14px;">Montant total : <strong style="color:#1e3a5f;font-size:18px;">${facture.totalTTC} €</strong></p>
                  <p style="margin:4px 0 0;color:#6b7280;font-size:13px;">Date d'émission : ${facture.dateEmission}</p>
                  ${facture.dateEcheance ? `<p style="margin:4px 0 0;color:#6b7280;font-size:13px;">Date d'échéance : ${facture.dateEcheance}</p>` : ""}
                </div>
                <p style="color:#9ca3af;font-size:12px;margin-top:24px;">Le document PDF est joint à cet email.</p>
              </div>
            </div>`,
          attachments: [{
            filename: `${docLabel.toLowerCase()}-${facture.numero}.pdf`,
            content: pdfBuffer,
            contentType: "application/pdf",
          }],
        });
        return { success: true };
      }),
  }),

  organisme: router({
    get: protectedProcedure.query(async () => {
      return getOrganismeSettings();
    }),
    update: protectedProcedure
      .input(z.object({
        nom: z.string().optional(),
        siret: z.string().optional(),
        nda: z.string().optional(),
        adresse: z.string().optional(),
        codePostal: z.string().optional(),
        ville: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().optional(),
        siteWeb: z.string().optional(),
        logoUrl: z.string().optional(),
        tamponsUrl: z.string().optional(),
        signatureUrl: z.string().optional(),
        cachetUrl: z.string().optional(),
        tvaIntracommunautaire: z.string().optional(),
        iban: z.string().optional(),
        bic: z.string().optional(),
        mentionsLegales: z.string().optional(),
        certifications: z.string().nullish(),
        agrementPrefectoral: z.string().optional(),
        organismeCertificateur: z.string().optional(),
        dateCertification: z.string().optional(),
        dateValiditeCertification: z.string().optional(),
        numeroCertificat: z.string().optional(),
        qualiopiActif: z.boolean().optional(),
        couleurPrincipale: z.string().optional(),
        exoneréTVA: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        await upsertOrganismeSettings(input);
        return { success: true };
      }),
    uploadFile: protectedProcedure
      .input(z.object({
        type: z.enum(["logo", "tampon", "signature", "cachet"]),
        fileBase64: z.string(),
        fileName: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.fileBase64, "base64");
        const ext = input.fileName.split(".").pop() || "png";
        const key = `organisme/${input.type}-${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        // Update the corresponding field in organisme settings
        const fieldMap: Record<string, string> = {
          logo: "logoUrl",
          tampon: "tamponsUrl",
          signature: "signatureUrl",
          cachet: "cachetUrl",
        };
        await upsertOrganismeSettings({ [fieldMap[input.type]]: url });
        return { url };
      }),
  }),

  documents: router({
    list: protectedProcedure
      .input(z.object({
        stagiaireId: z.number().optional(),
        sessionId: z.number().optional(),
        type: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return getDocuments(input ?? {});
      }),
    create: protectedProcedure
      .input(z.object({
        type: z.enum(["convention", "emargement", "attestation", "contrat", "autre"]),
        stagiaireId: z.number().optional(),
        sessionId: z.number().optional(),
        titre: z.string().min(1),
        pdfUrl: z.string().optional(),
        statut: z.enum(["brouillon", "genere", "signe", "archive"]).optional(),
      }))
      .mutation(async ({ input }) => {
        return createDocument(input as any);
      }),
    updateStatut: protectedProcedure
      .input(z.object({ id: z.number(), statut: z.string() }))
      .mutation(async ({ input }) => {
        await updateDocumentStatut(input.id, input.statut);
        return { success: true };
      }),
  }),

  pedagogie: router({
    getProgrammes: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        return getProgrammesBySession(input.sessionId);
      }),
    createProgramme: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        titre: z.string().min(1),
        objectifs: z.string().optional(),
        contenu: z.string().optional(),
        dureeHeures: z.number().optional(),
        typeFormation: z.enum(["taxi", "vtc", "passerelle", "autre"]).optional(),
        referenceReglementaire: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return createProgramme(input as any);
      }),
    updateProgramme: protectedProcedure
      .input(z.object({
        id: z.number(),
        titre: z.string().optional(),
        objectifs: z.string().optional(),
        contenu: z.string().optional(),
        dureeHeures: z.number().optional(),
        referenceReglementaire: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateProgramme(id, data);
        return { success: true };
      }),
    deleteProgramme: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteProgramme(input.id);
        return { success: true };
      }),
    getQuestions: protectedProcedure
      .input(z.object({ programmeId: z.number() }))
      .query(async ({ input }) => {
        return getQuestionsByProgramme(input.programmeId);
      }),
    createQuestion: protectedProcedure
      .input(z.object({
        programmeId: z.number().optional(),
        module: z.string().optional(),
        question: z.string().min(1),
        choixA: z.string().min(1),
        choixB: z.string().min(1),
        choixC: z.string().optional(),
        choixD: z.string().optional(),
        bonneReponse: z.enum(["A", "B", "C", "D"]),
        explication: z.string().optional(),
        difficulte: z.enum(["facile", "moyen", "difficile"]).optional(),
      }))
      .mutation(async ({ input }) => {
        return createQuestion(input as any);
      }),
    updateQuestion: protectedProcedure
      .input(z.object({
        id: z.number(),
        question: z.string().optional(),
        choixA: z.string().optional(),
        choixB: z.string().optional(),
        choixC: z.string().optional(),
        choixD: z.string().optional(),
        bonneReponse: z.enum(["A", "B", "C", "D"]).optional(),
        explication: z.string().optional(),
        difficulte: z.enum(["facile", "moyen", "difficile"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateQuestion(id, data);
        return { success: true };
      }),
    deleteQuestion: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteQuestion(input.id);
        return { success: true };
      }),
    getSousFiches: protectedProcedure
      .input(z.object({ stagiaireId: z.number() }))
      .query(async ({ input }) => {
        return getSousFichesByStagiaire(input.stagiaireId);
      }),
    createSousFiche: protectedProcedure
      .input(z.object({
        stagiaireId: z.number(),
        sessionId: z.number().optional(),
        type: z.enum(["positionnement", "evaluation_mi", "evaluation_fin", "satisfaction"]),
        score: z.number().optional(),
        nbBonnesReponses: z.number().optional(),
        nbQuestions: z.number().optional(),
        reponses: z.string().optional(),
        commentaire: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return createSousFiche(input as any);
      }),
  }),

  formations: router({
    list: protectedProcedure
      .input(z.object({ actifOnly: z.boolean().optional() }))
      .query(async ({ input }) => getFormationsCatalogue({ actifOnly: input.actifOnly })),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getFormationById(input.id)),

    create: protectedProcedure
      .input(z.object({
        nom: z.string().min(1),
        type: z.enum(["taxi_initial", "vtc_initial", "passerelle_vtc", "passerelle_taxi", "recyclage", "autre"]),
        dureeHeures: z.number().min(0).default(0),
        prixHT: z.string().default("0.00"),
        description: z.string().optional(),
        prerequis: z.string().optional(),
        modalite: z.enum(["presentiel", "distanciel", "hybride"]).optional(),
        objectifs: z.string().optional(),
        certificationVisee: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createFormation(input);
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nom: z.string().optional(),
        type: z.enum(["taxi_initial", "vtc_initial", "passerelle_vtc", "passerelle_taxi", "recyclage", "autre"]).optional(),
        dureeHeures: z.number().optional(),
        prixHT: z.string().optional(),
        description: z.string().optional(),
        prerequis: z.string().optional(),
        modalite: z.enum(["presentiel", "distanciel", "hybride"]).optional(),
        objectifs: z.string().optional(),
        certificationVisee: z.string().optional(),
        actif: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateFormation(id, data as any);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteFormation(input.id);
        return { success: true };
      }),
  }),

  // ─── Partenaires ──────────────────────────────────────────────────────────
  partenaires: router({
    list: protectedProcedure
      .input(z.object({
        categorie: z.string().optional(),
        search: z.string().optional(),
        actifOnly: z.boolean().optional(),
      }).optional())
      .query(async ({ input }) => {
        return listPartenaires(input ?? {});
      }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPartenaireById(input.id);
      }),
    create: protectedProcedure
      .input(z.object({
        categorie: z.enum(["cabinet_comptable", "assurance", "medecin", "prefecture", "auto_ecole", "banque", "avocat", "autre"]),
        nom: z.string().min(1),
        contact: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().optional(),
        adresse: z.string().optional(),
        codePostal: z.string().optional(),
        ville: z.string().optional(),
        siteWeb: z.string().optional(),
        specialite: z.string().optional(),
        tarifs: z.string().optional(),
        horaires: z.string().optional(),
        notes: z.string().optional(),
        recommande: z.boolean().optional(),
        actif: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return createPartenaire(input as any);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        categorie: z.enum(["cabinet_comptable", "assurance", "medecin", "prefecture", "auto_ecole", "banque", "avocat", "autre"]).optional(),
        nom: z.string().optional(),
        contact: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().optional(),
        adresse: z.string().optional(),
        codePostal: z.string().optional(),
        ville: z.string().optional(),
        siteWeb: z.string().optional(),
        specialite: z.string().optional(),
        tarifs: z.string().optional(),
        horaires: z.string().optional(),
        notes: z.string().optional(),
        recommande: z.boolean().optional(),
        actif: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updatePartenaire(id, data as any);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deletePartenaire(input.id);
        return { success: true };
      }),
    generatePdf: protectedProcedure
      .input(z.object({ ids: z.array(z.number()).min(1) }))
      .mutation(async ({ input }) => {
        const allPartenaires = await listPartenaires();
        const selected = allPartenaires.filter(p => input.ids.includes(p.id));
        if (selected.length === 0) throw new Error("Aucun partenaire sélectionné");
        const organisme = await getOrganismeSettings();
        const pdfBuffer = await generatePartenairesPdf(selected as any, organisme);
        const key = `partenaires/annuaire-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        return { url };
      }),
    sendByEmail: protectedProcedure
      .input(z.object({
        ids: z.array(z.number()).min(1),
        stagiaireId: z.number(),
      }))
      .mutation(async ({ input }) => {
        // Récupérer le stagiaire
        const stagiaire = await getStagiaireById(input.stagiaireId);
        if (!stagiaire) throw new Error("Stagiaire introuvable");
        if (!stagiaire.email) throw new Error("Ce stagiaire n'a pas d'adresse email renseignée");
        // Générer le PDF
        const allPartenaires = await listPartenaires();
        const selected = allPartenaires.filter(p => input.ids.includes(p.id));
        if (selected.length === 0) throw new Error("Aucun partenaire sélectionné");
        const organisme = await getOrganismeSettings();
        const pdfBuffer = await generatePartenairesPdf(selected as any, organisme);
        // Envoyer l'email
        const orgNom = organisme?.nom ?? "Institut Taxi";
        const html = buildPartenairesEmailHtml(
          stagiaire.nom,
          orgNom,
        );
        const result = await sendEmail({
          to: stagiaire.email,
          subject: `Annuaire partenaires - ${orgNom}`,
          html,
          attachments: [{
            filename: "annuaire-partenaires.pdf",
            content: pdfBuffer,
            contentType: "application/pdf",
          }],
        });
        return { success: result.success, stagiaireNom: stagiaire.nom, stagiaireEmail: stagiaire.email };
      }),
  }),

  // ─── Archives ─────────────────────────────────────────────────────────────
  archives: router({
    list: protectedProcedure.query(async () => {
      return listArchived();
    }),
    archive: protectedProcedure
      .input(z.object({
        entity: z.enum(["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"]),
        id: z.number(),
      }))
      .mutation(async ({ input }) => {
        await archiveEntity(input.entity, input.id);
        return { success: true };
      }),
    restore: protectedProcedure
      .input(z.object({
        entity: z.enum(["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"]),
        id: z.number(),
      }))
      .mutation(async ({ input }) => {
        await restoreEntity(input.entity, input.id);
        return { success: true };
      }),
    deletePermanently: protectedProcedure
      .input(z.object({
        entity: z.enum(["prospect", "stagiaire", "session", "facture", "partenaire", "formation", "programme", "document"]),
        id: z.number(),
      }))
      .mutation(async ({ input }) => {
        await deletePermanently(input.entity, input.id);
        return { success: true };
      }),
  }),

  // ─── Formateurs ──────────────────────────────────────────────────────────
  formateurs: router({
    list: protectedProcedure.query(async () => {
      return listFormateurs();
    }),
    create: protectedProcedure
      .input(z.object({
        nom: z.string().min(1),
        telephone: z.string().optional(),
        email: z.string().optional(),
        specialite: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await createFormateur(input);
        return { id };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nom: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().optional(),
        specialite: z.string().optional(),
        actif: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateFormateur(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteFormateur(input.id);
        return { success: true };
      }),
  }),

  // ─── Plannings Théoriques ──────────────────────────────────────────────────
  planningsTheoriques: router({
    list: protectedProcedure.query(async () => {
      return listPlanningsTheoriques();
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const planning = await getPlanningTheoriqueById(input.id);
        if (!planning) return null;
        const creneaux = await getCreneauxByPlanning(input.id);
        return { ...planning, creneaux };
      }),
    create: protectedProcedure
      .input(z.object({
        titre: z.string().min(1),
        formule: z.enum(["jour", "soir", "weekend"]),
        dateDebut: z.string(),
        dateFin: z.string(),
        heureDebut: z.string(),
        heureFin: z.string(),
        notes: z.string().optional(),
        creneaux: z.array(z.object({
          date: z.string(),
          jour: z.string(),
          module: z.string(),
          formateur: z.string(),
          formationType: z.enum(["taxi_vtc", "taxi", "vtc", "passerelle"]).default("taxi_vtc"),
          colonne: z.enum(["principale", "secondaire"]).default("principale"),
        })),
      }))
      .mutation(async ({ input }) => {
        const { creneaux, ...planningData } = input;
        const id = await createPlanningTheorique(planningData);
        if (id && creneaux.length > 0) {
          await createCreneauxTheoriquesBatch(creneaux.map(c => ({ ...c, planningId: id })));
        }
        return { id };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        titre: z.string().optional(),
        formule: z.enum(["jour", "soir", "weekend"]).optional(),
        dateDebut: z.string().optional(),
        dateFin: z.string().optional(),
        heureDebut: z.string().optional(),
        heureFin: z.string().optional(),
        notes: z.string().optional(),
        creneaux: z.array(z.object({
          date: z.string(),
          jour: z.string(),
          module: z.string(),
          formateur: z.string(),
          formationType: z.enum(["taxi_vtc", "taxi", "vtc", "passerelle"]).default("taxi_vtc"),
          colonne: z.enum(["principale", "secondaire"]).default("principale"),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, creneaux, ...data } = input;
        await updatePlanningTheorique(id, data);
        if (creneaux) {
          await deleteCreneauxByPlanning(id);
          if (creneaux.length > 0) {
            await createCreneauxTheoriquesBatch(creneaux.map(c => ({ ...c, planningId: id })));
          }
        }
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deletePlanningTheorique(input.id);
        return { success: true };
      }),
    generatePdf: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const planning = await getPlanningTheoriqueById(input.id);
        if (!planning) throw new Error("Planning introuvable");
        const creneaux = await getCreneauxByPlanning(input.id);
        const organisme = await getOrganismeSettings();
        const pdfBuffer = await generatePlanningTheoriquePdf({
          ...planning,
          creneaux: creneaux as any,
          organisme: organisme ? { nom: organisme.nom ?? undefined, adresse: organisme.adresse ?? undefined, telephone: organisme.telephone ?? undefined, email: organisme.email ?? undefined } : null,
        });
        const key = `plannings/theorique-${input.id}-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        return { url };
      }),
  }),
  // ─── Plannings Pratiquess ───────────────────────────────────────────────────
  planningsPratiques: router({
    list: protectedProcedure.query(async () => {
      return listPlanningsPratiques();
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const planning = await getPlanningPratiqueById(input.id);
        if (!planning) return null;
        const creneaux = await getCreneauxPratiquesByPlanning(input.id);
        // Enrich creneaux with stagiaire phone
        const { stagiaires: stagTable } = await import("../drizzle/schema");
        const { eq: eqFn } = await import("drizzle-orm");
        const { getDb } = await import("./db");
        const db = await getDb();
        const enriched = await Promise.all(creneaux.map(async (c) => {
          if (!c.stagiaireId || !db) return { ...c, stagiairePhone: null as string | null };
          const rows = await db.select({ phone: stagTable.phone }).from(stagTable).where(eqFn(stagTable.id, c.stagiaireId)).limit(1);
          return { ...c, stagiairePhone: rows[0]?.phone ?? null };
        }));
        return { ...planning, creneaux: enriched };
      }),
    create: protectedProcedure
      .input(z.object({
        titre: z.string().min(1),
        lieu: z.string().optional(),
        adresse: z.string().optional(),
        formateurNom: z.string().optional(),
        formateurTelephone: z.string().optional(),
        dureeCreneauMinutes: z.number().default(60),
        dates: z.array(z.string()),
        notes: z.string().optional(),
        creneaux: z.array(z.object({
          heureDebut: z.string(),
          heureFin: z.string(),
          stagiaireId: z.number().nullable().optional(),
          stagiaireNom: z.string().optional(),
          stagiairePrenom: z.string().optional(),
          intitule: z.enum(["vtc", "taxi", "taxi_vtc"]).default("vtc"),
        })),
      }))
      .mutation(async ({ input }) => {
        const { creneaux, ...planningData } = input;
        const id = await createPlanningPratique(planningData);
        if (id && creneaux.length > 0) {
          await createCreneauxPratiquesBatch(creneaux.map(c => ({ ...c, planningPratiqueId: id })));
        }
        return { id };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        titre: z.string().optional(),
        lieu: z.string().optional(),
        adresse: z.string().optional(),
        formateurNom: z.string().optional(),
        formateurTelephone: z.string().optional(),
        dureeCreneauMinutes: z.number().optional(),
        dates: z.array(z.string()).optional(),
        notes: z.string().optional(),
        creneaux: z.array(z.object({
          heureDebut: z.string(),
          heureFin: z.string(),
          stagiaireId: z.number().nullable().optional(),
          stagiaireNom: z.string().optional(),
          stagiairePrenom: z.string().optional(),
          intitule: z.enum(["vtc", "taxi", "taxi_vtc"]).default("vtc"),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, creneaux, ...data } = input;
        await updatePlanningPratique(id, data);
        if (creneaux) {
          await deleteCreneauxByPlanningPratique(id);
          if (creneaux.length > 0) {
            await createCreneauxPratiquesBatch(creneaux.map(c => ({ ...c, planningPratiqueId: id })));
          }
        }
        return { success: true };
      }),
    updateCreneau: protectedProcedure
      .input(z.object({
        id: z.number(),
        stagiaireId: z.number().nullable().optional(),
        stagiaireNom: z.string().optional(),
        stagiairePrenom: z.string().optional(),
        intitule: z.enum(["vtc", "taxi", "taxi_vtc"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateCreneauPratique(id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deletePlanningPratique(input.id);
        return { success: true };
      }),
    generatePdf: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const planning = await getPlanningPratiqueById(input.id);
        if (!planning) throw new Error("Planning introuvable");
        const creneaux = await getCreneauxPratiquesByPlanning(input.id);
        const organisme = await getOrganismeSettings();
        const pdfBuffer = await generatePlanningPratiquePdf({
          titre: planning.titre,
          lieu: planning.lieu ?? undefined,
          adresse: planning.adresse ?? undefined,
          formateurNom: planning.formateurNom ?? undefined,
          formateurTelephone: planning.formateurTelephone ?? undefined,
          dates: (planning.dates as string[]) ?? [],
          creneaux: creneaux as any,
          organisme: organisme ? { nom: organisme.nom ?? undefined, adresse: organisme.adresse ?? undefined, telephone: organisme.telephone ?? undefined, email: organisme.email ?? undefined } : null,
        });
        const key = `plannings/pratique-${input.id}-${Date.now()}.pdf`;
        const { url } = await storagePut(key, pdfBuffer, "application/pdf");
        return { url };
      }),
  }),

  // ─── SMTP Config ────────────────────────────────────────────────────────────
  smtp: router({
    get: protectedProcedure.query(async () => {
      const config = await getSmtpConfig();
      return config || { host: "", port: 587, secure: true, user: "", pass: "", fromEmail: "", fromName: "", actif: false };
    }),
    update: protectedProcedure
      .input(z.object({
        host: z.string(), port: z.number(), secure: z.boolean(),
        user: z.string(), pass: z.string(),
        fromEmail: z.string(), fromName: z.string(), actif: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await upsertSmtpConfig(input);
        return { success: true };
      }),
    test: protectedProcedure
      .input(z.object({ destinataire: z.string().email() }))
      .mutation(async ({ input }) => {
        const config = await getSmtpConfig();
        if (!config || !config.actif) throw new Error("SMTP non configuré ou désactivé");
        return { success: true, message: "Email de test envoyé (simulation)" };
      }),
  }),

  // ─── SMS Config ─────────────────────────────────────────────────────────────
  smsConfig: router({
    get: protectedProcedure.query(async () => {
      const config = await getSmsConfig();
      return config || { provider: "twilio", apiKey: "", apiSecret: "", senderNumber: "", actif: false };
    }),
    update: protectedProcedure
      .input(z.object({
        provider: z.enum(["twilio", "vonage", "ovh", "free_mobile"]),
        apiKey: z.string(), apiSecret: z.string().optional().default(""),
        senderNumber: z.string(), actif: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await upsertSmsConfig(input);
        return { success: true };
      }),
    send: protectedProcedure
      .input(z.object({ destinataire: z.string(), message: z.string() }))
      .mutation(async ({ input }) => {
        const config = await getSmsConfig();
        if (!config || !config.actif) throw new Error("SMS non configuré ou désactivé");
        return { success: true, message: "SMS envoyé (simulation)" };
      }),
  }),

  // ─── Gestion Utilisateurs ───────────────────────────────────────────────────
  utilisateurs: router({
    list: protectedProcedure.query(async () => {
      return listAllUsers();
    }),
    count: protectedProcedure.query(async () => {
      return countUsers();
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["admin", "user"]).optional(),
        phone: z.string().optional(),
        poste: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Seul un admin peut créer des utilisateurs" });
        const existing = await getUserByEmail(input.email);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Un utilisateur avec cet email existe déjà" });
        const passwordHash = await hashPassword(input.password);
        const user = await createLocalUser({ name: input.name, email: input.email, passwordHash, role: input.role, phone: input.phone, poste: input.poste });
        const { addActivityLog } = await import("./db");
        await addActivityLog({ userId: ctx.user.id, userName: ctx.user.name || "Admin", action: "create", module: "utilisateurs", entityId: user?.id, entityLabel: `Utilisateur créé: ${input.name}` });
        return { success: true, user };
      }),
    update: protectedProcedure
      .input(z.object({
        userId: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        poste: z.string().optional(),
        role: z.enum(["admin", "user"]).optional(),
        password: z.string().min(6).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin" && ctx.user.id !== input.userId) throw new TRPCError({ code: "FORBIDDEN", message: "Accès non autorisé" });
        const updateData: any = {};
        if (input.name) updateData.name = input.name;
        if (input.email) updateData.email = input.email;
        if (input.phone !== undefined) updateData.phone = input.phone;
        if (input.poste !== undefined) updateData.poste = input.poste;
        if (input.role && ctx.user.role === "admin") updateData.role = input.role;
        if (input.password) updateData.passwordHash = await hashPassword(input.password);
        await updateUserFull(input.userId, updateData);
        return { success: true };
      }),
    updateRole: protectedProcedure
      .input(z.object({ userId: z.number(), role: z.enum(["admin", "user"]) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Seul un admin peut modifier les rôles");
        if (ctx.user.id === input.userId) throw new Error("Vous ne pouvez pas modifier votre propre rôle");
        await updateUserRole(input.userId, input.role);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Seul un admin peut supprimer un utilisateur");
        if (ctx.user.id === input.userId) throw new Error("Vous ne pouvez pas vous supprimer vous-même");
        await deleteUser(input.userId);
        const { addActivityLog } = await import("./db");
        await addActivityLog({ userId: ctx.user.id, userName: ctx.user.name || "Admin", action: "delete", module: "utilisateurs", entityId: input.userId, entityLabel: "Utilisateur supprimé" });
        return { success: true };
      }),
    // Journal d'activit\u00e9
    activityLog: protectedProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional(), module: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const { listActivityLogs, listActivityLogsByModule, countActivityLogs } = await import("./db");
        const limit = input?.limit ?? 50;
        const offset = input?.offset ?? 0;
        if (input?.module) {
          const logs = await listActivityLogsByModule(input.module, limit);
          return { logs, total: logs.length };
        }
        const [logs, total] = await Promise.all([listActivityLogs(limit, offset), countActivityLogs()]);
        return { logs, total };
      }),
  }),

  // ─── Préférences Utilisateur ────────────────────────────────────────────────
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
        police: z.string().optional(), theme: z.string().optional(),
        glassEffect: z.boolean().optional(), darkMode: z.boolean().optional(),
        kpiStyle: z.string().optional(),
        kpiColor1: z.string().optional(), kpiColor2: z.string().optional(),
        kpiColor3: z.string().optional(), kpiColor4: z.string().optional(),
        notifRelanceActif: z.boolean().optional(), notifRdvActif: z.boolean().optional(),
        delaiRelanceJours: z.number().optional(), rappelRdvMinutes: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return upsertPreferencesUtilisateur(ctx.user.id, input);
      }),
  }),

  // ─── Profil Utilisateur ─────────────────────────────────────────────────────
  profil: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      return user || ctx.user;
    }),
    update: protectedProcedure
      .input(z.object({ name: z.string().optional(), phone: z.string().optional(), poste: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        await updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
    uploadAvatar: protectedProcedure
      .input(z.object({ base64: z.string(), mimeType: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.base64, "base64");
        const ext = input.mimeType.includes("png") ? "png" : "jpg";
        const key = `avatars/${ctx.user.id}-${Date.now()}.${ext}`;
        const { storagePut: put } = await import("./storage");
        const { url } = await put(key, buffer, input.mimeType);
        await updateUserAvatar(ctx.user.id, url);
        return { url };
      }),
    deleteAvatar: protectedProcedure.mutation(async ({ ctx }) => {
      await updateUserAvatar(ctx.user.id, null);
      return { success: true };
    }),
  }),

  // ─── Intelligence Artificielle ─────────────────────────────────────────────────────────
  ia: router({
    chat: protectedProcedure
      .input(z.object({ message: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        return iaChat(ctx.user.id, input.message);
      }),
    suggestions: protectedProcedure.query(async () => {
      return getIaSuggestions();
    }),
    history: protectedProcedure.query(async ({ ctx }) => {
      const { listIaConversations } = await import("./db");
      const history = await listIaConversations(ctx.user.id, 50);
      return history.reverse();
    }),
    clearHistory: protectedProcedure.mutation(async ({ ctx }) => {
      const { clearIaConversations } = await import("./db");
      await clearIaConversations(ctx.user.id);
      return { success: true };
    }),
    memory: router({
      list: protectedProcedure.query(async () => {
        const { listIaMemory } = await import("./db");
        return listIaMemory();
      }),
      upsert: protectedProcedure
        .input(z.object({ cle: z.string(), contenu: z.string(), categorie: z.enum(["process", "tarif", "template", "preference", "contact", "autre"]) }))
        .mutation(async ({ input }) => {
          const { upsertIaMemory } = await import("./db");
          return upsertIaMemory(input.cle, input.contenu, input.categorie);
        }),
      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          const { deleteIaMemory } = await import("./db");
          await deleteIaMemory(input.id);
          return { success: true };
        }),
    }),
  }),
  dossier: router({
    create: protectedProcedure
      .input(z.object({
        prospectId: z.number(),
        formation: z.string().optional(),
        documentsRequis: z.array(z.string()),
        message: z.string().optional(),
        flyerUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const crypto = await import("crypto");
        const token = crypto.randomBytes(32).toString("hex");
        const { createDossierLink } = await import("./db");
        const id = await createDossierLink({
          prospectId: input.prospectId,
          token,
          formation: input.formation ?? null,
          documentsRequis: input.documentsRequis,
          message: input.message ?? null,
          flyerUrl: input.flyerUrl ?? null,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        });
        return { id, token };
      }),
    listByProspect: protectedProcedure
      .input(z.object({ prospectId: z.number() }))
      .query(async ({ input }) => {
        const { getDossierLinksByProspect } = await import("./db");
        return getDossierLinksByProspect(input.prospectId);
      }),
    getDocuments: protectedProcedure
      .input(z.object({ dossierId: z.number() }))
      .query(async ({ input }) => {
        const { getProspectDocuments } = await import("./db");
        return getProspectDocuments(input.dossierId);
      }),
    getDocumentsByProspect: protectedProcedure
      .input(z.object({ prospectId: z.number() }))
      .query(async ({ input }) => {
        const { getDocumentsByProspect } = await import("./db");
        return getDocumentsByProspect(input.prospectId);
      }),
    // Public routes (no auth needed) for prospect form
    getPublic: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const { getDossierLinkByToken } = await import("./db");
        const dossier = await getDossierLinkByToken(input.token);
        if (!dossier) throw new TRPCError({ code: "NOT_FOUND", message: "Lien invalide ou expir\u00e9" });
        if (dossier.expiresAt && dossier.expiresAt < new Date()) throw new TRPCError({ code: "NOT_FOUND", message: "Ce lien a expir\u00e9" });
        if (dossier.completedAt) return { ...dossier, completed: true };
        return { ...dossier, completed: false };
      }),
    submitDocument: publicProcedure
      .input(z.object({
        token: z.string(),
        documentType: z.string(),
        fileName: z.string(),
        fileBase64: z.string(),
        mimeType: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDossierLinkByToken, addProspectDocument } = await import("./db");
        const { storagePut } = await import("./storage");
        const dossier = await getDossierLinkByToken(input.token);
        if (!dossier) throw new TRPCError({ code: "NOT_FOUND", message: "Lien invalide" });
        if (dossier.completedAt) throw new TRPCError({ code: "BAD_REQUEST", message: "Dossier d\u00e9j\u00e0 soumis" });
        const buffer = Buffer.from(input.fileBase64, "base64");
        const crypto = await import("crypto");
        const suffix = crypto.randomBytes(4).toString("hex");
        const fileKey = `prospect-docs/${dossier.prospectId}/${input.documentType.replace(/[^a-zA-Z0-9]/g, '_')}-${suffix}-${input.fileName}`;
        const { url } = await storagePut(fileKey, buffer, input.mimeType || "application/octet-stream");
        const docId = await addProspectDocument({
          dossierId: dossier.id,
          prospectId: dossier.prospectId,
          documentType: input.documentType,
          fileName: input.fileName,
          fileUrl: url,
          fileKey,
          mimeType: input.mimeType ?? null,
          fileSize: buffer.length,
        });
        return { id: docId, url };
      }),
    submitComplete: publicProcedure
      .input(z.object({ token: z.string() }))
      .mutation(async ({ input }) => {
        const { getDossierLinkByToken, markDossierCompleted } = await import("./db");
        const dossier = await getDossierLinkByToken(input.token);
        if (!dossier) throw new TRPCError({ code: "NOT_FOUND", message: "Lien invalide" });
        await markDossierCompleted(dossier.id);
        return { success: true };
      }),
  }),

  // ═══════════════════════════════════════════════════════════════════════════
  // FINANCES — Statistiques et rapports financiers
  // ═══════════════════════════════════════════════════════════════════════════
  finances: router({
    statsFinancement: protectedProcedure.query(async () => {
      const { getDb } = await import("./db");
      const { inscriptionsSessions, stagiaires } = await import("../drizzle/schema");
      const { eq } = await import("drizzle-orm");
      const db = await getDb();
      if (!db) return [];
      const inscriptions = await db.select({
        financement: inscriptionsSessions.financement,
        montantTotal: stagiaires.montantTotal,
      }).from(inscriptionsSessions)
        .leftJoin(stagiaires, eq(inscriptionsSessions.stagiaireId, stagiaires.id));
      const map: Record<string, { count: number; montant: number }> = {};
      for (const row of inscriptions) {
        const key = row.financement ?? "Non renseigné";
        if (!map[key]) map[key] = { count: 0, montant: 0 };
        map[key].count++;
        map[key].montant += Number(row.montantTotal ?? 0);
      }
      return Object.entries(map)
        .map(([type, data]) => ({ type, ...data }))
        .sort((a, b) => b.montant - a.montant);
    }),
  }),

  // ═══════════════════════════════════════════════════════════════════════════
  // DOCUMENTS QUALIOPI — Génération individuelle et en masse
  // ═══════════════════════════════════════════════════════════════════════════
  qualiopiDocs: router({
    // Liste des types de documents disponibles
    docTypes: protectedProcedure
      .input(z.object({ sessionId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        const FCO_TYPES = ["attestation_entree_fco", "attestation_fin_fco", "convocation_fco", "emargement_fco"];
        let isFCOSession = false;
        if (input?.sessionId) {
          const sess = await getSessionById(input.sessionId);
          isFCOSession = sess?.typeSession === "fco" || sess?.typeSession === "mobilite";
        }
        return Object.entries(DOC_TYPE_INFO)
          .filter(([key]) => isFCOSession ? FCO_TYPES.includes(key) : !FCO_TYPES.includes(key))
          .map(([key, info]) => ({
            type: key,
            label: info.label,
            bloc: info.bloc,
            needsStagiaire: info.needsStagiaire,
          }));
      }),

    // Générer un document individuel pour un stagiaire
    generate: protectedProcedure
      .input(z.object({
        type: z.string(),
        stagiaireId: z.number().optional(),
        sessionId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const docType = input.type as QualiopiDocType;
        const info = DOC_TYPE_INFO[docType];
        if (!info) throw new TRPCError({ code: "BAD_REQUEST", message: "Type de document inconnu" });

        // Récupérer les données nécessaires
        const orgSettings = await getOrganismeSettings();
        const org: OrganismeData = {
          nom: orgSettings?.nom || "INSTITUT TAXI",
          siret: orgSettings?.siret || "",
          nda: orgSettings?.nda || "",
          adresse: orgSettings?.adresse || "",
          codePostal: orgSettings?.codePostal || "",
          ville: orgSettings?.ville || "",
          telephone: orgSettings?.telephone || "",
          email: orgSettings?.email || "",
          siteWeb: orgSettings?.siteWeb || "",
          logoUrl: orgSettings?.logoUrl || undefined,
          couleurPrincipale: orgSettings?.couleurPrincipale || undefined,
          cachetUrl: orgSettings?.cachetUrl || undefined,
        };

        const session = await getSessionById(input.sessionId);
        if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });

        const sessionData: SessionData = {
          id: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation || "",
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut,
          heureFin: session.heureFin,
          lieu: session.lieu,
          formateur: session.formateur,
          capaciteMax: session.capaciteMax || 30,
          dureeHeures: session.dureeHeures ?? undefined,
          modalite: (session as any).modalite ?? undefined,
        };

        let stagiaireData: StagiaireData | null = null;
        if (info.needsStagiaire) {
          if (!input.stagiaireId) throw new TRPCError({ code: "BAD_REQUEST", message: "stagiaireId requis pour ce type de document" });
          const stagiaire = await getStagiaireById(input.stagiaireId);
          if (!stagiaire) throw new TRPCError({ code: "NOT_FOUND", message: "Stagiaire introuvable" });
          stagiaireData = {
            id: stagiaire.id,
            nom: stagiaire.nom,
            prenom: stagiaire.prenom,
            phone: stagiaire.phone || "",
            email: stagiaire.email,
            adresse: stagiaire.adresse ?? null,
            codePostal: stagiaire.codePostal ?? null,
            ville: stagiaire.ville,
            formation: stagiaire.formation,
            montantTotal: stagiaire.montantTotal,
            numeroCMA: stagiaire.numeroCMA ?? undefined,
            dateInscription: (stagiaire as any).dateInscription || undefined,
            dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
            formule: stagiaire.formule ?? null,
          };
        }

        // Compter les stagiaires pour le bilan pédagogique
        let nbStagiaires = 0;
        if (docType === "bilan_pedagogique") {
          nbStagiaires = await countInscriptionsBySession(input.sessionId);
        }

        // Générer le numéro de contrat AVANT le PDF pour synchronisation
        const contratNumeroGenere = docType === "contrat" ? await getNextNumeroContrat() : undefined;

        // Générer le PDF
        const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, nbStagiaires, contratNumeroGenere);

        // Upload vers S3
        const stagName = stagiaireData ? `_${stagiaireData.nom.replace(/\s/g, "_")}` : "";
        const fileKey = `qualiopi/${session.id}/${docType}${stagName}_${Date.now()}.pdf`;
        const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");

        // Sauvegarder en base
        const docId = await createGeneratedDocument({
          type: docType as any,
          stagiaireId: input.stagiaireId ?? null,
          sessionId: input.sessionId,
          titre: `${info.label}${stagiaireData ? " — " + stagiaireData.nom : ""}`,
          pdfUrl: url,
          statut: "genere",
          bloc: info.bloc,
          ...(contratNumeroGenere ? { contratNumero: contratNumeroGenere } : {}),
        } as any);

        return { id: docId, url, titre: info.label };
      }),

    // Prévisualiser un document (génère PDF temporaire sans sauvegarder en base)
    preview: protectedProcedure
      .input(z.object({
        type: z.string(),
        stagiaireId: z.number().optional(),
        sessionId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const docType = input.type as QualiopiDocType;
        const info = DOC_TYPE_INFO[docType];
        if (!info) throw new TRPCError({ code: "BAD_REQUEST", message: "Type de document inconnu" });

        const orgSettings = await getOrganismeSettings();
        const org: OrganismeData = {
          nom: orgSettings?.nom || "INSTITUT TAXI",
          siret: orgSettings?.siret || "",
          nda: orgSettings?.nda || "",
          adresse: orgSettings?.adresse || "",
          codePostal: orgSettings?.codePostal || "",
          ville: orgSettings?.ville || "",
          telephone: orgSettings?.telephone || "",
          email: orgSettings?.email || "",
          siteWeb: orgSettings?.siteWeb || "",
          logoUrl: orgSettings?.logoUrl || undefined,
          couleurPrincipale: orgSettings?.couleurPrincipale || undefined,
          cachetUrl: orgSettings?.cachetUrl || undefined,
        };

        const session = await getSessionById(input.sessionId);
        if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });
        const sessionData: SessionData = {
          id: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation || "",
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut,
          heureFin: session.heureFin,
          lieu: session.lieu,
          formateur: session.formateur,
          capaciteMax: session.capaciteMax || 30,
          dureeHeures: session.dureeHeures ?? undefined,
          modalite: (session as any).modalite ?? undefined,
        };

        let stagiaireData: StagiaireData | null = null;
        if (info.needsStagiaire) {
          if (!input.stagiaireId) throw new TRPCError({ code: "BAD_REQUEST", message: "stagiaireId requis pour ce type de document" });
          const stagiaire = await getStagiaireById(input.stagiaireId);
          if (!stagiaire) throw new TRPCError({ code: "NOT_FOUND", message: "Stagiaire introuvable" });
          stagiaireData = {
            id: stagiaire.id,
            nom: stagiaire.nom,
            prenom: stagiaire.prenom,
            phone: stagiaire.phone || "",
            email: stagiaire.email,
            adresse: stagiaire.adresse ?? null,
            codePostal: stagiaire.codePostal ?? null,
            ville: stagiaire.ville,
            formation: stagiaire.formation,
            montantTotal: stagiaire.montantTotal,
            numeroCMA: stagiaire.numeroCMA ?? undefined,
            dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
            formule: stagiaire.formule ?? null,
          };
        }

        let nbStagiaires = 0;
        if (docType === "bilan_pedagogique") {
          nbStagiaires = await countInscriptionsBySession(input.sessionId);
        }

        const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, nbStagiaires);
        // Upload temporaire (clé avec préfixe preview/)
        const stagName = stagiaireData ? `_${stagiaireData.nom.replace(/\s/g, "_")}` : "";
        const fileKey = `preview/${session.id}/${docType}${stagName}_${Date.now()}.pdf`;
        const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
        return { url };
      }),

    // Générer en masse pour tous les stagiaires d'une session
    generateBulk: protectedProcedure
      .input(z.object({
        type: z.string(),
        sessionId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const docType = input.type as QualiopiDocType;
        const info = DOC_TYPE_INFO[docType];
        if (!info) throw new TRPCError({ code: "BAD_REQUEST", message: "Type de document inconnu" });

        const orgSettings = await getOrganismeSettings();
        const org: OrganismeData = {
          nom: orgSettings?.nom || "INSTITUT TAXI",
          siret: orgSettings?.siret || "",
          nda: orgSettings?.nda || "",
          adresse: orgSettings?.adresse || "",
          codePostal: orgSettings?.codePostal || "",
          ville: orgSettings?.ville || "",
          telephone: orgSettings?.telephone || "",
          email: orgSettings?.email || "",
          siteWeb: orgSettings?.siteWeb || "",
          logoUrl: orgSettings?.logoUrl || undefined,
          couleurPrincipale: orgSettings?.couleurPrincipale || undefined,
          cachetUrl: orgSettings?.cachetUrl || undefined,
        };

        const session = await getSessionById(input.sessionId);
        if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });

        const sessionData: SessionData = {
          id: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation || "",
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut,
          heureFin: session.heureFin,
          lieu: session.lieu,
          formateur: session.formateur,
          capaciteMax: session.capaciteMax || 30,
          dureeHeures: session.dureeHeures ?? undefined,
          modalite: (session as any).modalite ?? undefined,
        };

        if (!info.needsStagiaire) {
          // Document de session (pas besoin de stagiaire)
          const nbStagiaires = await countInscriptionsBySession(input.sessionId);
          const pdfBuffer = await generateQualiopiDocument(docType, null, sessionData, org, nbStagiaires);
          const fileKey = `qualiopi/${session.id}/${docType}_session_${Date.now()}.pdf`;
          const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
          const docId = await createGeneratedDocument({
            type: docType as any,
            sessionId: input.sessionId,
            titre: `${info.label} — ${session.titre}`,
            pdfUrl: url,
            statut: "genere",
            bloc: info.bloc,
          } as any);
          return { generated: [{ id: docId, url, titre: info.label }], count: 1 };
        }

        // Récupérer tous les stagiaires inscrits
        const inscriptions = await listInscriptionsBySession(input.sessionId);
        if (inscriptions.length === 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Aucun stagiaire inscrit dans cette session" });
        }

        const results: { id: number; url: string; titre: string; stagiaireNom: string }[] = [];

        for (const insc of inscriptions) {
          const stagiaire = await getStagiaireById(insc.inscription.stagiaireId);
          if (!stagiaire) continue;

          const stagiaireData: StagiaireData = {
            id: stagiaire.id,
            nom: stagiaire.nom,
            prenom: stagiaire.prenom,
            phone: stagiaire.phone || "",
            email: stagiaire.email,
            adresse: stagiaire.adresse ?? null,
            codePostal: stagiaire.codePostal ?? null,
            ville: stagiaire.ville,
            formation: stagiaire.formation,
            montantTotal: stagiaire.montantTotal,
            numeroCMA: stagiaire.numeroCMA ?? undefined,
            dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
            formule: stagiaire.formule ?? null,
            financement: (insc.inscription as any).financement ?? null,
          };

          const contratNumeroGenere = docType === "contrat" ? await getNextNumeroContrat() : undefined;
          const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, 0, contratNumeroGenere);
          const fileKey = `qualiopi/${session.id}/${docType}_${stagiaire.nom.replace(/\s/g, "_")}_${Date.now()}.pdf`;
          const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");

          const docId = await createGeneratedDocument({
            type: docType as any,
            stagiaireId: stagiaire.id,
            sessionId: input.sessionId,
            titre: `${info.label} — ${stagiaire.nom}`,
            pdfUrl: url,
            statut: "genere",
            bloc: info.bloc,
            ...(contratNumeroGenere ? { contratNumero: contratNumeroGenere } : {}),
          } as any);

          results.push({ id: docId, url, titre: info.label, stagiaireNom: `${stagiaire.prenom || ""} ${stagiaire.nom}`.trim() });
        }

        return { generated: results, count: results.length };
      }),

    // Générer un document individuel pour un stagiaire spécifique
    generateForStagiaire: protectedProcedure
      .input(z.object({
        type: z.string(),
        sessionId: z.number(),
        stagiaireId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const docType = input.type as QualiopiDocType;
        const info = DOC_TYPE_INFO[docType];
        if (!info) throw new TRPCError({ code: "BAD_REQUEST", message: "Type de document inconnu" });

        const [orgSettings, session, stagiaire] = await Promise.all([
          getOrganismeSettings(),
          getSessionById(input.sessionId),
          getStagiaireById(input.stagiaireId),
        ]);
        if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });
        if (!stagiaire && info.needsStagiaire) throw new TRPCError({ code: "NOT_FOUND", message: "Stagiaire introuvable" });

        const org: OrganismeData = {
          nom: orgSettings?.nom || "INSTITUT TAXI",
          siret: orgSettings?.siret || "",
          nda: orgSettings?.nda || "",
          adresse: orgSettings?.adresse || "",
          codePostal: orgSettings?.codePostal || "",
          ville: orgSettings?.ville || "",
          telephone: orgSettings?.telephone || "",
          email: orgSettings?.email || "",
          siteWeb: orgSettings?.siteWeb || "",
          logoUrl: orgSettings?.logoUrl || undefined,
          couleurPrincipale: orgSettings?.couleurPrincipale || undefined,
          cachetUrl: orgSettings?.cachetUrl || undefined,
        };

        const sessionData: SessionData = {
          id: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation || "",
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          heureDebut: session.heureDebut,
          heureFin: session.heureFin,
          lieu: session.lieu,
          formateur: session.formateur,
          capaciteMax: session.capaciteMax || 30,
          dureeHeures: session.dureeHeures ?? undefined,
          modalite: (session as any).modalite ?? undefined,
        };

        let stagiaireData: StagiaireData | null = null;
        if (stagiaire) {
          // Récupérer le financement depuis l'inscription
          const inscriptions = await listInscriptionsBySession(input.sessionId);
          const insc = inscriptions.find(i => i.inscription.stagiaireId === input.stagiaireId);
          stagiaireData = {
            id: stagiaire.id,
            nom: stagiaire.nom,
            prenom: stagiaire.prenom,
            phone: stagiaire.phone || "",
            email: stagiaire.email,
            adresse: stagiaire.adresse ?? null,
            codePostal: stagiaire.codePostal ?? null,
            ville: stagiaire.ville,
            formation: stagiaire.formation,
            montantTotal: stagiaire.montantTotal,
            numeroCMA: stagiaire.numeroCMA ?? undefined,
            dureePersonnalisee: stagiaire.dureePersonnalisee ?? null,
            formule: stagiaire.formule ?? null,
            financement: (insc?.inscription as any)?.financement ?? null,
          };
        }

        const contratNumeroGenere = docType === "contrat" ? await getNextNumeroContrat() : undefined;
        const pdfBuffer = await generateQualiopiDocument(docType, stagiaireData, sessionData, org, 0, contratNumeroGenere);
        const nomFichier = stagiaire ? `${stagiaire.nom.replace(/\s/g, "_")}` : "session";
        const fileKey = `qualiopi/${session.id}/${docType}_${nomFichier}_${Date.now()}.pdf`;
        const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");

        const docId = await createGeneratedDocument({
          type: docType as any,
          stagiaireId: stagiaire?.id,
          sessionId: input.sessionId,
          titre: `${info.label} — ${stagiaire ? `${stagiaire.prenom || ""} ${stagiaire.nom}`.trim() : session.titre}`,
          pdfUrl: url,
          statut: "genere",
          bloc: info.bloc,
          ...(contratNumeroGenere ? { contratNumero: contratNumeroGenere } : {}),
        } as any);

        return { id: docId, url, titre: info.label };
      }),

    // Lister les documents générés (filtrables)
    list: protectedProcedure
      .input(z.object({
        stagiaireId: z.number().optional(),
        sessionId: z.number().optional(),
        bloc: z.enum(["inscription", "intermediaire", "final"]).optional(),
      }).optional())
      .query(async ({ input }) => {
        return listGeneratedDocuments(input ?? {});
      }),

    // Supprimer un document généré
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteGeneratedDocument(input.id);
        return { success: true };
      }),

    // ─── Templates personnalisés ─────────────────────────────────────────
    // Conformité Qualiopi par session
    conformite: protectedProcedure.query(async () => {
      // Récupérer toutes les sessions
      const allSessions = await listSessions();
      // Doc types par bloc
      const docTypesByBloc: Record<string, { type: string; label: string; needsStagiaire: boolean }[]> = {
        inscription: [],
        intermediaire: [],
        final: [],
      };
      for (const [key, info] of Object.entries(DOC_TYPE_INFO)) {
        docTypesByBloc[info.bloc].push({ type: key, label: info.label, needsStagiaire: info.needsStagiaire });
      }

      const results = await Promise.all(allSessions.map(async (session) => {
        // Inscrits de la session
        const inscrits = await listInscriptionsBySession(session.id);
        const nbStagiaires = inscrits.length;

        // Documents générés pour cette session
        const docs = await listGeneratedDocuments({ sessionId: session.id });

        // Calculer la conformité par bloc
        const blocs = ["inscription", "intermediaire", "final"].map(bloc => {
          const typesBloc = docTypesByBloc[bloc] || [];
          // Docs qui nécessitent un stagiaire : requis = nbTypes * nbStagiaires
          // Docs qui ne nécessitent PAS un stagiaire : requis = nbTypes * 1
          const typesAvecStagiaire = typesBloc.filter(t => t.needsStagiaire);
          const typesSansStagiaire = typesBloc.filter(t => !t.needsStagiaire);
          const requis = (typesAvecStagiaire.length * Math.max(nbStagiaires, 1)) + typesSansStagiaire.length;
          const docsBloc = docs.filter((d: any) => d.bloc === bloc);
          const generes = docsBloc.length;

          // Détail par type de document
          const detailTypes = typesBloc.map(t => {
            if (t.needsStagiaire) {
              const docsType = docsBloc.filter((d: any) => d.type === t.type);
              const stagiairesCouvert = new Set(docsType.map((d: any) => d.stagiaireId));
              return {
                type: t.type,
                label: t.label,
                needsStagiaire: true,
                requis: Math.max(nbStagiaires, 1),
                generes: stagiairesCouvert.size,
                stagiairesManquants: inscrits
                  .filter((i: any) => !stagiairesCouvert.has(i.stagiaireId))
                  .map((i: any) => ({ id: i.stagiaireId, nom: i.stagiaireNom || "Stagiaire" })),
              };
            } else {
              const docsType = docsBloc.filter((d: any) => d.type === t.type);
              return {
                type: t.type,
                label: t.label,
                needsStagiaire: false,
                requis: 1,
                generes: Math.min(docsType.length, 1),
                stagiairesManquants: [],
              };
            }
          });

          const score = requis > 0 ? Math.round((generes / requis) * 100) : 100;
          return { bloc, requis, generes, score: Math.min(score, 100), detailTypes };
        });

        const totalRequis = blocs.reduce((s, b) => s + b.requis, 0);
        const totalGeneres = blocs.reduce((s, b) => s + b.generes, 0);
        const scoreGlobal = totalRequis > 0 ? Math.round((totalGeneres / totalRequis) * 100) : 100;

        return {
          sessionId: session.id,
          titre: session.titre,
          typeFormation: session.typeFormation,
          dateDebut: session.dateDebut,
          dateFin: session.dateFin,
          statut: session.statut,
          nbStagiaires,
          scoreGlobal: Math.min(scoreGlobal, 100),
          blocs,
        };
      }));

      return results;
    }),

    exportConformitePdf: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ input }) => {
        const session = await getSessionById(input.sessionId);
        if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });
        const org = await getOrganismeSettings();
        const inscrits = await listInscriptionsBySession(session.id);
        const docs = await listGeneratedDocuments({ sessionId: session.id });
        const nbStagiaires = inscrits.length;

        // Calculer conformité par bloc
        const docTypesByBloc: Record<string, { type: string; label: string; needsStagiaire: boolean }[]> = {
          inscription: [], intermediaire: [], final: [],
        };
        for (const [key, info] of Object.entries(DOC_TYPE_INFO)) {
          docTypesByBloc[info.bloc].push({ type: key, label: info.label, needsStagiaire: info.needsStagiaire });
        }

        const blocsData = ["inscription", "intermediaire", "final"].map(bloc => {
          const typesBloc = docTypesByBloc[bloc] || [];
          const typesAvecStagiaire = typesBloc.filter(t => t.needsStagiaire);
          const typesSansStagiaire = typesBloc.filter(t => !t.needsStagiaire);
          const requis = (typesAvecStagiaire.length * Math.max(nbStagiaires, 1)) + typesSansStagiaire.length;
          const docsBloc = docs.filter((d: any) => d.bloc === bloc);
          const generes = docsBloc.length;
          const score = requis > 0 ? Math.round((generes / requis) * 100) : 100;

          const detailTypes = typesBloc.map(t => {
            if (t.needsStagiaire) {
              const docsType = docsBloc.filter((d: any) => d.type === t.type);
              const stagiairesCouvert = new Set(docsType.map((d: any) => d.stagiaireId));
              return {
                label: t.label,
                requis: Math.max(nbStagiaires, 1),
                generes: stagiairesCouvert.size,
                manquants: inscrits.filter((i: any) => !stagiairesCouvert.has(i.stagiaireId)).map((i: any) => i.stagiaireNom || "Stagiaire"),
              };
            } else {
              const docsType = docsBloc.filter((d: any) => d.type === t.type);
              return { label: t.label, requis: 1, generes: Math.min(docsType.length, 1), manquants: [] as string[] };
            }
          });
          return { bloc, score: Math.min(score, 100), requis, generes, detailTypes };
        });

        const totalRequis = blocsData.reduce((s, b) => s + b.requis, 0);
        const totalGeneres = blocsData.reduce((s, b) => s + b.generes, 0);
        const scoreGlobal = totalRequis > 0 ? Math.round((totalGeneres / totalRequis) * 100) : 100;

        // Générer le PDF
        const PDFDocument = (await import("pdfkit")).default;
        const pdfDoc = new PDFDocument({ size: "A4", margin: 50 });
        const chunks: Buffer[] = [];
        pdfDoc.on("data", (chunk: Buffer) => chunks.push(chunk));

        const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
          pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
          pdfDoc.on("error", reject);

          const NAVY = "#1e2d5a";
          const GOLD = "#f0b429";
          const GREEN = "#16a34a";
          const ORANGE = "#ea580c";
          const RED = "#dc2626";
          const GRAY = "#6b7280";

          // En-tête
          pdfDoc.rect(0, 0, 595, 100).fill(NAVY);
          pdfDoc.fillColor("white").fontSize(20).text("Rapport de Conformité Qualiopi", 50, 30);
          pdfDoc.fontSize(11).text(org?.nom || "Institut Taxi", 50, 58);
          pdfDoc.fontSize(9).text(`Généré le ${new Date().toLocaleDateString("fr-FR")}`, 50, 76);

          // Infos session
          pdfDoc.fillColor(NAVY).fontSize(16).text(session.titre || "Session", 50, 120);
          pdfDoc.fillColor(GRAY).fontSize(10);
          const formations = session.typeFormation || "";
          const dateD = session.dateDebut ? new Date(session.dateDebut).toLocaleDateString("fr-FR") : "";
          const dateF = session.dateFin ? new Date(session.dateFin).toLocaleDateString("fr-FR") : "";
          pdfDoc.text(`Formation : ${formations}  |  Du ${dateD} au ${dateF}  |  ${nbStagiaires} stagiaire(s)`, 50, 145);

          // Score global
          const scoreColor = scoreGlobal >= 100 ? GREEN : scoreGlobal > 0 ? ORANGE : RED;
          const scoreLabel = scoreGlobal >= 100 ? "CONFORME" : scoreGlobal > 0 ? "PARTIELLE" : "NON CONFORME";
          pdfDoc.rect(50, 170, 495, 50).lineWidth(1).strokeColor(scoreColor).stroke();
          pdfDoc.fillColor(scoreColor).fontSize(22).text(`${Math.min(scoreGlobal, 100)}%`, 70, 180);
          pdfDoc.fillColor(NAVY).fontSize(12).text(`Score global : ${scoreLabel}`, 150, 182);
          pdfDoc.fillColor(GRAY).fontSize(9).text(`${totalGeneres} documents générés sur ${totalRequis} requis`, 150, 200);

          let yPos = 240;
          const blocLabels: Record<string, string> = { inscription: "Bloc Inscription", intermediaire: "Bloc Intermédiaire", final: "Bloc Final" };

          for (const blocData of blocsData) {
            if (yPos > 700) { pdfDoc.addPage(); yPos = 50; }

            const bColor = blocData.score >= 100 ? GREEN : blocData.score > 0 ? ORANGE : RED;
            pdfDoc.rect(50, yPos, 495, 24).fill(NAVY);
            pdfDoc.fillColor("white").fontSize(11).text(`${blocLabels[blocData.bloc]}  —  ${blocData.score}%  (${blocData.generes}/${blocData.requis})`, 60, yPos + 6);
            yPos += 30;

            // En-tête tableau
            pdfDoc.fillColor(GRAY).fontSize(8);
            pdfDoc.text("Document", 60, yPos);
            pdfDoc.text("Requis", 300, yPos);
            pdfDoc.text("Générés", 350, yPos);
            pdfDoc.text("Statut", 400, yPos);
            pdfDoc.text("Manquants", 450, yPos);
            yPos += 14;
            pdfDoc.moveTo(50, yPos).lineTo(545, yPos).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
            yPos += 4;

            for (const dt of blocData.detailTypes) {
              if (yPos > 750) { pdfDoc.addPage(); yPos = 50; }
              pdfDoc.fillColor(NAVY).fontSize(8).text(dt.label, 60, yPos, { width: 230 });
              pdfDoc.fillColor(GRAY).text(String(dt.requis), 310, yPos);
              const gColor = dt.generes >= dt.requis ? GREEN : dt.generes > 0 ? ORANGE : RED;
              pdfDoc.fillColor(gColor).text(String(dt.generes), 360, yPos);
              const statut = dt.generes >= dt.requis ? "OK" : dt.generes > 0 ? "Partiel" : "Manquant";
              pdfDoc.fillColor(gColor).text(statut, 405, yPos);
              if (dt.manquants.length > 0) {
                pdfDoc.fillColor(RED).fontSize(7).text(dt.manquants.join(", "), 450, yPos, { width: 95 });
              }
              yPos += 16;
            }
            yPos += 10;
          }

          // Détail par stagiaire
          if (inscrits.length > 0) {
            if (yPos > 650) { pdfDoc.addPage(); yPos = 50; }
            pdfDoc.rect(50, yPos, 495, 24).fill(NAVY);
            pdfDoc.fillColor("white").fontSize(11).text("Détail par stagiaire", 60, yPos + 6);
            yPos += 30;

            for (const inscrit of inscrits) {
              if (yPos > 730) { pdfDoc.addPage(); yPos = 50; }
              const nom = (inscrit as any).stagiaireNom || "Stagiaire";
              const stagDocs = docs.filter((d: any) => d.stagiaireId === (inscrit as any).stagiaireId);
              const allPerStagiaire = Object.entries(DOC_TYPE_INFO).filter(([, v]) => v.needsStagiaire);
              const totalReq = allPerStagiaire.length;
              const totalGen = new Set(stagDocs.map((d: any) => d.type)).size;
              const pct = totalReq > 0 ? Math.round((totalGen / totalReq) * 100) : 100;
              const sColor = pct >= 100 ? GREEN : pct > 0 ? ORANGE : RED;

              pdfDoc.fillColor(NAVY).fontSize(9).text(nom, 60, yPos);
              pdfDoc.fillColor(sColor).text(`${pct}% (${totalGen}/${totalReq} documents)`, 250, yPos);

              // Documents manquants
              const typesGeneres = new Set(stagDocs.map((d: any) => d.type));
              const manquants = allPerStagiaire.filter(([k]) => !typesGeneres.has(k)).map(([, v]) => v.label);
              if (manquants.length > 0) {
                yPos += 12;
                pdfDoc.fillColor(RED).fontSize(7).text(`Manquants : ${manquants.join(", ")}`, 70, yPos, { width: 470 });
              }
              yPos += 16;
            }
          }

          // Pied de page
          if (yPos > 730) { pdfDoc.addPage(); yPos = 50; }
          yPos += 20;
          pdfDoc.moveTo(50, yPos).lineTo(545, yPos).strokeColor("#e5e7eb").lineWidth(0.5).stroke();
          yPos += 10;
          pdfDoc.fillColor(GRAY).fontSize(7);
          if (org?.siret) pdfDoc.text(`SIRET : ${org.siret}`, 50, yPos);
          if (org?.nda) pdfDoc.text(`N° Déclaration d'activité : ${org.nda}`, 250, yPos);
          pdfDoc.text(`${org?.nom || "Institut Taxi"} — Rapport de conformité Qualiopi`, 50, yPos + 12);

          pdfDoc.end();
        });

        const fileKey = `conformite/rapport-${session.id}-${Date.now()}.pdf`;
        const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
        return { url };
      }),

    templates: router({
      list: protectedProcedure
        .input(z.object({ bloc: z.enum(["inscription", "intermediaire", "final"]).optional() }).optional())
        .query(async ({ input }) => {
          return listDocumentTemplates(input?.bloc);
        }),
      get: protectedProcedure
        .input(z.object({ id: z.number() }))
        .query(async ({ input }) => {
          return getDocumentTemplate(input.id);
        }),
      create: protectedProcedure
        .input(z.object({
          nom: z.string().min(1),
          slug: z.string().min(1),
          bloc: z.enum(["inscription", "intermediaire", "final"]),
          description: z.string().optional(),
          contenuHtml: z.string(),
          champsVariables: z.string().optional(),
          ordre: z.number().optional(),
          actif: z.boolean().optional(),
        }))
        .mutation(async ({ input }) => {
          const id = await createDocumentTemplate(input as any);
          return { id };
        }),
      update: protectedProcedure
        .input(z.object({
          id: z.number(),
          nom: z.string().optional(),
          description: z.string().optional(),
          contenuHtml: z.string().optional(),
          champsVariables: z.string().optional(),
          ordre: z.number().optional(),
          actif: z.boolean().optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, ...data } = input;
          await updateDocumentTemplate(id, data as any);
          return { success: true };
        }),
      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await deleteDocumentTemplate(input.id);
          return { success: true };
        }),
    }),
  }),

  // ─── Migration (Import / Export) ──────────────────────────────────────────────────────
  migration: router({
    exportProspects: protectedProcedure.query(async () => {
      const prospects = await listProspects();
      const headers = ["Nom", "Pr\u00e9nom", "Email", "T\u00e9l\u00e9phone", "Type Formation", "Statut", "Source", "Date Cr\u00e9ation"];
      const rows = prospects.map((p: any) => [
        p.nom || "", p.prenom || "", p.email || "", p.telephone || "",
        p.typeFormation || "", p.statut || "", p.source || "",
        p.createdAt ? new Date(p.createdAt).toLocaleDateString("fr-FR") : "",
      ]);
      return { headers, rows, count: rows.length };
    }),
    exportStagiaires: protectedProcedure.query(async () => {
      const stagiaires = await listStagiaires();
      const headers = ["Nom", "Pr\u00e9nom", "Email", "T\u00e9l\u00e9phone", "Type Formation", "Statut", "Date Naissance", "Adresse", "Date Cr\u00e9ation"];
      const rows = stagiaires.map((s: any) => [
        s.nom || "", s.prenom || "", s.email || "", s.telephone || "",
        s.typeFormation || "", s.statut || "",
        s.dateNaissance ? new Date(s.dateNaissance).toLocaleDateString("fr-FR") : "",
        s.adresse || "",
        s.createdAt ? new Date(s.createdAt).toLocaleDateString("fr-FR") : "",
      ]);
      return { headers, rows, count: rows.length };
    }),
    exportSessions: protectedProcedure.query(async () => {
      const sessions = await listSessions();
      const headers = ["Titre", "Type Formation", "Date D\u00e9but", "Date Fin", "Lieu", "Capacit\u00e9 Max", "Statut", "Tarif"];
      const rows = sessions.map((s: any) => [
        s.titre || "", s.typeFormation || "",
        s.dateDebut ? new Date(s.dateDebut).toLocaleDateString("fr-FR") : "",
        s.dateFin ? new Date(s.dateFin).toLocaleDateString("fr-FR") : "",
        s.lieu || "", s.capaciteMax?.toString() || "", s.statut || "", s.tarif?.toString() || "",
      ]);
      return { headers, rows, count: rows.length };
    }),
    importProspects: protectedProcedure
      .input(z.object({
        rows: z.array(z.object({
          nom: z.string(), prenom: z.string().optional(),
          email: z.string().optional(), telephone: z.string().optional(),
          typeFormation: z.string().optional(), financement: z.string().optional(),
          source: z.string().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        let imported = 0;
        let errors = 0;
        for (const row of input.rows) {
          try {
            await createProspect({
              nom: row.nom, prenom: row.prenom || "",
              email: row.email || "", telephone: row.telephone || "",
              typeFormation: row.typeFormation || "Initiale Taxi",
              source: row.source || "Import CSV",
              statut: "Nouveau",
              notes: "Import\u00e9 via CSV",
            } as any);
            imported++;
          } catch {
            errors++;
          }
        }
        return { imported, errors, total: input.rows.length };
      }),
    importStagiaires: protectedProcedure
      .input(z.object({
        rows: z.array(z.object({
          nom: z.string(), prenom: z.string().optional(),
          email: z.string().optional(), telephone: z.string().optional(),
          typeFormation: z.string().optional(), financement: z.string().optional(),
          dateNaissance: z.string().optional(), adresse: z.string().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        let imported = 0;
        let errors = 0;
        for (const row of input.rows) {
          try {
            await createStagiaire({
              nom: row.nom, prenom: row.prenom || "",
              email: row.email || "", telephone: row.telephone || "",
              typeFormation: row.typeFormation || "Initiale Taxi",
              dateNaissance: row.dateNaissance || null,
              adresse: row.adresse || "",
              statut: "Actif",
            } as any);
            imported++;
          } catch {
            errors++;
          }
        }
        return { imported, errors, total: input.rows.length };
      }),
  }),
  inscriptions: router({
    list: protectedProcedure
      .input(z.object({
        formation: z.string().optional(),
        sessionId: z.number().optional(),
        financement: z.string().optional(),
        statut: z.string().optional(),
        statutCMA: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return listAllInscriptions(input ?? {});
      }),
    update: protectedProcedure
      .input(z.object({
        inscriptionId: z.number(),
        financement: z.string().optional(),
        creneau: z.enum(["jour", "soir", "weekend", "repassage"]).optional(),
        zone: z.string().optional(),
        montantTotal: z.number().min(0).optional(),
        montantPaye: z.number().min(0).optional(),
        statutFinancement: z.enum(["en_attente", "valide", "refuse"]).optional(),
        statutCMA: z.string().optional(),
        numeroCMA: z.string().optional(),
        datePaiementCMA: z.string().optional(),
        dateEnvoiCMA: z.string().optional(),
        dateValidationCMA: z.string().optional(),
        statutDossier: z.enum(["incomplet", "complet", "en_cours"]).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is } = await import("../drizzle/schema.js");
        const { eq } = await import("drizzle-orm");
        const { inscriptionId, ...data } = input;
        const updateData: Record<string, unknown> = {};
        if (data.financement !== undefined) updateData.financement = data.financement;
        if (data.creneau !== undefined) updateData.creneau = data.creneau;
        if (data.zone !== undefined) updateData.zone = data.zone;
        if (data.montantTotal !== undefined) updateData.montantTotal = String(data.montantTotal);
        if (data.montantPaye !== undefined) updateData.montantPaye = String(data.montantPaye);
        if (data.statutFinancement !== undefined) updateData.statutFinancement = data.statutFinancement;
        if (data.statutCMA !== undefined) updateData.statutCMA = data.statutCMA;
        if (data.numeroCMA !== undefined) updateData.numeroCMA = data.numeroCMA;
        if (data.datePaiementCMA !== undefined) updateData.datePaiementCMA = data.datePaiementCMA;
        if (data.dateEnvoiCMA !== undefined) updateData.dateEnvoiCMA = data.dateEnvoiCMA;
        if (data.dateValidationCMA !== undefined) updateData.dateValidationCMA = data.dateValidationCMA;
        if (data.statutDossier !== undefined) updateData.statutDossier = data.statutDossier;
        if (data.notes !== undefined) updateData.notes = data.notes;
        await db.update(is).set(updateData).where(eq(is.id, inscriptionId));
        return { success: true };
      }),
    create: protectedProcedure
      .input(z.object({
        // Origine : stagiaire existant OU création directe
        stagiaireId: z.number().optional(), // si stagiaire existant
        prospectId: z.number().optional(), // si depuis prospect
        // Données personnelles (pour création directe ou recherche)
        nom: z.string().optional(),
        prenom: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        // Formation
        formation: z.string().optional(),
        formationSuivie: z.string().optional(), // formation exacte suivie dans cette session
        sessionId: z.number(),
        creneau: z.enum(["jour", "soir", "weekend", "repassage"]).default("jour"),
        zone: z.string().optional(), // département taxi
        // Financement
        financement: z.string().optional(),
        montantTotal: z.number().min(0).default(0),
        montantPaye: z.number().min(0).default(0),
        statutFinancement: z.enum(["en_attente", "valide", "refuse"]).default("en_attente"),
        // Administratif
        statutInscription: z.string().default("Inscrit"),
        statutDossier: z.enum(["incomplet", "complet", "en_cours"]).default("incomplet"),
        statutCMA: z.string().default("Non initié"),
        notes: z.string().optional(),
        // Adresse
        adresse: z.string().optional(),
        codePostal: z.string().optional(),
        ville: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new Error("DB unavailable");
        const { inscriptionsSessions: is, stagiaires: stag } = await import("../drizzle/schema.js");
        const { eq, or } = await import("drizzle-orm");
        let stagiaireId = input.stagiaireId;
        // Recherche ou création automatique du stagiaire
        if (!stagiaireId) {
          // Recherche par téléphone ou email
          if (input.phone || input.email) {
            const conditions = [];
            if (input.phone) conditions.push(eq(stag.phone, input.phone));
            if (input.email) conditions.push(eq(stag.email, input.email));
            const existing = await db.select({ id: stag.id })
              .from(stag)
              .where(conditions.length > 1 ? or(...conditions) : conditions[0])
              .limit(1);
            if (existing.length > 0) {
              stagiaireId = existing[0].id;
            }
          }
          // Création si non trouvé
          if (!stagiaireId) {
            if (!input.nom || !input.phone) throw new Error("Nom et téléphone requis pour créer un stagiaire");
            const created = await db.insert(stag).values({
              nom: input.nom.trim(),
              prenom: input.prenom?.trim() ?? null,
              phone: input.phone.trim(),
              email: input.email?.trim() ?? null,
              formation: input.formation ?? null,
              statutCMA: input.statutCMA,
              prospectId: input.prospectId ?? null,
              adresse: input.adresse?.trim() ?? null,
              codePostal: input.codePostal?.trim() ?? null,
              ville: input.ville?.trim() ?? null,
            });
            stagiaireId = Number(created[0].insertId);
          }
        }
        // Mise à jour du statut prospect si conversion
        if (input.prospectId) {
          const { updateProspect } = await import("./db");
          await updateProspect(input.prospectId, { statut: "Inscrit" });
        }
        // Création de l'inscription
        const result = await db.insert(is).values({
          stagiaireId: stagiaireId!,
          sessionId: input.sessionId,
          financement: input.financement ?? null,
          formationSuivie: input.formationSuivie ?? input.formation ?? null,
          creneau: input.creneau,
          zone: input.zone ?? null,
          montantTotal: String(input.montantTotal),
          montantPaye: String(input.montantPaye),
          statutFinancement: input.statutFinancement,
          statutDossier: input.statutDossier,
          statutCMA: input.statutCMA,
          statutPresence: input.statutInscription,
        });
        return { id: Number(result[0].insertId), stagiaireId };
      }),
  }),
});
export type AppRouter = typeof appRouter;
