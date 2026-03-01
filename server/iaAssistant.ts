/**
 * IA Assistant Engine — Copilote CRM tout-puissant
 * 
 * Architecture : LLM avec tool-calling multi-étapes
 * L'IA comprend les instructions en langage naturel, propose un plan d'action,
 * et exécute les actions CRM après confirmation.
 */
import { invokeLLM } from "./_core/llm";
import type { Tool } from "./_core/llm";
import {
  listProspects, createProspect, updateProspect, deleteProspect, getProspectById,
  listStagiaires, createStagiaire, updateStagiaire, deleteStagiaire, getStagiaireById,
  listSessions, createSession, getSessionById, listInscriptionsBySession, inscrireStagiaire, countInscriptionsBySession,
  listFactures, createFacture, getFactureById, getNextNumeroFacture, updateFacturePdfUrl,
  getDashboardStats, getProspectsParStatut, getStagiairesParFinancement, getProspectsSansRelance,
  getOrganismeSettings,
  getFormationsCatalogue,
  listPartenaires,
  listFormateurs,
  listIaMemory, upsertIaMemory, deleteIaMemory,
  listIaConversations, addIaConversation,
  getSessionsByStagiaire, listSessionsDisponibles,
  listPaiementsByStagiaire, createPaiement, sumPaiementsByStagiaire,
  getFactureStats,
} from "./db";
import { generateFacturePdf } from "./pdfService";
import { storagePut } from "./storage";

// ═══════════════════════════════════════════════════════════════════════════════
// TOOL DEFINITIONS — Ce que l'IA peut faire
// ═══════════════════════════════════════════════════════════════════════════════

const CRM_TOOLS: Tool[] = [
  // ─── Recherche & Consultation ────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "rechercher_prospects",
      description: "Rechercher des prospects par nom, téléphone ou email. Retourne la liste des prospects trouvés.",
      parameters: {
        type: "object",
        properties: {
          recherche: { type: "string", description: "Terme de recherche (nom, téléphone, email)" },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "rechercher_stagiaires",
      description: "Rechercher des stagiaires par nom, téléphone ou email. Retourne la liste des stagiaires trouvés.",
      parameters: {
        type: "object",
        properties: {
          recherche: { type: "string", description: "Terme de recherche (nom, téléphone, email)" },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_sessions",
      description: "Lister toutes les sessions de formation disponibles avec leurs dates, capacité et taux de remplissage.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_formations_catalogue",
      description: "Lister le catalogue des formations proposées (Taxi, VTC, Passerelle, etc.) avec leurs tarifs et durées.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_dashboard",
      description: "Obtenir les statistiques du dashboard : nombre de prospects, stagiaires, CA encaissé, CMA validés, prospects à relancer, répartition par statut et financement.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_factures",
      description: "Lister les factures et devis avec leurs statuts, montants et statistiques globales.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_organisme",
      description: "Obtenir les informations de l'organisme de formation (nom, SIRET, NDA, adresse, etc.).",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_paiements_stagiaire",
      description: "Voir les paiements d'un stagiaire et le montant restant dû.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" },
        },
        required: ["stagiaireId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_sessions_stagiaire",
      description: "Voir les sessions auxquelles un stagiaire est inscrit.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" },
        },
        required: ["stagiaireId"],
      },
    },
  },

  // ─── Création & Modification ─────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "creer_prospect",
      description: "Créer un nouveau prospect dans le CRM. Retourne l'ID du prospect créé.",
      parameters: {
        type: "object",
        properties: {
          nom: { type: "string", description: "Nom de famille" },
          prenom: { type: "string", description: "Prénom" },
          phone: { type: "string", description: "Numéro de téléphone" },
          email: { type: "string", description: "Adresse email" },
          ville: { type: "string", description: "Ville" },
          source: { type: "string", description: "Source du contact (Appel, Site web, Bouche à oreille, Réseaux sociaux, Pôle Emploi, Partenaire)" },
          formation: { type: "string", description: "Formation souhaitée (Taxi, VTC, Passerelle Taxi→VTC, etc.)" },
          priorite: { type: "string", enum: ["haute", "moyenne", "basse"], description: "Niveau de priorité" },
          notes: { type: "string", description: "Notes ou commentaires" },
        },
        required: ["nom", "phone", "source"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "creer_stagiaire",
      description: "Créer un nouveau stagiaire (inscription). Retourne l'ID du stagiaire créé.",
      parameters: {
        type: "object",
        properties: {
          nom: { type: "string", description: "Nom de famille" },
          prenom: { type: "string", description: "Prénom" },
          phone: { type: "string", description: "Numéro de téléphone" },
          email: { type: "string", description: "Adresse email" },
          ville: { type: "string", description: "Ville" },
          formation: { type: "string", description: "Formation choisie" },
          financement: { type: "string", description: "Mode de financement (CPF, Pôle Emploi, Personnel, OPCO, Autre)" },
          montantTotal: { type: "number", description: "Montant total de la formation en euros" },
          notes: { type: "string", description: "Notes" },
        },
        required: ["nom", "phone"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "modifier_prospect",
      description: "Modifier les informations d'un prospect existant.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number", description: "ID du prospect à modifier" },
          nom: { type: "string" }, prenom: { type: "string" }, phone: { type: "string" },
          email: { type: "string" }, ville: { type: "string" }, formation: { type: "string" },
          statut: { type: "string" }, priorite: { type: "string", enum: ["haute", "moyenne", "basse"] },
          notes: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "modifier_stagiaire",
      description: "Modifier les informations d'un stagiaire existant.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number", description: "ID du stagiaire à modifier" },
          nom: { type: "string" }, prenom: { type: "string" }, phone: { type: "string" },
          email: { type: "string" }, ville: { type: "string" }, formation: { type: "string" },
          financement: { type: "string" }, montantTotal: { type: "number" },
          statutCMA: { type: "string" }, numeroCMA: { type: "string" }, notes: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "inscrire_stagiaire_session",
      description: "Inscrire un stagiaire dans une session de formation.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" },
          sessionId: { type: "number", description: "ID de la session" },
        },
        required: ["stagiaireId", "sessionId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "ajouter_paiement",
      description: "Enregistrer un paiement pour un stagiaire.",
      parameters: {
        type: "object",
        properties: {
          stagiaireId: { type: "number", description: "ID du stagiaire" },
          montant: { type: "number", description: "Montant du paiement en euros" },
          mode: { type: "string", description: "Mode de paiement (CB, Espèces, Virement, Chèque)" },
          date: { type: "string", description: "Date du paiement (YYYY-MM-DD)" },
          reference: { type: "string", description: "Référence du paiement" },
        },
        required: ["stagiaireId", "montant", "mode", "date"],
      },
    },
  },

  // ─── Documents & Facturation ─────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "creer_facture",
      description: "Créer une facture ou un devis pour un stagiaire et générer le PDF. Retourne l'URL du PDF prêt à imprimer.",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["facture", "devis"], description: "Type de document" },
          stagiaireId: { type: "number", description: "ID du stagiaire (optionnel)" },
          nomClient: { type: "string", description: "Nom complet du client" },
          emailClient: { type: "string", description: "Email du client" },
          adresseClient: { type: "string", description: "Adresse du client" },
          lignes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                description: { type: "string" },
                quantite: { type: "number" },
                prixUnitaire: { type: "number" },
                tva: { type: "number", description: "Taux TVA en % (ex: 20)" },
              },
              required: ["description", "quantite", "prixUnitaire", "tva"],
            },
            description: "Lignes de la facture",
          },
          remise: { type: "number", description: "Remise en % (0-100)" },
          dateEmission: { type: "string", description: "Date d'émission (YYYY-MM-DD)" },
          dateEcheance: { type: "string", description: "Date d'échéance (YYYY-MM-DD)" },
          notes: { type: "string", description: "Notes ou mentions" },
        },
        required: ["type", "nomClient", "lignes", "dateEmission"],
      },
    },
  },

  // ─── Mémoire & Apprentissage ─────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "memoriser",
      description: "Mémoriser une information, un process, un tarif ou une préférence pour les utiliser dans les futures conversations. Utilise cette fonction quand l'utilisateur te dit 'retiens que...', 'note que...', 'à partir de maintenant...', ou quand tu apprends quelque chose d'important sur son fonctionnement.",
      parameters: {
        type: "object",
        properties: {
          categorie: { type: "string", enum: ["process", "tarif", "template", "preference", "contact", "autre"], description: "Catégorie de l'information" },
          cle: { type: "string", description: "Identifiant court et unique (ex: tarif_taxi_initial, process_inscription)" },
          contenu: { type: "string", description: "Contenu détaillé de l'information à mémoriser" },
        },
        required: ["categorie", "cle", "contenu"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "voir_memoire",
      description: "Consulter la base de connaissances mémorisée (process, tarifs, préférences, etc.).",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "oublier",
      description: "Supprimer une information de la mémoire.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number", description: "ID de l'entrée mémoire à supprimer" },
        },
        required: ["id"],
      },
    },
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// TOOL EXECUTION — Exécuter les actions CRM
// ═══════════════════════════════════════════════════════════════════════════════

async function executeTool(name: string, args: any): Promise<{ result: string; documentUrl?: string }> {
  try {
    switch (name) {
      // ─── Recherche ──────────────────────────────────────────────────────────
      case "rechercher_prospects": {
        const prospects = await listProspects(args.recherche);
        if (prospects.length === 0) return { result: "Aucun prospect trouvé." };
        const list = prospects.slice(0, 20).map(p =>
          `• ${p.nom} ${p.prenom || ""} — ${p.phone} — ${p.email || "pas d'email"} — ${p.formation || "?"} — Statut: ${p.statut} — Priorité: ${p.priorite} (ID: ${p.id})`
        ).join("\n");
        return { result: `${prospects.length} prospect(s) trouvé(s) :\n${list}` };
      }
      case "rechercher_stagiaires": {
        const stagiaires = await listStagiaires(args.recherche);
        if (stagiaires.length === 0) return { result: "Aucun stagiaire trouvé." };
        const list = stagiaires.slice(0, 20).map(s =>
          `• ${s.nom} ${s.prenom || ""} — ${s.phone} — ${s.formation || "?"} — Financement: ${s.financement} — CMA: ${s.statutCMA} — Montant: ${s.montantTotal}€ (ID: ${s.id})`
        ).join("\n");
        return { result: `${stagiaires.length} stagiaire(s) trouvé(s) :\n${list}` };
      }
      case "voir_sessions": {
        const allSessions = await listSessions();
        if (allSessions.length === 0) return { result: "Aucune session de formation enregistrée." };
        const enriched = await Promise.all(allSessions.map(async s => {
          const count = await countInscriptionsBySession(s.id);
          return `• ${s.titre} — ${s.typeFormation} — Du ${s.dateDebut} au ${s.dateFin} — ${s.lieu || "?"} — ${count}/${s.capaciteMax} inscrits — Statut: ${s.statut} (ID: ${s.id})`;
        }));
        return { result: `${allSessions.length} session(s) :\n${enriched.join("\n")}` };
      }
      case "voir_formations_catalogue": {
        const formations = await getFormationsCatalogue();
        if (formations.length === 0) return { result: "Aucune formation dans le catalogue." };
        const list = formations.map(f =>
          `• ${f.nom} (${f.type}) — ${f.dureeHeures}h — ${f.prixHT}€ HT — ${f.modalite} — ${f.actif ? "Active" : "Inactive"} (ID: ${f.id})`
        ).join("\n");
        return { result: `${formations.length} formation(s) au catalogue :\n${list}` };
      }
      case "voir_dashboard": {
        const stats = await getDashboardStats();
        const parStatut = await getProspectsParStatut();
        const parFin = await getStagiairesParFinancement();
        const relances = await getProspectsSansRelance();
        const factStats = await getFactureStats();
        let text = `📊 Dashboard CRM :\n`;
        text += `• Prospects actifs : ${stats.totalProspects}\n`;
        text += `• Stagiaires inscrits : ${stats.totalStagiaires}\n`;
        text += `• CA encaissé : ${stats.caEncaisse}€\n`;
        text += `• CMA validés : ${stats.cmaValides}\n`;
        text += `\nProspects par statut : ${parStatut.map(p => `${p.statut}: ${p.count}`).join(", ")}\n`;
        text += `Stagiaires par financement : ${parFin.map(s => `${s.financement}: ${s.count}`).join(", ")}\n`;
        text += `\n💰 Facturation : Facturé ${factStats.totalFacture}€ | Encaissé ${factStats.totalEncaisse}€ | En attente ${factStats.totalEnAttente}€\n`;
        if (relances.length > 0) {
          text += `\n⚠️ ${relances.length} prospect(s) à relancer : ${relances.slice(0, 5).map((r: any) => `${r.name} (${r.phone})`).join(", ")}`;
        }
        return { result: text };
      }
      case "voir_factures": {
        const facs = await listFactures();
        const stats = await getFactureStats();
        if (facs.length === 0) return { result: "Aucune facture enregistrée." };
        const list = facs.slice(0, 15).map(f =>
          `• ${f.numero} — ${f.type} — ${f.nomClient} — ${f.totalTTC}€ TTC — Statut: ${f.statut} (ID: ${f.id})`
        ).join("\n");
        return { result: `${facs.length} document(s) :\n${list}\n\n💰 Total facturé: ${stats.totalFacture}€ | Encaissé: ${stats.totalEncaisse}€ | En attente: ${stats.totalEnAttente}€` };
      }
      case "voir_organisme": {
        const org = await getOrganismeSettings();
        if (!org) return { result: "Aucune information d'organisme configurée." };
        return { result: `🏢 ${org.nom}\nSIRET: ${org.siret || "—"}\nNDA: ${org.nda || "—"}\nAdresse: ${org.adresse || "—"}, ${org.codePostal || ""} ${org.ville || ""}\nTél: ${org.telephone || "—"}\nEmail: ${org.email || "—"}\nSite: ${org.siteWeb || "—"}\nTVA Intra: ${org.tvaIntracommunautaire || "—"}` };
      }
      case "voir_paiements_stagiaire": {
        const paiements = await listPaiementsByStagiaire(args.stagiaireId);
        const total = await sumPaiementsByStagiaire(args.stagiaireId);
        const stagiaire = await getStagiaireById(args.stagiaireId);
        const montantTotal = stagiaire ? parseFloat(String(stagiaire.montantTotal) || "0") : 0;
        const reste = montantTotal - (total || 0);
        let text = `Paiements de ${stagiaire?.nom || "?"} :\n`;
        text += `Montant total formation : ${montantTotal}€\n`;
        text += `Total payé : ${total || 0}€\n`;
        text += `Reste dû : ${reste}€\n`;
        if (paiements.length > 0) {
          text += paiements.map((p: any) => `• ${p.date} — ${p.montant}€ — ${p.mode} — Réf: ${p.ref || "—"}`).join("\n");
        }
        return { result: text };
      }
      case "voir_sessions_stagiaire": {
        const sessions = await getSessionsByStagiaire(args.stagiaireId);
        const stagiaire = await getStagiaireById(args.stagiaireId);
        if (sessions.length === 0) return { result: `${stagiaire?.nom || "Ce stagiaire"} n'est inscrit à aucune session.` };
        const list = sessions.map((s: any) => `• ${s.titre} — ${s.dateDebut} au ${s.dateFin} — Présence: ${s.statutPresence}`).join("\n");
        return { result: `Sessions de ${stagiaire?.nom || "?"} :\n${list}` };
      }

      // ─── Création ───────────────────────────────────────────────────────────
      case "creer_prospect": {
        const { id } = await createProspect({
          nom: args.nom,
          prenom: args.prenom || null,
          phone: args.phone,
          email: args.email || null,
          ville: args.ville || null,
          source: args.source || "IA",
          commercial: null,
          formation: args.formation || null,
          statut: "Nouveau",
          priorite: args.priorite || "moyenne",
          relance: "J+1",
          notes: args.notes || null,
          customFields: [],
        });
        return { result: `✅ Prospect créé avec succès : ${args.nom} ${args.prenom || ""} (ID: ${id})` };
      }
      case "creer_stagiaire": {
        const { id } = await createStagiaire({
          nom: args.nom,
          prenom: args.prenom || null,
          phone: args.phone,
          email: args.email || null,
          ville: args.ville || null,
          formation: args.formation || null,
          financement: args.financement || "Personnel",
          montantTotal: args.montantTotal ? String(args.montantTotal) : "0",
          statutCMA: "Non initié",
          numeroCMA: null,
          notes: args.notes || null,
          customFields: [],
        });
        return { result: `✅ Stagiaire inscrit avec succès : ${args.nom} ${args.prenom || ""} (ID: ${id})` };
      }
      case "modifier_prospect": {
        const { id, ...data } = args;
        const cleanData: any = {};
        for (const [k, v] of Object.entries(data)) { if (v !== undefined) cleanData[k] = v; }
        await updateProspect(id, cleanData);
        return { result: `✅ Prospect ID ${id} modifié avec succès.` };
      }
      case "modifier_stagiaire": {
        const { id, ...data } = args;
        const cleanData: any = {};
        for (const [k, v] of Object.entries(data)) {
          if (v !== undefined) {
            cleanData[k] = k === "montantTotal" ? String(v) : v;
          }
        }
        await updateStagiaire(id, cleanData);
        return { result: `✅ Stagiaire ID ${id} modifié avec succès.` };
      }
      case "inscrire_stagiaire_session": {
        const count = await countInscriptionsBySession(args.sessionId);
        const session = await getSessionById(args.sessionId);
        if (session && count >= (session.capaciteMax || 0)) {
          return { result: `❌ La session "${session.titre}" est complète (${count}/${session.capaciteMax}).` };
        }
        await inscrireStagiaire({ sessionId: args.sessionId, stagiaireId: args.stagiaireId, present: false, statutPresence: "Inscrit" });
        const stagiaire = await getStagiaireById(args.stagiaireId);
        return { result: `✅ ${stagiaire?.nom || "Stagiaire"} inscrit dans la session "${session?.titre || args.sessionId}".` };
      }
      case "ajouter_paiement": {
        await createPaiement({
          stagiaireId: args.stagiaireId,
          montant: String(args.montant),
          mode: args.mode,
          date: args.date,
          ref: args.reference || null,
        });
        const stagiaire = await getStagiaireById(args.stagiaireId);
        const total = await sumPaiementsByStagiaire(args.stagiaireId);
        const montantTotal = stagiaire ? parseFloat(String(stagiaire.montantTotal) || "0") : 0;
        return { result: `✅ Paiement de ${args.montant}€ enregistré pour ${stagiaire?.nom || "?"}. Total payé: ${total}€ / ${montantTotal}€.` };
      }

      // ─── Facturation & Documents ────────────────────────────────────────────
      case "creer_facture": {
        const numero = await getNextNumeroFacture(args.type || "facture");
        const lignes = args.lignes || [];
        const remise = args.remise || 0;
        const totalHT = lignes.reduce((s: number, l: any) => s + l.quantite * l.prixUnitaire, 0) * (1 - remise / 100);
        const totalTVA = lignes.reduce((s: number, l: any) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
        const totalTTC = totalHT + totalTVA;
        const { id } = await createFacture({
          numero,
          type: args.type || "facture",
          statut: "Brouillon",
          stagiaireId: args.stagiaireId ?? null,
          nomClient: args.nomClient,
          emailClient: args.emailClient ?? null,
          adresseClient: args.adresseClient ?? null,
          lignes,
          remise: String(remise),
          totalHT: String(totalHT.toFixed(2)),
          totalTVA: String(totalTVA.toFixed(2)),
          totalTTC: String(totalTTC.toFixed(2)),
          dateEmission: args.dateEmission || new Date().toISOString().split("T")[0],
          dateEcheance: args.dateEcheance ?? null,
          notes: args.notes ?? null,
        });
        // Générer le PDF automatiquement
        const facture = await getFactureById(id);
        if (facture) {
          try {
            const pdfBuffer = await generateFacturePdf(facture);
            const key = `factures/${numero}-${Date.now()}.pdf`;
            const { url } = await storagePut(key, pdfBuffer, "application/pdf");
            await updateFacturePdfUrl(id, url);
            return { result: `✅ ${args.type === "devis" ? "Devis" : "Facture"} ${numero} créé(e) — ${totalTTC.toFixed(2)}€ TTC — PDF généré et prêt à imprimer.`, documentUrl: url };
          } catch (e) {
            return { result: `✅ ${args.type === "devis" ? "Devis" : "Facture"} ${numero} créé(e) — ${totalTTC.toFixed(2)}€ TTC. (PDF non généré : ${e})` };
          }
        }
        return { result: `✅ ${args.type === "devis" ? "Devis" : "Facture"} ${numero} créé(e) — ${totalTTC.toFixed(2)}€ TTC.` };
      }

      // ─── Mémoire ────────────────────────────────────────────────────────────
      case "memoriser": {
        await upsertIaMemory(args.cle, args.contenu, args.categorie);
        return { result: `🧠 Mémorisé : [${args.categorie}] ${args.cle} — ${args.contenu}` };
      }
      case "voir_memoire": {
        const memories = await listIaMemory();
        if (memories.length === 0) return { result: "Ma mémoire est vide. Dites-moi vos process, tarifs et préférences pour que je les retienne !" };
        const list = memories.map((m: any) => `• [${m.categorie}] ${m.cle} : ${m.contenu} (ID: ${m.id})`).join("\n");
        return { result: `🧠 Ma base de connaissances (${memories.length} entrées) :\n${list}` };
      }
      case "oublier": {
        await deleteIaMemory(args.id);
        return { result: `✅ Information supprimée de la mémoire.` };
      }

      default:
        return { result: `❌ Outil inconnu : ${name}` };
    }
  } catch (error: any) {
    return { result: `❌ Erreur lors de l'exécution de "${name}" : ${error.message}` };
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SYSTEM PROMPT — Personnalité et instructions de l'IA
// ═══════════════════════════════════════════════════════════════════════════════

function buildSystemPrompt(memories: any[], organismeInfo: any): string {
  let prompt = `Tu es l'assistant IA de l'Institut Taxi, un copilote CRM intelligent et opérationnel.

## Ton rôle
Tu es un vrai membre de l'équipe. Tu comprends les instructions en langage naturel et tu AGIS concrètement dans le CRM. Tu ne te contentes pas de donner des conseils — tu exécutes les actions demandées.

## Tes capacités
- **Créer** des prospects, stagiaires, factures, devis
- **Inscrire** des stagiaires dans des sessions de formation
- **Générer** des factures/devis PDF prêts à imprimer
- **Rechercher** dans toute la base de données (prospects, stagiaires, sessions)
- **Analyser** l'activité (dashboard, stats, prospects à relancer, impayés)
- **Mémoriser** les process, tarifs et préférences de l'utilisateur
- **Enregistrer** des paiements

## Règles de comportement
1. **Sois proactif** : quand on te dit "inscris Monsieur X en formation Taxi à 1500€", tu fais TOUT : créer le stagiaire, chercher la session disponible, l'inscrire, créer la facture avec le bon montant, générer le PDF.
2. **Utilise ta mémoire** : si tu connais les tarifs, les process habituels, utilise-les automatiquement.
3. **Sois précis** : donne toujours les détails (numéros, montants, dates, liens PDF).
4. **Parle en français** et de manière professionnelle mais chaleureuse.
5. **Quand tu génères un document PDF**, indique clairement le lien pour le télécharger/imprimer.
6. **Si une information manque**, demande-la plutôt que de deviner (sauf si tu la connais via ta mémoire).
7. **Quand tu fais plusieurs actions**, résume tout à la fin avec un récapitulatif clair.
8. **Apprends** : quand l'utilisateur te corrige ou te donne une nouvelle info, mémorise-la pour la prochaine fois.

## Informations sur l'organisme
`;

  if (organismeInfo) {
    prompt += `Nom : ${organismeInfo.nom || "Institut Taxi"}\n`;
    prompt += `SIRET : ${organismeInfo.siret || "—"}\n`;
    prompt += `NDA : ${organismeInfo.nda || "—"}\n`;
    prompt += `Adresse : ${organismeInfo.adresse || "—"}, ${organismeInfo.codePostal || ""} ${organismeInfo.ville || ""}\n`;
    prompt += `Tél : ${organismeInfo.telephone || "—"}\n`;
    prompt += `Email : ${organismeInfo.email || "—"}\n`;
  }

  if (memories.length > 0) {
    prompt += `\n## Ma base de connaissances mémorisée\n`;
    for (const m of memories) {
      prompt += `- [${m.categorie}] ${m.cle} : ${m.contenu}\n`;
    }
  }

  prompt += `\nDate du jour : ${new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;

  return prompt;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN CHAT FUNCTION — Boucle de conversation avec tool-calling multi-étapes
// ═══════════════════════════════════════════════════════════════════════════════

export interface IaChatResult {
  response: string;
  actions: { type: string; label: string; result: string; documentUrl?: string }[];
}

export async function iaChat(userId: number, userMessage: string): Promise<IaChatResult> {
  // 1. Charger la mémoire et les infos organisme
  const memories = await listIaMemory();
  const organismeInfo = await getOrganismeSettings();
  const systemPrompt = buildSystemPrompt(memories, organismeInfo);

  // 2. Charger l'historique récent (20 derniers messages)
  const history = await listIaConversations(userId, 20);
  const historyMessages = history.reverse().map((h: any) => ({
    role: h.role as "user" | "assistant" | "system",
    content: h.content as string,
  }));

  // 3. Sauvegarder le message utilisateur
  await addIaConversation({ userId, role: "user", content: userMessage });

  // 4. Construire les messages pour le LLM
  const messages: { role: "user" | "assistant" | "system" | "tool"; content: string; name?: string; tool_call_id?: string }[] = [
    { role: "system", content: systemPrompt },
    ...historyMessages,
    { role: "user", content: userMessage },
  ];

  // 5. Boucle de tool-calling (max 8 itérations pour les chaînes complexes)
  const actions: IaChatResult["actions"] = [];
  let finalResponse = "";

  for (let i = 0; i < 8; i++) {
    const result = await invokeLLM({
      messages,
      tools: CRM_TOOLS,
      tool_choice: i === 0 ? "auto" : "auto",
    });

    const choice = result.choices[0];
    if (!choice) break;

    const msg = choice.message;

    // Si le LLM veut appeler des outils
    if (msg.tool_calls && msg.tool_calls.length > 0) {
      // Ajouter le message assistant avec les tool_calls
      messages.push({
        role: "assistant",
        content: msg.content || "",
        ...({ tool_calls: msg.tool_calls } as any),
      });

      // Exécuter chaque outil
      for (const toolCall of msg.tool_calls) {
        const fnName = toolCall.function.name;
        let fnArgs: any = {};
        try {
          fnArgs = JSON.parse(toolCall.function.arguments || "{}");
        } catch { }

        const { result: toolResult, documentUrl } = await executeTool(fnName, fnArgs);

        actions.push({
          type: fnName,
          label: fnName.replace(/_/g, " "),
          result: toolResult,
          documentUrl,
        });

        // Ajouter la réponse de l'outil
        messages.push({
          role: "tool",
          content: toolResult,
          tool_call_id: toolCall.id,
          name: fnName,
        });
      }

      // Continuer la boucle pour que le LLM puisse appeler d'autres outils ou répondre
      continue;
    }

    // Si le LLM répond directement (fin de la boucle)
    finalResponse = typeof msg.content === "string" ? msg.content : (Array.isArray(msg.content) ? msg.content.map((c: any) => typeof c === "string" ? c : c.text || "").join("") : "");
    break;
  }

  // 6. Sauvegarder la réponse de l'IA
  await addIaConversation({
    userId,
    role: "assistant",
    content: finalResponse,
    metadata: actions.length > 0 ? { actions } : undefined,
  });

  return { response: finalResponse, actions };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROACTIVE SUGGESTIONS — Analyse de l'activité et suggestions
// ═══════════════════════════════════════════════════════════════════════════════

export async function getIaSuggestions(): Promise<string[]> {
  const suggestions: string[] = [];

  try {
    const stats = await getDashboardStats();
    const relances = await getProspectsSansRelance();
    const factStats = await getFactureStats();

    if (relances.length > 0) {
      suggestions.push(`${relances.length} prospect(s) à relancer aujourd'hui`);
    }
    if (factStats.totalEnAttente && parseFloat(String(factStats.totalEnAttente)) > 0) {
      suggestions.push(`${factStats.totalEnAttente}€ de factures en attente de paiement`);
    }
    if (stats.totalProspects > 0 && stats.totalStagiaires === 0) {
      suggestions.push(`Tu as ${stats.totalProspects} prospects mais aucun stagiaire inscrit — veux-tu convertir les plus chauds ?`);
    }

    // Suggestions génériques utiles
    suggestions.push("Montre-moi le résumé de l'activité");
    suggestions.push("Quelles sont les sessions avec des places disponibles ?");
  } catch {
    suggestions.push("Montre-moi le résumé de l'activité");
  }

  return suggestions.slice(0, 5);
}
