import nodemailer from "nodemailer";

// ── Types ────────────────────────────────────────────────────────────────────

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

// ── Transporter Gmail SMTP ────────────────────────────────────────────────────
// Tous les emails du CRM partent depuis taxi.institut@gmail.com via SMTP Gmail.
// Utiliser un mot de passe d'application Gmail (pas le mot de passe du compte).
// Variables requises : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS

function createTransporter(): nodemailer.Transporter {
  const host = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT ?? "465", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error("SMTP_USER et SMTP_PASS sont requis pour l'envoi d'emails");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

// ── Point d'entrée principal ──────────────────────────────────────────────────

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean }> {
  const from = process.env.SMTP_FROM ?? `"Institut Taxi" <${process.env.SMTP_USER ?? "taxi.institut@gmail.com"}>`;

  const transporter = createTransporter();

  await transporter.sendMail({
    from,
    to: options.to,
    subject: options.subject,
    html: options.html,
    ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    attachments: options.attachments?.map(a => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType,
    })),
  });

  return { success: true };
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
