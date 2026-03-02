import {
  getPendingRdvNotifications,
  updateRdvNotificationStatus,
  createRdvNotification,
  getUpcomingRdvWithoutNotification,
  getOrganismeSettings,
} from "./db";
import { sendEmail } from "./emailService";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { prospects } from "../drizzle/schema";

// ── Parse RDV date from notes ───────────────────────────────────────────────

function parseRdvDateFromNotes(notes: string): Date | null {
  // Notes format: "📅 lundi 3 mars 2026 à 10:00\nType : Présentiel\nProspect : ..."
  // We need to extract the date and time
  const dateMatch = notes.match(/(\d{1,2})\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+(\d{4})\s+à\s+(\d{1,2}):(\d{2})/i);
  if (!dateMatch) return null;

  const months: Record<string, number> = {
    "janvier": 0, "février": 1, "mars": 2, "avril": 3, "mai": 4, "juin": 5,
    "juillet": 6, "août": 7, "septembre": 8, "octobre": 9, "novembre": 10, "décembre": 11,
  };

  const day = parseInt(dateMatch[1]);
  const month = months[dateMatch[2].toLowerCase()];
  const year = parseInt(dateMatch[3]);
  const hour = parseInt(dateMatch[4]);
  const minute = parseInt(dateMatch[5]);

  if (month === undefined) return null;
  return new Date(year, month, day, hour, minute);
}

// ── Build reminder email HTML ───────────────────────────────────────────────

function buildReminderEmailHtml(
  prospectName: string,
  rdvDate: string,
  rdvHeure: string,
  rdvType: string,
  formation: string,
  organismeNom: string,
  notes: string,
): string {
  const typeLabel = rdvType === "presentiel" ? "en présentiel" :
    rdvType === "telephone" || rdvType === "Téléphonique" ? "par téléphone" :
    rdvType === "visio" || rdvType === "Visioconférence" ? "en visioconférence" : rdvType;

  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 24px;">📅 Rappel de rendez-vous</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${organismeNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${prospectName}</strong>,</p>
    <p style="line-height: 1.6;">
      Nous vous rappelons que vous avez un <strong>rendez-vous prévu demain</strong> :
    </p>
    <div style="background: #f0f7ff; border-left: 4px solid #1e2d5a; padding: 20px; border-radius: 4px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a; width: 120px;">📅 Date</td>
          <td style="padding: 8px 0;">${rdvDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a;">🕐 Heure</td>
          <td style="padding: 8px 0;">${rdvHeure}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a;">📍 Type</td>
          <td style="padding: 8px 0;">${typeLabel}</td>
        </tr>
        ${formation ? `<tr>
          <td style="padding: 8px 0; font-weight: bold; color: #1e2d5a;">🎓 Formation</td>
          <td style="padding: 8px 0;">${formation}</td>
        </tr>` : ""}
      </table>
    </div>
    ${notes ? `<p style="line-height: 1.6; color: #666;"><em>Notes : ${notes}</em></p>` : ""}
    <p style="line-height: 1.6;">
      En cas d'empêchement, merci de nous prévenir le plus tôt possible afin que nous puissions réorganiser votre rendez-vous.
    </p>
    <div style="text-align: center; margin: 25px 0;">
      <a href="tel:+33612345678" style="display: inline-block; background: #1e2d5a; color: #fff; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        📞 Nous contacter
      </a>
    </div>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">
      Cordialement,<br>
      <strong>L'équipe ${organismeNom}</strong>
    </p>
  </div>
  <p style="text-align: center; font-size: 11px; color: #999; margin-top: 20px;">
    Cet email a été envoyé automatiquement depuis le CRM ${organismeNom}.<br>
    Rappel automatique 24h avant votre rendez-vous.
  </p>
</body>
</html>`;
}

// ── Extract RDV details from notes ──────────────────────────────────────────

function extractRdvDetails(notes: string): { date: string; heure: string; type: string; extraNotes: string } {
  const lines = notes.split("\n");
  let date = "";
  let heure = "";
  let type = "";
  let extraNotes = "";

  for (const line of lines) {
    if (line.startsWith("📅")) {
      // "📅 lundi 3 mars 2026 à 10:00"
      const match = line.match(/📅\s+(.+?)\s+à\s+(\d{1,2}:\d{2})/);
      if (match) {
        date = match[1];
        heure = match[2];
      }
    } else if (line.startsWith("Type :")) {
      type = line.replace("Type :", "").trim();
    } else if (line.startsWith("Notes :")) {
      extraNotes = line.replace("Notes :", "").trim();
    }
  }

  return { date, heure, type, extraNotes };
}

// ── Schedule notifications for new RDVs ─────────────────────────────────────

export async function scheduleRdvNotifications(): Promise<number> {
  const unscheduledRdvs = await getUpcomingRdvWithoutNotification();
  let scheduled = 0;

  for (const rdv of unscheduledRdvs) {
    const rdvDate = parseRdvDateFromNotes(rdv.notes || "");
    if (!rdvDate) continue;

    // Schedule notification 24h before the RDV
    const scheduledFor = new Date(rdvDate.getTime() - 24 * 60 * 60 * 1000);
    
    // Only schedule if the notification time is in the future
    if (scheduledFor > new Date()) {
      await createRdvNotification({
        relanceId: rdv.id,
        prospectId: rdv.prospectId,
        type: "email",
        status: "pending",
        scheduledFor,
      });
      scheduled++;
    }
  }

  return scheduled;
}

// ── Send pending notifications ──────────────────────────────────────────────

export async function sendPendingRdvNotifications(): Promise<{ sent: number; failed: number }> {
  const pending = await getPendingRdvNotifications();
  const orgSettings = await getOrganismeSettings();
  const organismeNom = orgSettings?.nom || "Institut Taxi";
  
  let sent = 0;
  let failed = 0;

  for (const notif of pending) {
    try {
      // Get prospect info
      const db = await getDb();
      if (!db) { failed++; continue; }
      
      const [prospect] = await db.select().from(prospects).where(eq(prospects.id, notif.prospectId)).limit(1);
      if (!prospect || !prospect.email) {
        await updateRdvNotificationStatus(notif.id, "failed", "Prospect introuvable ou sans email");
        failed++;
        continue;
      }

      // Get the relance to extract RDV details
      const { relanceHistory } = await import("../drizzle/schema");
      const [relance] = await db.select().from(relanceHistory).where(eq(relanceHistory.id, notif.relanceId)).limit(1);
      if (!relance) {
        await updateRdvNotificationStatus(notif.id, "failed", "Relance RDV introuvable");
        failed++;
        continue;
      }

      const { date, heure, type, extraNotes } = extractRdvDetails(relance.notes || "");
      const prospectName = `${prospect.prenom || ""} ${prospect.nom}`.trim();
      const formation = prospect.formation || "";

      const html = buildReminderEmailHtml(
        prospectName,
        date,
        heure,
        type,
        formation,
        organismeNom,
        extraNotes,
      );

      await sendEmail({
        to: prospect.email,
        subject: `📅 Rappel : Votre rendez-vous demain — ${organismeNom}`,
        html,
      });

      await updateRdvNotificationStatus(notif.id, "sent");
      sent++;
    } catch (error: any) {
      await updateRdvNotificationStatus(notif.id, "failed", error.message || "Erreur inconnue");
      failed++;
    }
  }

  return { sent, failed };
}

// ── Main cron function ──────────────────────────────────────────────────────

export async function processRdvReminders(): Promise<{ scheduled: number; sent: number; failed: number }> {
  // Step 1: Schedule notifications for new RDVs that don't have one yet
  const scheduled = await scheduleRdvNotifications();
  
  // Step 2: Send all pending notifications whose scheduledFor time has passed
  const { sent, failed } = await sendPendingRdvNotifications();

  if (scheduled > 0 || sent > 0 || failed > 0) {
    console.log(`[RDV Rappels] Programmés: ${scheduled}, Envoyés: ${sent}, Échoués: ${failed}`);
  }

  return { scheduled, sent, failed };
}
