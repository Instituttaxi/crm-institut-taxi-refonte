import nodemailer from "nodemailer";

console.log("SMTP_HOST:", process.env.SMTP_HOST ?? "(non défini)");
console.log("SMTP_PORT:", process.env.SMTP_PORT ?? "(non défini)");
console.log("SMTP_USER:", process.env.SMTP_USER ?? "(non défini)");
console.log("SMTP_PASS présent:", !!process.env.SMTP_PASS);
console.log("SMTP_FROM:", process.env.SMTP_FROM ?? "(non défini)");
console.log("RESEND_API_KEY présente:", !!process.env.RESEND_API_KEY);

const host = process.env.SMTP_HOST;
const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;

if (!host || !user || !pass) {
  console.log("\n⚠️  Variables SMTP manquantes — test SMTP impossible");
} else {
  console.log("\n✅ Variables SMTP présentes — test envoi en cours...");
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Institut Taxi" <${user}>`,
      to: "ano145545@gmail.com",
      subject: "Test SMTP CRM Institut Taxi",
      html: "<p>Test envoi SMTP depuis le CRM.</p>",
    });
    console.log("✅ Email envoyé:", info.messageId);
  } catch (err) {
    console.error("❌ Erreur SMTP:", err.message);
  }
}
