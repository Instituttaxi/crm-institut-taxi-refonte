import nodemailer from "nodemailer";

// ── Configuration SMTP ───────────────────────────────────────────────────────
// Par défaut, utilise un compte SMTP configurable via les variables d'environnement.
// Si aucun SMTP n'est configuré, utilise un service de test (Ethereal) pour le développement.

let transporter: nodemailer.Transporter | null = null;

async function getTransporter(): Promise<nodemailer.Transporter> {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  } else {
    // Mode développement : utilise Ethereal (emails de test)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log("[Email] Mode développement — Ethereal account:", testAccount.user);
  }

  return transporter;
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

// ── Envoi d'email ────────────────────────────────────────────────────────────

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; previewUrl?: string }> {
  const transport = await getTransporter();

  const fromName = process.env.SMTP_FROM_NAME ?? "Institut Taxi CRM";
  const fromEmail = process.env.SMTP_FROM_EMAIL ?? process.env.SMTP_USER ?? "noreply@institut-taxi.fr";

  const info = await transport.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    attachments: options.attachments?.map(a => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType,
    })),
  });

  // En mode Ethereal, on peut récupérer l'URL de prévisualisation
  const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
  if (previewUrl) {
    console.log("[Email] Preview URL:", previewUrl);
  }

  return { success: true, previewUrl: typeof previewUrl === "string" ? previewUrl : undefined };
}

// ── Template HTML pour l'email partenaires ───────────────────────────────────

export function buildPartenairesEmailHtml(
  stagiaireNom: string,
  organismeNom: string,
): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 24px;">📋 Annuaire Partenaires</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${organismeNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${stagiaireNom}</strong>,</p>
    <p style="line-height: 1.6;">
      Veuillez trouver ci-joint notre <strong>annuaire de partenaires professionnels</strong> qui pourront vous accompagner 
      dans vos démarches (cabinet comptable, assurance, médecin agréé, préfecture, etc.).
    </p>
    <p style="line-height: 1.6;">
      Ce document contient les coordonnées complètes de chaque partenaire. N'hésitez pas à les contacter 
      de notre part pour bénéficier de nos recommandations.
    </p>
    <div style="background: #f8f9fa; border-left: 4px solid #f0b429; padding: 15px; border-radius: 4px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #666;">
        📎 <strong>Pièce jointe :</strong> Annuaire des partenaires (PDF)
      </p>
    </div>
    <p style="line-height: 1.6;">
      Nous restons à votre disposition pour toute question.
    </p>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">
      Cordialement,<br>
      <strong>L'équipe ${organismeNom}</strong>
    </p>
  </div>
  <p style="text-align: center; font-size: 11px; color: #999; margin-top: 20px;">
    Cet email a été envoyé automatiquement depuis le CRM ${organismeNom}.
  </p>
</body>
</html>`;
}

// ── Template HTML pour l'email planning ─────────────────────────────────────

export function buildPlanningEmailHtml(
  stagiaireNom: string,
  organismeNom: string,
  planningTitre: string,
  typePlanning: "theorique" | "pratique",
): string {
  const typeLabel = typePlanning === "theorique" ? "théorique" : "pratique (conduite)";
  const emoji = typePlanning === "theorique" ? "📅" : "🚗";
  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"></head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="background: linear-gradient(135deg, #1e2d5a, #2a3f7a); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: #f0b429; margin: 0; font-size: 24px;">${emoji} Planning ${typeLabel}</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">${organismeNom}</p>
  </div>
  <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${stagiaireNom}</strong>,</p>
    <p style="line-height: 1.6;">
      Veuillez trouver ci-joint votre <strong>planning ${typeLabel}</strong> :
    </p>
    <div style="background: #f0f4ff; border: 1px solid #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center;">
      <p style="margin: 0; font-size: 18px; font-weight: bold; color: #1e2d5a;">${planningTitre}</p>
    </div>
    <p style="line-height: 1.6;">
      Merci de prendre connaissance des dates et horaires indiqués. En cas d'empêchement, 
      veuillez nous prévenir le plus tôt possible.
    </p>
    <div style="background: #f8f9fa; border-left: 4px solid #f0b429; padding: 15px; border-radius: 4px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #666;">
        📎 <strong>Pièce jointe :</strong> Planning ${typeLabel} (PDF)
      </p>
    </div>
    <p style="line-height: 1.6;">
      Nous restons à votre disposition pour toute question.
    </p>
    <p style="margin-top: 30px; color: #666; font-size: 14px;">
      Cordialement,<br>
      <strong>L'équipe ${organismeNom}</strong>
    </p>
  </div>
  <p style="text-align: center; font-size: 11px; color: #999; margin-top: 20px;">
    Cet email a été envoyé automatiquement depuis le CRM ${organismeNom}.
  </p>
</body>
</html>`;
}
