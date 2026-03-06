// Script de diagnostic Resend — exécuter avec : node test-resend.mjs
import { Resend } from "resend";
import { config } from "dotenv";

config(); // charge .env si présent

const apiKey = process.env.RESEND_API_KEY;
if (!apiKey) {
  console.error("❌ RESEND_API_KEY non définie dans l'environnement");
  process.exit(1);
}

console.log("✅ RESEND_API_KEY présente :", apiKey.slice(0, 10) + "...");

const resend = new Resend(apiKey);

const from = "Institut Taxi <onboarding@resend.dev>";
// Resend en mode test : le destinataire DOIT être une adresse vérifiée
// ou l'adresse associée au compte Resend pour les clés restreintes.
const to = "delivered@resend.dev"; // adresse de test officielle Resend

console.log("📧 Envoi test vers :", to);
console.log("📧 Depuis :", from);

const { data, error } = await resend.emails.send({
  from,
  to: [to],
  subject: "Test diagnostic CRM Institut Taxi",
  html: "<p>Test d'envoi depuis le script de diagnostic.</p>",
});

if (error) {
  console.error("❌ ERREUR RESEND COMPLETE :", JSON.stringify(error, null, 2));
  console.error("   name       :", error.name);
  console.error("   message    :", error.message);
  console.error("   statusCode :", error.statusCode);
} else {
  console.log("✅ Email envoyé avec succès — id :", data?.id);
}
