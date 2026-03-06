import nodemailer from "nodemailer";
import { Resend } from "resend";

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

// ── Envoi via Resend ──────────────────────────────────────────────────────────

async function sendViaResend(options: EmailOptions): Promise<{ success: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY non définie");

  const resend = new Resend(apiKey);

  // Resend exige un domaine vérifié pour l'expéditeur.
  // onboarding@resend.dev est l'adresse de test officielle Resend (toujours autorisée).
  // Une fois le domaine vérifié, définir SMTP_FROM dans les secrets.
  const from = process.env.SMTP_FROM || "Institut Taxi <contact@institut-taxi.fr>";

  const attachments = options.attachments?.map(a => ({
    filename: a.filename,
    content: a.content,
  }));

  const payload: any = {
    from,
    to: [options.to],
    subject: options.subject,
    html: options.html,
    ...(options.replyTo ? { reply_to: options.replyTo } : {}),
    ...(attachments?.length ? { attachments } : {}),
  };

  console.log("[Resend] Payload from:", payload.from);
  console.log("[Resend] Payload to:", payload.to);
  console.log("[Resend] Payload subject:", payload.subject);

  try {
    const { data, error } = await resend.emails.send(payload);

    if (error) {
      console.error("[Resend] ERREUR COMPLETE:", JSON.stringify(error, null, 2));
      console.error("[Resend] error.name:", (error as any).name);
      console.error("[Resend] error.message:", (error as any).message);
      console.error("[Resend] error.statusCode:", (error as any).statusCode);
      throw new Error(`Resend error [${(error as any).name ?? 'unknown'}]: ${(error as any).message ?? JSON.stringify(error)}`);
    }

    console.log("[Resend] Email envoyé — id:", data?.id);
    return { success: true };
  } catch (err: any) {
    console.error("[Resend] Exception lors de l'envoi:", err?.message ?? err);
    throw new Error(`Email send failed: ${err?.message ?? 'unknown error'}`);
  }
}

// ── Envoi via SMTP nodemailer (fallback) ──────────────────────────────────────

let transporter: nodemailer.Transporter | null = null;

async function getTransporter(): Promise<nodemailer.Transporter> {
  // Toujours recréer le transporter pour prendre en compte les secrets mis à jour
  transporter = null;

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
    // Mode développement : Ethereal
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
    console.log("[Email] Mode développement — Ethereal account:", testAccount.user);
  }

  return transporter;
}

async function sendViaSMTP(options: EmailOptions): Promise<{ success: boolean; previewUrl?: string }> {
  const transport = await getTransporter();

  const smtpFrom = process.env.SMTP_FROM;
  const fromName = process.env.SMTP_FROM_NAME ?? "Institut Taxi CRM";
  const fromEmail = process.env.SMTP_FROM_EMAIL ?? process.env.SMTP_USER ?? "noreply@institut-taxi.fr";
  const fromField = smtpFrom || `"${fromName}" <${fromEmail}>`;

  const info = await transport.sendMail({
    from: fromField,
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

  const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
  if (previewUrl) console.log("[Email] Preview URL:", previewUrl);

  return { success: true, previewUrl: typeof previewUrl === "string" ? previewUrl : undefined };
}

// ── Point d'entrée principal ──────────────────────────────────────────────────
// Utilise SMTP nodemailer (Gmail avec mot de passe d'application).
// Resend désactivé : l'API Resend n'est pas accessible depuis le serveur déployé.

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; previewUrl?: string }> {
  return sendViaSMTP(options);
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
