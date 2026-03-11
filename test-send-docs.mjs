// Test envoyerDocumentsInscription avec authentification locale
const loginRes = await fetch("http://localhost:3000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "ano145545@gmail.com", password: "Admin2026!" }),
});
const loginData = await loginRes.json();
const setCookie = loginRes.headers.get("set-cookie") || "";
const sessionCookie = setCookie.split(";")[0];
console.log("Login status:", loginRes.status, loginData.success ? "OK" : loginData.error);
console.log("Cookie présent:", !!sessionCookie);

if (loginRes.status !== 200) {
  console.error("Login échoué, arrêt du test");
  process.exit(1);
}

const r2 = await fetch("http://localhost:3000/api/trpc/prospects.envoyerDocumentsInscription", {
  method: "POST",
  headers: { "Content-Type": "application/json", "Cookie": sessionCookie },
  body: JSON.stringify({
    json: {
      prospectEmail: "ano145545@gmail.com",
      prospectPrenom: "Test",
      formation: "Taxi",
      documentsRequis: ["Pièce d'identité (recto/verso)", "Justificatif de domicile"]
    }
  }),
});
const d2 = await r2.json();
console.log("envoyerDocumentsInscription status:", r2.status);
console.log("Response:", JSON.stringify(d2).slice(0, 800));
